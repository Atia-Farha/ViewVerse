<script setup>
import { shareHeadMeta } from '~/utils/share.js';

definePageMeta({ name: 'movies-now-playing' });
useHead({
    title: 'Now Playing in Theaters | ViewVerse',
    meta: shareHeadMeta({
        title: 'Now Playing in Theaters | ViewVerse',
        description: 'See movies currently playing in theaters on ViewVerse.',
        path: '/movies/now-playing',
    }),
});

const tmdb = useTmdb();
</script>

<template>
    <CategoryListPage title="Movies. Now Playing" subtitle="Currently in theaters and on demand." :fetcher="tmdb.movieNowPlaying" media-type="movie" error-title="Unable to load movies in theaters" empty-title="No movies in theaters" empty-message="We couldn't find any movies currently playing." />
</template>
