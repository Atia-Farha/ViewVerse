import tailwindcss from '@tailwindcss/vite';

const PRERENDER_ROUTES = ['/', '/movies', '/movies/top-rated', '/movies/upcoming', '/movies/now-playing', '/tv', '/tv/top-rated', '/tv/on-the-air', '/tv/airing-today', '/search', '/whitelist', '/download'];

export default defineNuxtConfig({
    ssr: true,
    devtools: { enabled: false },
    telemetry: false,
    routeRules: {
        '/movie/**': { ssr: false, prerender: false },
        '/tv/**': { ssr: false, prerender: false },
        '/person/**': { ssr: false, prerender: false },
        '/watch/movie/**': { ssr: false, prerender: false },
        '/watch/tv/**': { ssr: false, prerender: false },
    },

    app: {
        pageTransition: { name: 'page', mode: 'out-in' },
        head: {
            title: 'ViewVerse',
            htmlAttrs: { lang: 'en' },
            meta: [
                { charset: 'utf-8' },
                { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
                { name: 'theme-color', content: '#07070a' },
                { name: 'robots', content: 'noindex, nofollow, noarchive, nosnippet' },
                {
                    name: 'description',
                    content: 'A platform for browsing and watching movies and TV shows.',
                },
                { property: 'og:site_name', content: 'ViewVerse' },
                { property: 'og:image', content: '/og-image.png' },
                { property: 'og:image:width', content: '1200' },
                { property: 'og:image:height', content: '630' },
                { property: 'og:image:type', content: 'image/png' },
                { name: 'twitter:card', content: 'summary_large_image' },
                { name: 'twitter:image', content: '/og-image.png' },
            ],
            link: [
                { rel: 'preconnect', href: 'https://image.tmdb.org' },
                { rel: 'dns-prefetch', href: 'https://image.tmdb.org' },
                { rel: 'preconnect', href: 'https://api.themoviedb.org' },
                { rel: 'dns-prefetch', href: 'https://api.themoviedb.org' },
                { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
                { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
            ],
        },
    },

    css: ['~/assets/css/main.css'],
    components: [{ path: '~/components', pathPrefix: false }],

    runtimeConfig: {
        public: {
            siteUrl: '',
            tmdbImageBase: 'https://image.tmdb.org/t/p',
            tmdbApiBase: 'https://api.themoviedb.org/3',
            tmdbToken: '',
        },
    },

    features: {
        inlineStyles: true,
    },

    experimental: {
        payloadExtraction: true,
    },

    compatibilityDate: '2025-07-15',

    nitro: {
        preset: 'static',
        compressPublicAssets: false,
        prerender: {
            crawlLinks: true,
            failOnError: false,
            routes: PRERENDER_ROUTES,
            hooks: {
                compiled: async (nitro) => {
                    const tmdbToken = process.env.NUXT_PUBLIC_TMDB_TOKEN || '';
                    if (!tmdbToken) {
                        console.warn('[prerender] NUXT_PUBLIC_TMDB_TOKEN is empty. Skipping genre expansion.');
                        return;
                    }
                    try {
                        const headers = {
                            Authorization: `Bearer ${tmdbToken}`,
                            Accept: 'application/json',
                        };
                        const [movies, tv] = await Promise.all([fetch('https://api.themoviedb.org/3/genre/movie/list?language=en', { headers }).then((r) => r.json()), fetch('https://api.themoviedb.org/3/genre/tv/list?language=en', { headers }).then((r) => r.json())]);
                        const ids = new Set<string>();
                        for (const list of [movies, tv]) {
                            for (const g of list?.genres || []) {
                                if (Number.isFinite(g?.id)) ids.add(String(g.id));
                            }
                        }
                        const dynamic = Array.from(ids).map((id) => `/genre/${id}`);
                        (nitro.options.prerender.routes as string[]).push(...dynamic);
                        console.log(`[prerender] added ${dynamic.length} /genre routes`);
                    } catch (err) {
                        console.warn('[prerender] failed to expand genre routes:', err);
                    }
                },
            },
        },
    },

    vite: {
        plugins: [tailwindcss()],
    },
});
