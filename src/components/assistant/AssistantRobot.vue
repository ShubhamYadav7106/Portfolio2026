<template>
  <svg class="assistant-robot" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="assistant-robot-titanium" x2="86%" y2="100%">
        <stop stop-color="#f9fdff" />
        <stop offset=".35" stop-color="#e3ebf3" />
        <stop offset=".62" stop-color="#a3b3c5" />
        <stop offset=".8" stop-color="#dae4ee" />
        <stop offset="1" stop-color="#74899f" />
      </linearGradient>
      <linearGradient id="assistant-robot-joint" x2="100%" y2="32%">
        <stop stop-color="#3b4b60" />
        <stop offset=".52" stop-color="#8497ab" />
        <stop offset="1" stop-color="#344356" />
      </linearGradient>
      <linearGradient id="assistant-robot-glass" x2="38%" y2="100%">
        <stop stop-color="#263948" />
        <stop offset=".47" stop-color="#101a25" />
        <stop offset="1" stop-color="#04070d" />
      </linearGradient>
      <linearGradient id="assistant-robot-light" x2="0%" y2="100%">
        <stop stop-color="#dcffff" />
        <stop offset=".55" stop-color="#54f5ff" />
        <stop offset="1" stop-color="#09a9e1" />
      </linearGradient>
      <radialGradient id="assistant-robot-halo">
        <stop stop-color="#2beaff" stop-opacity=".64" />
        <stop offset="1" stop-color="#2beaff" stop-opacity="0" />
      </radialGradient>

      <g id="assistant-robot-arm">
        <path d="M69 54h6l2.4 9.5c.5 2.2-.8 4-3 4h-4c-2 0-3.2-1.6-3-3.7Z" fill="url(#assistant-robot-titanium)" stroke="#52677c" stroke-width=".75" />
        <path d="M70 65.8h5v3.8h-5z" fill="url(#assistant-robot-joint)" />
        <circle cx="72" cy="57" r="5.5" fill="url(#assistant-robot-titanium)" stroke="#52677c" stroke-width=".8" />
        <circle cx="72" cy="57" r="3.1" fill="url(#assistant-robot-joint)" />
        <path d="M70.5 57.1a1.6 1.6 0 0 1 2.5-1.3" fill="none" stroke="#75effa" stroke-width=".85" stroke-linecap="round" />
      </g>
      <g id="assistant-robot-grip">
        <path d="M68.4 68.8h6.5c1 0 1.7.7 1.8 1.6l.8 5.4c.2 1.1-.5 1.8-1.4 1.9h-.4l-.3-2.5.1 3c0 1.1-2.1 1.3-2.2.1l-.2-3.1v3.6c0 1-2.1 1-2.2-.1l-.2-3.4v2.1c-.1 1-1.9 1-2.1 0l-.6-3.7-1.2 1c-.8.6-1.9-.4-1.4-1.3l1.8-3.5c.3-.7.6-1.1 1.2-1.1Z" fill="url(#assistant-robot-titanium)" stroke="#52677c" stroke-width=".6" stroke-linejoin="round" />
        <path d="M69.5 71h5.5" stroke="#fff" stroke-opacity=".75" stroke-width=".8" stroke-linecap="round" />
        <path d="M70.7 74.8h.1m2.2 0h.1m2.1 0h.1" stroke="#5c7187" stroke-width=".8" stroke-linecap="round" />
      </g>
    </defs>

    <g id="assistant-robot-figure">
      <path d="M37 69h11v9H36Zm15 0h11l1 9H52Z" fill="url(#assistant-robot-joint)" />
      <path d="M36 75h8c2.5 0 4 1.6 4 3.7V82c0 2-1.3 3.2-3.2 3.2H33.4c-1.8 0-2.7-1-2.4-2.7l.7-3.2c.5-2.4 1.9-4.3 4.3-4.3Zm20 0h8c2.4 0 3.8 1.9 4.3 4.3l.7 3.2c.3 1.7-.6 2.7-2.4 2.7H55.2c-1.9 0-3.2-1.2-3.2-3.2v-3.3c0-2.1 1.5-3.7 4-3.7Z" fill="url(#assistant-robot-titanium)" stroke="#52677c" stroke-width=".8" />
      <path d="M34.8 81.2h8.6m13.2 0h8.6" fill="none" stroke="#168ca9" stroke-width="1.85" stroke-linecap="round" />
      <path d="M35.1 80.9h7.9m14 0h7.9" fill="none" stroke="#93f9ff" stroke-width=".85" stroke-linecap="round" />

      <g class="robot-arm robot-arm--rest">
        <g transform="translate(100 0) scale(-1 1)">
          <use href="#assistant-robot-arm" />
          <use href="#assistant-robot-grip" />
        </g>
      </g>
      <g class="robot-arm robot-arm--wave">
        <use href="#assistant-robot-arm" />
        <g class="robot-hand"><use href="#assistant-robot-grip" /></g>
      </g>

      <path d="M42 41h16v8H42Z" fill="url(#assistant-robot-joint)" />
      <path d="M40 44h20c5.3 0 8.7 3.4 9.3 8.7l-2.4 12.1c-.8 5-4.3 8.1-9.4 8.1h-15c-5.1 0-8.6-3.1-9.4-8.1l-2.4-12.1C31.3 47.4 34.7 44 40 44Z" fill="url(#assistant-robot-titanium)" stroke="#52677c" stroke-width=".85" />
      <path d="M35.6 53.6c.5-3.4 2.7-5.6 6.6-5.6m22.2 5.6c-.5-3.4-2.7-5.6-6.6-5.6" fill="none" stroke="#fff" stroke-opacity=".84" stroke-width="1.05" stroke-linecap="round" />
      <path d="M36.5 65.2c.8 2.8 2.8 4.2 5.7 4.2h15.6c2.9 0 4.9-1.4 5.7-4.2" fill="none" stroke="#607386" stroke-opacity=".7" stroke-width=".7" stroke-linecap="round" />
      <circle class="robot-halo" cx="50" cy="55.6" r="10.6" fill="url(#assistant-robot-halo)" />
      <circle cx="50" cy="55.6" r="7" fill="url(#assistant-robot-joint)" stroke="#e9f6ff" stroke-width=".9" />
      <circle cx="50" cy="55.6" r="5.3" fill="#083246" stroke="url(#assistant-robot-light)" stroke-width="1.55" />
      <circle class="robot-core" cx="50" cy="55.6" r="2.9" fill="url(#assistant-robot-light)" />
      <path d="M48.3 54.8a2 2 0 0 1 2.3-1" fill="none" stroke="#edffff" stroke-width=".75" stroke-linecap="round" />
      <text x="50" y="67.7" fill="#26394d" text-anchor="middle" font-family="system-ui, sans-serif" font-size="5" font-weight="750" letter-spacing=".65">S.Y.</text>

      <g id="assistant-robot-face">
        <path d="M23 19.5c0-3.3 2.4-5.4 5.4-5.4h2v22.3h-3.5c-2.9 0-4.9-2.1-4.9-5Zm54 0c0-3.3-2.4-5.4-5.4-5.4h-2v22.3h3.5c2.9 0 4.9-2.1 4.9-5Z" fill="url(#assistant-robot-joint)" stroke="#52677c" stroke-width=".65" />
        <path d="M24.6 22.5v7m50.8-7v7" fill="none" stroke="#83f6ff" stroke-width="1.15" stroke-linecap="round" />
        <path d="M24 21c0-10.9 8.8-17.5 24.3-17.5h3.4C67.2 3.5 76 10.1 76 21v9.3C76 42 66.7 47.2 52.4 47.2h-4.8C33.3 47.2 24 42 24 30.3Z" fill="url(#assistant-robot-titanium)" stroke="#52677c" stroke-width=".9" />
        <path d="M30 16.5c2.5-6.3 9.1-9.6 18.4-9.6h3.2c8.8 0 14.9 2.8 17.7 7.4" fill="none" stroke="#fff" stroke-opacity=".92" stroke-width="1.25" stroke-linecap="round" />
        <path d="M28.5 22.2c0-7.7 7.6-12 19-12h5c11.4 0 19 4.3 19 12v7.2c0 8-7.6 12.4-18.9 12.4h-5.2c-11.3 0-18.9-4.4-18.9-12.4Z" fill="url(#assistant-robot-glass)" stroke="#506275" stroke-width="1.05" />
        <path d="M31.6 20.6c1.8-5.6 8-8.4 17-8.4h3.1c5.2 0 9.7.9 12.9 2.8-9.9-1.8-23.4-.3-33 5.6Z" fill="#dceeff" opacity=".13" />
        <g class="robot-eyes">
          <ellipse cx="40.8" cy="25.8" rx="7" ry="9" fill="url(#assistant-robot-halo)" opacity=".72" />
          <ellipse cx="59.2" cy="25.8" rx="7" ry="9" fill="url(#assistant-robot-halo)" opacity=".72" />
          <path d="M37.8 24.8c0-2.6 1.4-4.5 3.1-4.5 1.8 0 3.1 1.9 3.1 4.5v2.4c0 2.3-1.3 3.8-3.1 3.8-1.7 0-3.1-1.5-3.1-3.8Zm18.2 0c0-2.6 1.3-4.5 3.1-4.5 1.7 0 3.1 1.9 3.1 4.5v2.4c0 2.3-1.4 3.8-3.1 3.8-1.8 0-3.1-1.5-3.1-3.8Z" fill="url(#assistant-robot-light)" />
        </g>
        <path class="robot-mouth" d="M46 33.4Q50 37.4 54 33.4Q50 37.4 46 33.4Z" fill="#020810" stroke="#7ff4ff" stroke-width="1.45" stroke-linejoin="round" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.assistant-robot {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.robot-eyes {
  transform-box: fill-box;
  transform-origin: center;
}
.robot-mouth { transform-origin: 50% 34.4%; }
#assistant-robot-figure { transform-origin: 50% 85%; }

@media (prefers-reduced-motion: no-preference) {
  .robot-eyes { animation: var(--dashboard-eye-blink, none); }
  .is-projecting .robot-eyes { animation: projection-eyes 820ms ease-out; }
  .is-projecting .robot-mouth { animation: projection-smile 820ms ease-in-out; }
  .is-projecting .robot-halo, .is-projecting .robot-core {
    transform-box: fill-box;
    transform-origin: center;
    animation: core-pulse 820ms ease-out;
  }
  .is-projecting .robot-halo { --pulse-scale: 1.95; }
  .is-projecting .robot-core { --pulse-scale: 1.42; }
  .robot-eyes, .is-projecting :is(.robot-mouth, .robot-halo, .robot-core) {
    animation-play-state: var(--ask-animation-state, running);
  }
}

@keyframes projection-eyes {
  18%, 70% { transform: scale(1.1); filter: brightness(1.35); }
}
@keyframes projection-smile {
  22%, 72% { transform: scale(1.32, 1.6); }
}
@keyframes core-pulse {
  0%, 100% { transform: scale(1); }
  26% { transform: scale(var(--pulse-scale)); filter: brightness(1.55); }
  65% { transform: scale(1.18); filter: brightness(1.2); }
}

.robot-arm, .robot-hand { transform-box: view-box; }
.robot-arm--rest { transform-origin: 28% 57%; transform: rotate(11deg); }
.robot-arm--wave { transform-origin: 72% 57%; transform: rotate(-9deg); }
.robot-hand { transform-origin: 72% 69%; }

@media (prefers-reduced-motion: no-preference) {
  .robot-arm--wave, .robot-arm--wave .robot-hand {
    animation-duration: 6s;
    animation-iteration-count: infinite;
    animation-timing-function: cubic-bezier(.45, 0, .25, 1);
    animation-play-state: var(--launcher-play-state);
  }
  .robot-arm--wave { animation-name: robot-arm-wave; }
  .robot-arm--wave .robot-hand { animation-name: robot-hand-wave; }
  .is-eating .robot-arm--wave, .is-eating .robot-hand { animation: none; }
  .is-thanking .robot-arm--wave, .is-thanking .robot-hand {
    animation-duration: 2.8s;
    animation-iteration-count: 1;
  }
  .is-thanking .robot-arm--wave { animation-name: thank-you-wave; }
  .is-thanking .robot-hand { animation-name: thank-you-hand; }
}

@keyframes thank-you-wave {
  0%, 48%, 100% { transform: rotate(-9deg); }
  15%, 33% { transform: rotate(-114deg); }
  24% { transform: rotate(-125deg); }
}
@keyframes thank-you-hand {
  0%, 15%, 36%, 100% { transform: rotate(0deg); }
  22% { transform: rotate(-18deg); }
  30% { transform: rotate(14deg); }
}

@keyframes robot-arm-wave {
  0%, 4%, 50%, 100% { transform: rotate(-9deg); }
  16% { transform: rotate(-120deg); }
  24%, 35% { transform: rotate(-132deg); }
  40% { transform: rotate(-120deg); }
}
@keyframes robot-hand-wave {
  0%, 16%, 40%, 100% { transform: rotate(0deg); }
  20%, 30% { transform: rotate(-24deg); }
  25%, 35% { transform: rotate(19deg); }
}
</style>

<style>
@keyframes sy-dashboard-eye-blink {
  0%, 100% { transform: scaleY(1); }
  43%, 53% { transform: scaleY(.08); }
}
</style>
