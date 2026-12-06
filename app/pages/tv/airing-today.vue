<script setup>
import { shareHeadMeta } from '~/utils/share.js';

definePageMeta({ name: 'tv-airing-today' });
useHead({
    title: 'TV Shows Airing Today | ViewVerse',
    meta: shareHeadMeta({
        title: 'TV Shows Airing Today | ViewVerse',
        description: 'See which TV shows are airing today on ViewVerse.',
        path: '/tv/airing-today',
    }),
});

const tmdb = useTmdb();
</script>

<template>
    <CategoryListPage title="TV Shows. Airing Today" subtitle="Episodes dropping today." :fetcher="tmdb.tvAiringToday" media-type="tv" error-title="Unable to load shows airing today" empty-title="Nothing airing today" empty-message="We couldn't find any shows airing today." />
</template>
