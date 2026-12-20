<template>
    <article :class="['reveal-with-focus flex flex-col lg:grid lg:grid-cols-2 lg:gap-x-4 transition-opacity motion-reduce:transition-none duration-500', showProject || !images.length ? 'opacity-1' : 'opacity-0']">
        <div class="flex flex-col space-y-4" :class="project.alignLeft ? 'text-left' : 'lg:text-right'">
            <p>{{ project.yearCompleted }}</p>
            <h3 class="text-xl font-extrabold pb-2">{{ project.projectName }}</h3>
            <p class="text-slate-500 dark:text-slate-300">{{ project.description }}</p>
            <p class="text-slate-600 dark:text-slate-400">{{ project.techStack }}</p>
            <div class="flex space-x-6 items-center text-slate-600 dark:text-slate-400" :class="!project.alignLeft ? 'lg:justify-end' : ''">
                <template v-for="link in project.links" :key="`${link.type}-${link.label}-${link.url || ''}`">
                <button v-if="link.type === 'assistant'" type="button" class="flex items-center space-x-2 hover:text-link-color focus:text-link-color dark:hover:text-violet-400 dark:focus:text-violet-400" aria-haspopup="dialog" @click="$emit('open-assistant', $event.currentTarget)">
                    <ChatBubbleLeftRightIcon class="h-7 w-7"/>
                    <span>{{ link.label }}</span>
                </button>
                <a v-else :href="link.url" :aria-label="link.label ? undefined : `${link.type === 'git' ? 'Source code for' : 'Visit'} ${project.projectName}`" class="flex items-center space-x-2 hover:text-link-color focus:text-link-color dark:hover:text-violet-400 dark:focus:text-violet-400" target="_blank">
                    <span v-if="link.type == 'git'" class="flex items-center space-x-2">
                        <font-awesome-icon icon="fa-brands fa-github" class="h-7 w-7"></font-awesome-icon>
                        <span>{{ link.label }}</span>
                    </span>
                    <span v-else-if="link.type == 'external'" class="flex items-center space-x-2">
                        <ArrowTopRightOnSquareIcon class="h-7 w-7"/>
                        <span>{{ link.label }}</span>
                    </span>
                    <span v-else class="flex items-center space-x-2">
                        <LinkIcon class="h-6 w-6"/>
                        <span>{{ link.label }}</span>
                    </span>
                </a>
                </template>
            </div>
        </div>
        <div v-if="images.length" class="order-first pb-4 lg:pb-0" :class="{ 'lg:order-none': project.alignLeft }">
            <div v-for="(image, index) in images" :key="index" class="mb-4 last:mb-0">
                <div class="relative">
                    <div class="absolute -inset-2 rounded-xl -z-10 blur-3xl opacity-30 bg-gradient-to-br from-pink-300 via-purple-300 to-indigo-300 dark:from-pink-900 dark:via-purple-900 dark:to-indigo-900"></div>
                    <div class="relative bg-gradient-to-br from-white/60 via-slate-50 to-white/30 dark:from-slate-800 dark:via-gray-900 dark:to-black rounded-xl overflow-hidden shadow-lg border border-gray-200 dark:border-gray-700 transition-transform transition-shadow duration-300 ease-out transform hover:scale-[1.02] hover:shadow-2xl focus:shadow-2xl">
                        <img
                            v-bind="image"
                            :alt="image.alt ?? `${project.projectName} screenshot ${index + 1}`"
                            class="block w-full h-auto object-contain"
                            loading="lazy"
                            decoding="async"
                            @load="showProject = true"
                            @error="showProject = true"
                        />
                    </div>
                </div>
            </div>
        </div>
    </article>
</template>
<script setup>
import { computed, ref } from 'vue'
import { LinkIcon, ArrowTopRightOnSquareIcon, ChatBubbleLeftRightIcon } from '@heroicons/vue/24/solid';
import { fullPhotoSizes, portfolioImage } from '../portfolio-images'

const props = defineProps({
    project: Object
})
defineEmits(['open-assistant'])

const images = computed(() => (props.project.imageLinks ?? [props.project.imageLink])
    .filter(Boolean)
    .map(path => portfolioImage(path, fullPhotoSizes)))
const showProject = ref(false)

</script>
