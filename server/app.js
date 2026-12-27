import { requestLogContext, requestLog } from './requestLogging.js'
import express from 'express'
import cors from 'cors'
import { rateLimit } from 'express-rate-limit'
import { once } from 'node:events'
import { PublicError, publicErrorCode, safeError } from './errors.js'
import { validateChatInput } from './validation.js'
import { buildMessages } from './policy.js'
import { completionBudget, readGeneralReply, sendChatReply } from './responseStream.js'
import { createRecruiterService } from './recruiter.js'
import { providerRequest } from './providerRequest.js'
import { identityReply } from './identity.js'

export function createApp({ config, groqRecruiter, groqGeneral, groqFallback, knowledgeLoader, onProviderError = () => {}, onRecruiterMetrics = () => {} }) {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', false)
  app.use((req, res, next) => {
    res.set({ 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' })
    if (!['localhost', '127.0.0.1', '[::1]'].includes(req.hostname)) return res.status(403).json({ error: { code: 'HOST_DENIED', message: 'This API is available locally only.' } })
    if (req.get('origin') && !config.origins.includes(req.get('origin'))) return res.status(403).json({ error: { code: 'ORIGIN_DENIED', message: 'This origin is not allowed.' } })
    next()
  })
  app.use(cors({ origin: config.origins, methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type'], credentials: false, maxAge: 600 }))
  app.get('/api/health', (req, res) => res.json({ status: 'ok', configured: Boolean(config.recruiterApiKey && config.generalApiKey) }))
  app.use('/api/chat', requestLogContext)
  app.use('/api/chat', rateLimit({ windowMs: config.rateLimitWindowMs, limit: config.rateLimitMax, standardHeaders: 'draft-8', legacyHeaders: false, validate: { xForwardedForHeader: false }, message: { error: { code: 'RATE_LIMIT', message: 'Too many requests. Please wait before trying again.' } } }))
  app.use(express.json({ limit: '32kb', strict: true }))
  let activeRequests = 0
  let providerAvailableAt = 0
  const recruiter = createRecruiterService({ config, groq: groqRecruiter, fallback: groqFallback, knowledgeLoader, onMetrics: onRecruiterMetrics, acquire: () => {
    if (activeRequests >= config.maxConcurrent) throw new PublicError(429, 'BUSY', 'Too many active AI responses. Please retry shortly.')
    activeRequests++
    return () => { activeRequests-- }
  } })
  app.locals.recruiterStatistics = recruiter.statistics

  app.post('/api/chat', async (req, res) => {
    let timer
    let timedOut = false
    let acquired = false
    let requestMode
    const startedAt = Date.now()
    const controller = new AbortController()
    const providerController = new AbortController()
    const abortProvider = () => providerController.abort()
    controller.signal.addEventListener('abort', abortProvider, { once: true })
    const disconnect = () => { if (!res.writableEnded) controller.abort() }
    req.once('aborted', disconnect)
    res.once('close', disconnect)
    const send = async event => {
      controller.signal.throwIfAborted()
      if (res.destroyed || res.writableEnded) throw new DOMException('Disconnected', 'AbortError')
      if (!res.headersSent) {
        res.status(200).set({ 'Content-Type': 'application/x-ndjson; charset=utf-8', 'X-Accel-Buffering': 'no' })
        res.flushHeaders()
      }
      if (!res.write(JSON.stringify(event) + '\n')) await once(res, 'drain', { signal: controller.signal })
    }
    try {
      if (!req.is('application/json')) throw new PublicError(415, 'INVALID_CONTENT_TYPE', 'Use application/json for chat requests.')
      const input = validateChatInput(req.body)
      requestMode = input.mode
      const protectedText = identityReply(input)
      if (protectedText) {
        await sendChatReply(send, input.mode, protectedText, { identityProtected: true })
        res.end()
        return
      }
      if (input.mode === 'recruiter') {
        const deadlineAt = startedAt + config.timeoutMs
        timer = setTimeout(() => { timedOut = true; controller.abort() }, Math.max(1, deadlineAt - Date.now()))
        if (req.get('accept')?.includes('application/x-ndjson')) await send({ type: 'pending', mode: input.mode, timeoutMs: config.timeoutMs })
        // Race all work, including knowledge I/O, against the same request
        // signal. Provider subscribers detach and cancel when the request ends.
        let rejectAbort
        const aborted = new Promise((resolve, reject) => { rejectAbort = () => reject(new PublicError(timedOut ? 504 : 499, timedOut ? 'TIMEOUT' : 'CANCELLED', timedOut ? 'The AI response timed out. Please try again.' : 'Response stopped.')) })
        controller.signal.addEventListener('abort', rejectAbort, { once: true })
        let answer
        try {
          controller.signal.throwIfAborted()
          answer = await Promise.race([recruiter.respond(input, { signal: controller.signal, deadlineAt }), aborted])
        } finally { controller.signal.removeEventListener('abort', rejectAbort) }
        await sendChatReply(send, input.mode, answer.text, { verified: answer.knowledgeIds.length > 0, generalQuestion: answer.generalQuestion === true, identityProtected: answer.identityProtected })
        res.end()
        return
      }
      if (!config.generalApiKey || !groqGeneral) throw new PublicError(503, 'NOT_CONFIGURED', 'The AI assistant is not configured yet. Please check back later.')
      if (providerAvailableAt > Date.now()) {
        const problem = new PublicError(429, 'PROVIDER_RATE_LIMIT', 'The assistant is temporarily busy. Please wait before retrying.')
        problem.retryAfterSeconds = Math.ceil((providerAvailableAt - Date.now()) / 1000)
        throw problem
      }
      if (activeRequests >= config.maxConcurrent) throw new PublicError(429, 'BUSY', 'Too many active AI responses. Please retry shortly.')
      activeRequests++
      acquired = true
      timer = setTimeout(() => { timedOut = true; controller.abort() }, config.timeoutMs)
      if (req.get('accept')?.includes('application/x-ndjson')) await send({ type: 'pending', mode: input.mode, timeoutMs: config.timeoutMs })
      controller.signal.throwIfAborted()
      const messages = buildMessages(input)
      const options = providerRequest({ model: config.model, messages, input, maxTokens: completionBudget(input.mode, input.message, config.maxCompletionTokens) })
      const stream = await groqGeneral.chat.completions.create(options, { signal: providerController.signal })
      await send({ type: 'start', mode: input.mode })
      const answer = await readGeneralReply(stream, controller.signal, config, input)
      await sendChatReply(send, input.mode, answer.text, { started: true, identityProtected: answer.identityProtected })
      res.end()
    } catch (error) {
      if (res.destroyed) return
      if (controller.signal.aborted && !timedOut) return
      const problem = safeError(error, timedOut)
      requestLog('error', { code: publicErrorCode(problem.code), status: problem.status, mode: requestMode })
      if (requestMode !== 'recruiter' && problem.code === 'PROVIDER_RATE_LIMIT' && !(error instanceof PublicError)) providerAvailableAt = Math.max(providerAvailableAt, Date.now() + problem.retryAfterSeconds * 1000)
      // Log only stable codes and bounded operational details, never keys,
      // prompts, provider payloads, raw errors, conversations or personal data.
      onProviderError(problem.code, { mode: requestMode, elapsedMs: Date.now() - startedAt, status: problem.status, ...(problem.retryAfterSeconds ? { retryAfterSeconds: problem.retryAfterSeconds } : {}),
        ...(requestMode === 'recruiter' && Number.isInteger(error?.status) && !(error instanceof PublicError) && error.status >= 100 && error.status <= 599 ? { providerStatus: error.status } : {}),
        ...(requestMode === 'recruiter' && ['TypeError', 'ReferenceError', 'SyntaxError', 'APIConnectionError', 'AuthenticationError', 'PermissionDeniedError', 'BadRequestError', 'NotFoundError', 'InternalServerError'].includes(error?.name) ? { errorKind: error.name } : {}),
      })
      const payload = { code: publicErrorCode(problem.code), message: problem.message, ...(problem.retryAfterSeconds ? { retryAfterSeconds: problem.retryAfterSeconds } : {}) }
      if (problem.status === 429 && !res.headersSent) res.set('Retry-After', String(problem.retryAfterSeconds || 5))
      if (res.headersSent) res.end(JSON.stringify({ type: 'error', ...payload }) + '\n')
      else res.status(problem.status).json({ error: payload })
    } finally {
      clearTimeout(timer)
      controller.signal.removeEventListener('abort', abortProvider)
      providerController.abort()
      req.off('aborted', disconnect)
      res.off('close', disconnect)
      if (acquired) activeRequests--
    }
  })
  app.use((req, res) => res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Endpoint not found.' } }))
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    const tooLarge = error?.type === 'entity.too.large'
    res.status(tooLarge ? 413 : 400).json({ error: { code: tooLarge ? 'INPUT_TOO_LARGE' : 'INVALID_JSON', message: tooLarge ? 'The request is too large.' : 'The request body must be valid JSON.' } })
  })
  return app
}
