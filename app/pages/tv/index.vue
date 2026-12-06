<script setup>
import { shareHeadMeta } from '~/utils/share.js';

definePageMeta({ name: 'tv' });
useHead({
    title: 'Popular TV Shows | ViewVerse',
    meta: shareHeadMeta({
        title: 'Popular TV Shows | ViewVerse',
        description: 'Discover the most popular TV shows right now on ViewVerse.',
        path: '/tv',
    }),
});

const tmdb = useTmdb();
</script>

<template>
    <CategoryListPage title="TV Shows. Popular" subtitle="Binge-worthy series from around the world." :fetcher="tmdb.tvPopular" media-type="tv" error-title="Unable to load popular TV shows" empty-title="No shows to show" empty-message="We couldn't find any TV shows in this category." />
</template>
