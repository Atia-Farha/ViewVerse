<script setup>
import { formatRuntime, getYear, truncate } from '~/utils/format.js';
import { normalizeList } from '~/utils/media.js';
import { shareHeadMeta } from '~/utils/share.js';

definePageMeta({
    name: 'home',
});

useHead({
    title: 'Home | ViewVerse',
    meta: shareHeadMeta({
        title: 'ViewVerse - Movies and TV, simplified',
        description: 'A platform for browsing and watching movies and TV shows.',
        path: '/',
    }),
});

const tmdb = useTmdb();
const toast = useToast();

const EMPTY_ROWS = {
    trending: [],
    popularMovies: [],
    popularTv: [],
    topRated: [],
    nowPlaying: [],
    upcoming: [],
    airingToday: [],
};

function toHeroItem(m) {
    if (!m) return null;
    const mediaType = m.media_type === 'tv' || m.first_air_date ? 'tv' : 'movie';
    const genres = Array.isArray(m.genres)
        ? m.genres
              .map((g) => g.name)
              .filter(Boolean)
              .slice(0, 3)
        : [];
    return {
        id: m.id,
        mediaType,
        title: m.title || m.name || m.original_title || m.original_name || '',
        backdropPath: m.backdrop_path || null,
        rating: typeof m.vote_average === 'number' ? m.vote_average : null,
        year: getYear(m.release_date || m.first_air_date),
        runtime: formatRuntime(m.runtime),
        genres,
        overview: truncate(m.overview || '', 320),
        posterPath: m.poster_path || null,
    };
}

const { data: homeData } = await useAsyncData(
    'home-page-data',
    async () => {
        const [trendingRaw, popularM, popularTv, topM, topT, nowPlaying, upcoming, airingToday] = await Promise.all([tmdb.trending('all', 'week').catch(() => null), loadRow(() => tmdb.moviePopular()), loadRow(() => tmdb.tvPopular()), tmdb.movieTopRated().catch(() => null), tmdb.tvTopRated().catch(() => null), loadRow(() => tmdb.movieNowPlaying()), loadRow(() => tmdb.movieUpcoming()), loadRow(() => tmdb.tvAiringToday())]);

        const trendingResults = Array.isArray(trendingRaw?.results) ? trendingRaw.results : [];
        const trending = normalizeList(trendingResults);

        const allTop = [...(topM?.results || []), ...(topT?.results || [])];
        allTop.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
        const topRated = normalizeList(allTop.slice(0, 20));

        const top = trendingResults.find(Boolean) || null;
        let hero = null;
        if (top) {
            const isTv = top.media_type === 'tv' || top.first_air_date;
            try {
                const details = await tmdb.fetchRaw(`/${isTv ? 'tv' : 'movie'}/${top.id}`);
                hero = toHeroItem(details || top);
            } catch {
                hero = toHeroItem(top);
            }
        }

        const nextRows = {
            trending,
            popularMovies: popularM,
            popularTv: popularTv,
            topRated,
            nowPlaying,
            upcoming,
            airingToday,
        };

        return { rows: nextRows, hero };
    },
    {
        default: () => ({ rows: { ...EMPTY_ROWS }, hero: null }),
        transform: (payload) => ({
            rows: payload?.rows || { ...EMPTY_ROWS },
            hero: payload?.hero || null,
        }),
    }
);

const rows = ref(homeData.value?.rows || { ...EMPTY_ROWS });
const heroItem = ref(homeData.value?.hero || null);
const errors = ref({});

watch(
    homeData,
    (val) => {
        if (!val) return;
        rows.value = val.rows || { ...EMPTY_ROWS };
        if (val.hero) heroItem.value = val.hero;
        const nextErrors = {};
        for (const [k, list] of Object.entries(rows.value)) {
            nextErrors[k] = list.length === 0;
        }
        errors.value = nextErrors;
    },
    { immediate: true }
);

async function loadRow(fetcher) {
    try {
        const data = await fetcher();
        const results = Array.isArray(data?.results) ? data.results : [];
        return normalizeList(results);
    } catch {
        return [];
    }
}

async function fetchClientFallback() {
    errors.value = {};
    const trendingPromise = tmdb.trending('all', 'week').catch(() => null);

    trendingPromise.then((trendingRaw) => {
        const top = Array.isArray(trendingRaw?.results) ? trendingRaw.results.find(Boolean) : null;
        if (!top) return;
        if (!heroItem.value) {
            heroItem.value = toHeroItem(top);
        }
        const isTv = top.media_type === 'tv' || top.first_air_date;
        tmdb.fetchRaw(`/${isTv ? 'tv' : 'movie'}/${top.id}`)
            .then((details) => {
                if (details) heroItem.value = toHeroItem(details);
            })
            .catch(() => {});
    });

    const rowTasks = [
        ['trending', loadRow(() => trendingPromise)],
        ['popularMovies', loadRow(() => tmdb.moviePopular())],
        ['popularTv', loadRow(() => tmdb.tvPopular())],
        [
            'topRated',
            loadRow(async () => {
                const [m, t] = await Promise.all([tmdb.movieTopRated(), tmdb.tvTopRated()]);
                const allItems = [...(m?.results || []), ...(t?.results || [])];
                allItems.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
                return { results: allItems.slice(0, 20) };
            }),
        ],
        ['nowPlaying', loadRow(() => tmdb.movieNowPlaying())],
        ['upcoming', loadRow(() => tmdb.movieUpcoming())],
        ['airingToday', loadRow(() => tmdb.tvAiringToday())],
    ];

    await Promise.all(
        rowTasks.map(async ([key, promise]) => {
            const list = await promise;
            rows.value[key] = list;
            errors.value[key] = list.length === 0;
        })
    );
}

const hasErrors = computed(() => Object.values(errors.value).some(Boolean));

onMounted(async () => {
    const needsClientFetch = !heroItem.value || Object.values(rows.value).every((list) => list.length === 0);
    if (needsClientFetch) {
        await fetchClientFallback();
    }
    if (hasErrors.value) {
        toast.warning('Some sections could not be loaded. The page may be incomplete.');
    }
});

function onPlayHero(item) {
    if (!item) return;
    if (item.mediaType === 'tv') {
        navigateTo(`/tv/${item.id}`);
        return;
    }
    navigateTo(`/watch/movie/${item.id}`);
}
</script>

<template>
    <div class="home">
        <MovieHero v-if="heroItem" :item="heroItem" @play="onPlayHero" />
        <div v-else class="home__hero-skeleton" aria-hidden="true">
            <Skeleton height="78vh" rounded="none" />
            <div class="home__hero-skeleton-body">
                <Skeleton width="55%" height="56px" rounded="sm" />
                <Skeleton width="38%" height="20px" rounded="sm" />
                <Skeleton width="85%" height="14px" rounded="sm" />
                <Skeleton width="80%" height="14px" rounded="sm" />
            </div>
        </div>

        <ContentRow title="Trending This Week" :items="rows.trending" view-all-href="/movies">
            <template #default="{ item }">
                <MediaCard :item="item" />
            </template>
            <template v-if="rows.trending.length === 0" #append>
                <li v-for="i in 6" :key="`trend-skeleton-${i}`" class="home__skeleton-item">
                    <Skeleton height="100%" rounded="sm" />
                </li>
            </template>
        </ContentRow>

        <ContentRow title="Popular Movies" :items="rows.popularMovies" view-all-href="/movies">
            <template #default="{ item }">
                <MediaCard :item="item" media-type="movie" />
            </template>
        </ContentRow>

        <ContentRow title="Popular TV Shows" :items="rows.popularTv" view-all-href="/tv">
            <template #default="{ item }">
                <MediaCard :item="item" media-type="tv" />
            </template>
        </ContentRow>

        <ContentRow title="Top Rated" :items="rows.topRated">
            <template #default="{ item }">
                <MediaCard :item="item" />
            </template>
        </ContentRow>

        <ContentRow title="Now Playing" :items="rows.nowPlaying">
            <template #default="{ item }">
                <MediaCard :item="item" media-type="movie" />
            </template>
        </ContentRow>

        <ContentRow title="Upcoming" :items="rows.upcoming" view-all-href="/movies/upcoming">
            <template #default="{ item }">
                <MediaCard :item="item" media-type="movie" />
            </template>
        </ContentRow>

        <ContentRow title="Airing Today" :items="rows.airingToday" view-all-href="/tv/airing-today">
            <template #default="{ item }">
                <MediaCard :item="item" media-type="tv" />
            </template>
        </ContentRow>

        <GenresList />
    </div>
</template>

<style scoped>
.home {
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding-bottom: 64px;
}

.home__hero-skeleton {
    position: relative;
    min-height: 78vh;
    max-height: 880px;
    overflow: hidden;
}

.home__hero-skeleton-body {
    position: absolute;
    left: 4vw;
    right: 4vw;
    bottom: 56px;
    max-width: 720px;
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.home__skeleton-item {
    aspect-ratio: 2 / 3;
}
</style>
