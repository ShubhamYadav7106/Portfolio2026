import { createRouter, createWebHistory, START_LOCATION } from 'vue-router'
import { nextTick } from 'vue'
import MainView from '../views/MainView.vue'

// Keep restoration under router control without removing shared section URLs.
window.history.scrollRestoration = 'manual'
let resolveAppMounted
const appMounted = new Promise(resolve => { resolveAppMounted = resolve })
export const notifyAppMounted = () => resolveAppMounted()

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            name: 'main',
            component: MainView
        }
    ],
    async scrollBehavior(to, from, savedPosition) {
        const initialNavigation = from === START_LOCATION
        if (initialNavigation) {
            // isReady resolves before mount, so waiting here does not delay rendering.
            await appMounted
            await nextTick()
            if (router.currentRoute.value.fullPath !== to.fullPath) return false
        }

        if (savedPosition && (!initialNavigation || performance.getEntriesByType('navigation')[0]?.type === 'back_forward')) {
            return { ...savedPosition, behavior: 'instant' }
        }

        if (!to.hash) return initialNavigation ? { left: 0, top: 0, behavior: 'instant' } : false

        const target = document.getElementById(to.hash.slice(1))
        if (!target?.matches('section') || !target.closest('main')) {
            return initialNavigation ? { left: 0, top: 0, behavior: 'instant' } : false
        }

        const behavior = !initialNavigation && window.matchMedia('(prefers-reduced-motion: no-preference)').matches
            ? 'smooth' : 'instant'
        if (target.id === 'landing-page') {
            return {
                top: 0,
                behavior
            }
        }
        return {
            el: target,
            top: initialNavigation || target.getBoundingClientRect().top < 0 ? getOffsetHeight() : 0,
            behavior
        }
    },
})

let getOffsetHeight = () => {
  const nav = document.querySelector('nav')
  const navHeight = (nav?.getBoundingClientRect().height ?? 0) + 25

  return navHeight
}

export default router
