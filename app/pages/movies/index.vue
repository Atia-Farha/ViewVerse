<script setup>
import { shareHeadMeta } from '~/utils/share.js';

definePageMeta({ name: 'movies' });
useHead({
    title: 'Popular Movies | ViewVerse',
    meta: shareHeadMeta({
        title: 'Popular Movies | ViewVerse',
        description: 'Discover the most popular movies right now on ViewVerse.',
        path: '/movies',
    }),
});

const tmdb = useTmdb();
</script>

<template>
    <CategoryListPage title="Movies. Popular" subtitle="Discover the latest blockbusters and timeless classics." :fetcher="tmdb.moviePopular" media-type="movie" error-title="Unable to load popular movies" empty-title="No movies to show" empty-message="We couldn't find any movies in this category." />
</template>
