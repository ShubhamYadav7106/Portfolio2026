<template>
    <section class="min-h-[40vh] md:min-h-[60vh] w-full" ref="aboutSection" id="about-section">
        <div class="relative flex py-5 items-center" :class="[visible ? 'translate-y-0 opacity-1 blur-0' : 'translate-y-4 opacity-0 blur-sm', 'transition-all motion-reduce:transition-none duration-500']">
            <h2 class="text-3xl font-bold pr-5">😎 About Me</h2>
            <div class="flex-grow border-t border-black dark:border-white border-1"></div>
        </div>
        <div :class="['flex flex-col gap-y-4 lg:grid lg:grid-cols-2 lg:gap-x-5 lg:gap-y-0 mb-6 text-slate-500 dark:text-slate-300 transition-all motion-reduce:transition-none duration-500 delay-300', visible ? 'translate-y-0 opacity-1 blur-0' : 'translate-y-4 opacity-0 blur-sm']">
            <div class="order-2 lg:order-none">
                <div class="space-y-4">
                    <p v-for="paragraph in content.autobiography" class="m-0">{{ paragraph }}</p>
                </div>
                <div class="tech-stack mt-4 space-y-2">
                    <h3 class="font-semibold text-slate-900 dark:text-slate-100">Tech Stack</h3>
                    <div v-for="(skills, category) in skillGroups" :key="category">
                        <h4 class="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">{{ category }}</h4>
                        <ul class="skill-grid grid gap-1.5">
                            <li v-for="tech in skills" :key="tech" class="skill-card flex min-w-0 items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs leading-tight text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                                <component v-if="aiIcons[tech]" :is="aiIcons[tech]" class="h-4 w-4 shrink-0 text-slate-600 dark:text-slate-300" aria-hidden="true" />
                                <img v-else :src="skillIcons[tech]" width="16" height="16" alt="" class="h-4 w-4 shrink-0" />
                                <span class="min-w-0">{{ tech }}</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
            <div class="grid w-full grid-cols-2 gap-4 order-1 lg:order-none self-start lg:self-center">
                <img v-bind="portfolioImage(content.photo1Link, portraitTileSizes)" class="shadow-md w-full h-auto aspect-[3/4] object-contain bg-gray-100 dark:bg-gray-800" loading="lazy" decoding="async" />
                <img v-bind="portfolioImage(content.photo3Link, portraitTileSizes)" class="shadow-md w-full h-auto aspect-[3/4] object-contain bg-gray-100 dark:bg-gray-800" loading="lazy" decoding="async" />
                <img v-bind="portfolioImage(content.photo2Link, fullPhotoSizes)" class="col-span-2 shadow-md w-full h-auto object-contain" alt="" loading="lazy" decoding="async" />
            </div>
        </div>
    </section>
</template>
<script setup>
import { ref } from 'vue';
import { BookOpenIcon, CommandLineIcon, CpuChipIcon, QueueListIcon, ShieldCheckIcon, SparklesIcon } from '@heroicons/vue/24/outline'
import { onIntersect } from '../composables/onIntersect'
import { fullPhotoSizes, portfolioImage, portraitTileSizes } from '../portfolio-images'
import { skillGroups } from '../portfolio'
import javascriptIcon from '../assets/skills/javascript.svg'
import typescriptIcon from '../assets/skills/typescript.svg'
import pythonIcon from '../assets/skills/python.svg'
import reactIcon from '../assets/skills/react.svg'
import tailwindIcon from '../assets/skills/tailwind.svg'
import nodeIcon from '../assets/skills/nodejs.svg'
import apiIcon from '../assets/skills/rest-api.svg'
import mongoIcon from '../assets/skills/mongodb.svg'
import reduxIcon from '../assets/skills/redux.svg'

const aiIcons = {
    'Generative AI': SparklesIcon,
    'LLM Integration': CpuChipIcon,
    'Prompt Engineering': CommandLineIcon,
    'AI Guardrails': ShieldCheckIcon,
    'Response Streaming': QueueListIcon,
    'Knowledge Grounding': BookOpenIcon,
}

const skillIcons = {
    JavaScript: javascriptIcon,
    TypeScript: typescriptIcon,
    Python: pythonIcon,
    React: reactIcon,
    'Tailwind CSS': tailwindIcon,
    'Redux Toolkit': reduxIcon,
    'Node.js': nodeIcon,
    'REST APIs': apiIcon,
    MongoDB: mongoIcon,
}

const props = defineProps({
    content: Object,
    transitions: Object
})

const aboutSection = ref({})
const visible = props.transitions.active && window.matchMedia('(prefers-reduced-motion: no-preference)').matches ? onIntersect(aboutSection, !!props.transitions.showOnce, { threshold: props.transitions.thresholdOption }) : true

</script>

<style scoped>
.skill-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
}
.tech-stack { container-type: inline-size; }
.skill-card { min-height: 2.75rem; }
.skill-card span { text-wrap: balance; }
@media (min-width: 640px) {
    .skill-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@container (max-width: 345px) {
    .skill-card {
        flex-direction: column;
        justify-content: center;
        gap: .25rem;
        padding: .25rem;
        min-height: 3.75rem;
        text-align: center;
    }
}
@container (max-width: 180px) {
    .skill-grid { grid-template-columns: 1fr; }
}
</style>
