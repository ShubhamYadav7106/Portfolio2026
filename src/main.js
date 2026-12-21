import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router, { notifyAppMounted } from './router'

const app = createApp(App)

app.use(router)

import './icons'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome' // configuring fontawesome icons
app.component('font-awesome-icon', FontAwesomeIcon) // creating fontawesome component

// Replace the public HTML only when the first route is ready to render.
void router.isReady().then(() => {
    app.mount('#app')
    notifyAppMounted()
}).finally(() => {
    // Vue inserts the particle splash during mount, before the next paint.
    document.documentElement.classList.remove('portfolio-booting')
})
