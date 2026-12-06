<script setup>
import { shareHeadMeta } from '~/utils/share.js';

definePageMeta({ name: 'tv-top-rated' });
useHead({
    title: 'Top Rated TV Shows | ViewVerse',
    meta: shareHeadMeta({
        title: 'Top Rated TV Shows | ViewVerse',
        description: 'See the highest-rated TV shows of all time, ranked by community votes on ViewVerse',
        path: '/tv/top-rated',
    }),
});

const tmdb = useTmdb();
</script>

<template>
    <CategoryListPage title="TV Shows. Top Rated" subtitle="The highest-rated series of all time." :fetcher="tmdb.tvTopRated" media-type="tv" error-title="Unable to load top rated TV shows" empty-title="No shows to show" empty-message="We couldn't find any TV shows in this category." />
</template>
