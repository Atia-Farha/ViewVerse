<script setup>
import { shareHeadMeta } from '~/utils/share.js';

definePageMeta({ name: 'movies-upcoming' });
useHead({
    title: 'Upcoming Movies | ViewVerse',
    meta: shareHeadMeta({
        title: 'Upcoming Movies | ViewVerse',
        description: 'Get an early look at the most anticipated upcoming movies on ViewVerse.',
        path: '/movies/upcoming',
    }),
});

const tmdb = useTmdb();
</script>

<template>
    <CategoryListPage title="Movies. Upcoming" subtitle="Coming soon to a screen near you." :fetcher="tmdb.movieUpcoming" media-type="movie" error-title="Unable to load upcoming movies" empty-title="No upcoming movies" empty-message="We couldn't find any upcoming releases right now." />
</template>
