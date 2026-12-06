<script setup>
import { normalizeList } from '~/utils/media.js';

const MOVIE_TABS = [
    { to: '/movies', label: 'Popular' },
    { to: '/movies/top-rated', label: 'Top Rated' },
    { to: '/movies/upcoming', label: 'Upcoming' },
    { to: '/movies/now-playing', label: 'Now Playing' },
];

const TV_TABS = [
    { to: '/tv', label: 'Popular' },
    { to: '/tv/top-rated', label: 'Top Rated' },
    { to: '/tv/airing-today', label: 'Airing Today' },
    { to: '/tv/on-the-air', label: 'On The Air' },
];

const props = defineProps({
    title: { type: String, required: true },
    subtitle: { type: String, default: null },
    tabs: { type: Array, default: null },
    fetcher: { type: Function, default: null },
    mediaType: { type: String, default: 'movie' },
    errorTitle: { type: String, default: 'Unable to load content' },
    emptyTitle: { type: String, default: 'Nothing to show' },
    emptyMessage: { type: String, default: '' },
});

const resolvedTabs = computed(() => props.tabs ?? (props.mediaType === 'tv' ? TV_TABS : MOVIE_TABS));

const items = ref([]);
const pending = ref(Boolean(props.fetcher));
const error = ref(null);

async function load() {
    if (!props.fetcher) return;
    pending.value = true;
    error.value = null;
    try {
        const data = await props.fetcher();
        items.value = normalizeList(data?.results || []);
    } catch (err) {
        error.value = err;
        items.value = [];
    } finally {
        pending.value = false;
    }
}

if (props.fetcher) {
    await load();
}
</script>

<template>
    <div class="page-shell category-list-page">
        <header class="category-list-page__header">
            <h1 class="t-display-2 category-list-page__title">{{ title }}</h1>
            <p v-if="subtitle" class="t-meta category-list-page__subtitle">{{ subtitle }}</p>
            <nav v-if="resolvedTabs.length" class="category-list-page__tabs" aria-label="Category">
                <NuxtLink v-for="tab in resolvedTabs" :key="tab.to" :to="tab.to" class="category-list-page__tab" :active-class="'is-active'">
                    <span class="category-list-page__tab-text">{{ tab.label }}</span>
                    <span class="category-list-page__tab-rule" aria-hidden="true" />
                </NuxtLink>
            </nav>
        </header>

        <slot v-if="!fetcher" />
        <div v-else-if="pending">
            <ContentGrid :items="[]" :show-skeletons="true" :media-type="mediaType" />
        </div>
        <ErrorState v-else-if="error" :title="errorTitle" :message="error.message" @retry="load" />
        <EmptyState v-else-if="items.length === 0" :icon="mediaType === 'tv' ? 'tv' : 'film'" :title="emptyTitle" :message="emptyMessage" />
        <ContentGrid v-else :items="items" :media-type="mediaType" />
    </div>
</template>

<style scoped>
.category-list-page__header {
    margin-bottom: 32px;
    padding-bottom: 18px;
}

.category-list-page__title {
    margin: 0;
}

.category-list-page__subtitle {
    margin: 8px 0 0;
}

.category-list-page__tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 24px;
    margin-top: 8px;
    padding-bottom: 0;
    border-bottom: 1px solid var(--color-line);
}

.category-list-page__tab {
    position: relative;
    display: inline-block;
    padding: 10px 0 14px;
    color: var(--color-surface-400);
    font-family: var(--font-sans);
    font-size: 0.78rem;
    font-weight: 500;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    text-decoration: none;
    transition: color 500ms ease-in-out;
}

.category-list-page__tab:hover {
    color: var(--color-surface-50);
}

.category-list-page__tab.is-active {
    color: var(--color-surface-50);
}

.category-list-page__tab-rule {
    position: absolute;
    left: 0;
    right: 0;
    bottom: -1px;
    height: 2px;
    background-color: var(--color-brand);
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform 500ms ease-in-out;
}

.category-list-page__tab.is-active .category-list-page__tab-rule {
    transform: scaleX(1);
}
</style>
