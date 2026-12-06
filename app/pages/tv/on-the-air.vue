<script setup>
import { shareHeadMeta } from '~/utils/share.js';

definePageMeta({ name: 'tv-on-the-air' });
useHead({
    title: 'TV Shows On The Air | ViewVerse',
    meta: shareHeadMeta({
        title: 'TV Shows On The Air | ViewVerse',
        description: 'See which TV shows are currently airing new episodes on ViewVerse.',
        path: '/tv/on-the-air',
    }),
});

const tmdb = useTmdb();
</script>

<template>
    <CategoryListPage title="TV Shows. On The Air" subtitle="Currently airing new episodes." :fetcher="tmdb.tvOnTheAir" media-type="tv" error-title="Unable to load on the air shows" empty-title="No shows on the air" empty-message="We couldn't find any shows currently airing." />
</template>
