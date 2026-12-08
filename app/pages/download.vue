<script setup>
import { Download, Smartphone } from 'lucide-vue-next';

useHead({ title: 'Download Mobile App | ViewVerse' });

const RELEASES_URL = 'https://github.com/Atia-Farha/ViewVerse/releases';
const ANDROID_LATEST_URL = 'https://github.com/Atia-Farha/ViewVerse/releases/latest/download/ViewVerse-Android.apk';
const IOS_LATEST_URL = 'https://github.com/Atia-Farha/ViewVerse/releases/latest/download/ViewVerse-iOS.ipa';
const CACHE_KEY = 'viewverse:latest-release';
const CACHE_TTL = 1000 * 60 * 60;
const loading = ref(true);
const release = ref(null);
const error = ref(false);

function formatSize(bytes) {
    if (!bytes) return '';
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getCachedRelease() {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const { data, ts } = JSON.parse(raw);
        if (Date.now() - ts > CACHE_TTL) return null;
        return data;
    } catch {
        return null;
    }
}

function setCachedRelease(data) {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() }));
    } catch {}
}

function safeReleaseAssetUrl(raw, fallback) {
    if (typeof raw !== 'string' || !raw) return fallback;
    try {
        const url = new URL(raw);
        if (url.protocol !== 'https:') return fallback;
        if (url.hostname === 'github.com' || url.hostname.endsWith('.githubusercontent.com')) {
            return url.href;
        }
    } catch {}
    return fallback;
}

const androidAsset = computed(() => release.value?.assets?.find((a) => a.name === 'ViewVerse-Android.apk') || null);
const iosAsset = computed(() => release.value?.assets?.find((a) => a.name === 'ViewVerse-iOS.ipa') || null);
const androidDownloadUrl = computed(() => safeReleaseAssetUrl(androidAsset.value?.browser_download_url, ANDROID_LATEST_URL));
const iosDownloadUrl = computed(() => safeReleaseAssetUrl(iosAsset.value?.browser_download_url, IOS_LATEST_URL));

onMounted(async () => {
    const cached = getCachedRelease();
    if (cached) {
        release.value = cached;
        loading.value = false;
        return;
    }
    try {
        const res = await fetch('https://api.github.com/repos/Atia-Farha/ViewVerse/releases/latest');
        if (!res.ok) throw new Error('Failed');
        const data = await res.json();
        release.value = data;
        setCachedRelease(data);
    } catch {
        error.value = true;
    } finally {
        loading.value = false;
    }
});
</script>

<template>
    <section class="page-shell download-page">
        <header class="download-page__header">
            <p class="download-page__eyebrow">Mobile App</p>
            <h1 class="download-page__title">Download ViewVerse</h1>
            <p class="download-page__subtitle">
                <template v-if="release?.tag_name">Latest release: {{ release.tag_name }}</template>
                <template v-else-if="loading">Checking latest release…</template>
                <template v-else>Get the latest app for both Android and iOS.</template>
            </p>
        </header>

        <div class="download-page__grid">
            <article class="download-card">
                <div class="download-card__head">
                    <Smartphone :size="20" aria-hidden="true" class="download-card__icon" />
                    <h2 class="download-card__title">Android</h2>
                    <span v-if="androidAsset" class="download-card__meta">{{ formatSize(androidAsset.size) }}</span>
                </div>
                <p class="download-card__desc">Direct `.apk` installer. Tap "More details → Install anyway" if Play Protect prompts on first sideload.</p>
                <a :href="androidDownloadUrl" class="download-card__btn" download="ViewVerse-Android.apk" target="_blank" rel="noopener noreferrer">
                    <Download :size="16" aria-hidden="true" />
                    <span>Download APK</span>
                </a>
            </article>

            <article class="download-card">
                <div class="download-card__head">
                    <Smartphone :size="20" aria-hidden="true" class="download-card__icon" />
                    <h2 class="download-card__title">iOS</h2>
                    <span v-if="iosAsset" class="download-card__meta">{{ formatSize(iosAsset.size) }}</span>
                </div>
                <p class="download-card__desc">Installable `.ipa` package. Sideload onto iPhone/iPad using Sideloadly or AltStore.</p>
                <a :href="iosDownloadUrl" class="download-card__btn" download="ViewVerse-iOS.ipa" target="_blank" rel="noopener noreferrer">
                    <Download :size="16" aria-hidden="true" />
                    <span>Download IPA</span>
                </a>
            </article>
        </div>

        <p class="download-page__fallback">Download an earlier version from <a :href="RELEASES_URL" target="_blank" rel="noopener noreferrer">GitHub Releases</a>.</p>
    </section>
</template>

<style scoped>
.download-page__header {
    margin-bottom: 36px;
}

.download-page__eyebrow {
    margin: 0 0 8px;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--color-brand);
}

.download-page__title {
    margin: 0 0 10px;
    font-family: var(--font-display);
    font-size: clamp(2rem, 4vw, 2.75rem);
    font-weight: 600;
    color: var(--color-surface-50);
}

.download-page__subtitle {
    margin: 0;
    color: var(--color-surface-400);
    font-size: 0.95rem;
}

.download-page__grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 20px;
}

.download-card {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 24px;
    background-color: var(--color-bg-elevated);
    border: 1px solid var(--color-line);
    transition: border-color 500ms ease-in-out;
}

.download-card:hover {
    border-color: var(--color-brand);
}

.download-card__head {
    display: flex;
    align-items: center;
    gap: 10px;
}

.download-card__icon {
    color: var(--color-brand);
}

.download-card__title {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 600;
    color: var(--color-surface-50);
}

.download-card__meta {
    margin-left: auto;
    font-family: var(--font-mono);
    font-size: 0.78rem;
    color: var(--color-surface-400);
}

.download-card__desc {
    margin: 0;
    flex: 1;
    font-size: 0.9rem;
    line-height: 1.55;
    color: var(--color-surface-300);
}

.download-card__btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 11px 18px;
    background-color: var(--color-brand);
    color: var(--color-brand-ink);
    font-weight: 600;
    font-size: 0.88rem;
    text-decoration: none;
    transition:
        background-color 500ms ease-in-out,
        transform 500ms ease-in-out;
}

.download-card__btn:hover {
    background-color: var(--color-brand-hover);
}

.download-card__btn:active {
    transform: scale(0.985);
}

.download-page__fallback {
    margin-top: 24px;
    font-size: 0.85rem;
    color: var(--color-surface-400);
}

.download-page__fallback a {
    color: var(--color-brand);
    text-decoration: underline;
    transition: color 500ms ease-in-out;
}
</style>
