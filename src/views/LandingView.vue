<template>
    <section :class="heroClasses.section" id="landing-page">
        <div :class="heroClasses.layout">
            <img :class="heroClasses.portrait" class="transition-all duration-700 ease-out hover:translate-y-1 hover:shadow-[0_25px_60px_rgba(59,130,246,0.55)] motion-reduce:transition-none motion-reduce:hover:translate-y-0" :src="getImageUrl(content.portraitLink)" :alt="`Portrait of ${content.name}`" loading="eager" fetchpriority="high" decoding="async" width="384" height="384" />
            <div :class="heroClasses.copy">
                <p :class="heroClasses.intro">{{ content.intro }}</p>
                <h1 :class="heroClasses.name">{{ content.name }}.</h1>
                <h2 :class="heroClasses.role">{{ content.role }}</h2>
                <p :class="heroClasses.message">{{ content.message }}</p>
                <p :class="heroClasses.experience">
                    <BriefcaseIcon class="h-4 w-4 shrink-0" aria-hidden="true" />
                    {{ content.experience }}
                </p>
                <div :class="heroClasses.actions">
                    <RouterLink :class="heroClasses.primaryAction" to="/#work-section">Explore My Work</RouterLink>
                    <RouterLink :class="heroClasses.secondaryAction" to="/#contact-section">Get in Touch</RouterLink>
                </div>
            </div>
        </div>
    </section>
</template>
<script setup>
import { BriefcaseIcon } from '@heroicons/vue/24/outline'
import { RouterLink } from 'vue-router'
import { heroClasses } from '../portfolio'

defineProps({
    content: Object
})

function getImageUrl(path) {
    return new URL(`../assets/images/${path.replace(/^images\//, '')}`, import.meta.url).href
}
</script>
