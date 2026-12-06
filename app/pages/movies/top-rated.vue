<script setup>
import { shareHeadMeta } from '~/utils/share.js';

definePageMeta({ name: 'movies-top-rated' });
useHead({
    title: 'Top Rated Movies | ViewVerse',
    meta: shareHeadMeta({
        title: 'Top Rated Movies | ViewVerse',
        description: 'See the highest-rated movies of all time, ranked by community votes on ViewVerse.',
        path: '/movies/top-rated',
    }),
});

const tmdb = useTmdb();
</script>

<template>
    <CategoryListPage title="Movies. Top Rated" subtitle="The highest-rated films of all time." :fetcher="tmdb.movieTopRated" media-type="movie" error-title="Unable to load top rated movies" empty-title="No movies to show" empty-message="We couldn't find any movies in this category." />
</template>
