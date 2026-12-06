<script setup>
import { Capacitor } from '@capacitor/core';
import { VIDRIFT_ORIGINS } from '~/utils/vidrift.js';
import { BINGEAPI_ORIGIN } from '~/utils/bingeapi.js';
import { EMBEDWAVE_ORIGIN } from '~/utils/embedwave.js';

const PROVIDERS = [
    { id: 'bingeapi', label: 'BingeAPI' },
    { id: 'vidrift', label: 'VidRift' },
    { id: 'embedwave', label: 'EmbedWave' },
];

const AUTO_CHAIN = ['bingeapi', 'vidrift', 'embedwave'];

const ALLOWED_ORIGINS = [...VIDRIFT_ORIGINS, BINGEAPI_ORIGIN, EMBEDWAVE_ORIGIN];

const props = defineProps({
    src: { type: String, required: true },
    fallbackSrc: { type: String, default: '' },
    embedwaveSrc: { type: String, default: '' },
});

const hasError = ref(false);
const errorMsg = ref('');
const iframeRef = ref(null);
const isPlaying = ref(false);

const toast = useToast();
const LOAD_TIMEOUT_MS = 30000;
const BINGEAPI_FAIL_DELAY_MS = 5000;
let loadTimeoutTimer = null;
let bingeapiFailTimer = null;

const mode = ref('auto');
const activeProvider = ref('bingeapi');

const isNative = Capacitor.isNativePlatform();

function srcForProvider(id) {
    if (id === 'bingeapi') return props.src;
    if (id === 'vidrift') return props.fallbackSrc;
    if (id === 'embedwave') return props.embedwaveSrc;
    return '';
}

function isSafeUrl(raw) {
    if (typeof raw !== 'string' || !raw) return false;
    let url;
    try {
        url = new URL(raw);
    } catch {
        return false;
    }
    return url.protocol === 'https:' && ALLOWED_ORIGINS.includes(url.origin);
}

const activeSrc = computed(() => srcForProvider(activeProvider.value));
const safeSrc = computed(() => (isSafeUrl(activeSrc.value) ? activeSrc.value : ''));
const isBlockedSrc = computed(() => Boolean(activeSrc.value) && !safeSrc.value);

useWakeLock(computed(() => Boolean(safeSrc.value) && !hasError.value));

function clearBingeapiFailTimer() {
    if (bingeapiFailTimer) {
        clearTimeout(bingeapiFailTimer);
        bingeapiFailTimer = null;
    }
}

function clearLoadTimer() {
    clearBingeapiFailTimer();
    if (loadTimeoutTimer) {
        clearTimeout(loadTimeoutTimer);
        loadTimeoutTimer = null;
    }
}

function startLoadTimer() {
    clearLoadTimer();
    if (typeof window === 'undefined') return;
    if (!activeSrc.value || hasError.value) return;

    isPlaying.value = false;
    loadTimeoutTimer = setTimeout(() => {
        if (!isPlaying.value && !hasError.value) {
            const label = PROVIDERS.find((p) => p.id === activeProvider.value)?.label || 'Current source';
            toast.warning(`${label} is taking longer than usual to load. Try switching to another source above.`, { duration: 0 });
        }
    }, LOAD_TIMEOUT_MS);
}

function markPlaybackStarted() {
    isPlaying.value = true;
    clearLoadTimer();
}

function onIframeLoad() {
    hasError.value = false;
    errorMsg.value = '';
    if (mode.value === 'auto' && activeProvider.value === 'bingeapi' && !isPlaying.value && !bingeapiFailTimer) {
        bingeapiFailTimer = setTimeout(() => {
            if (activeProvider.value === 'bingeapi' && !isPlaying.value && !hasError.value) {
                handleFailure('bingeapi', 'BingeAPI');
            }
        }, BINGEAPI_FAIL_DELAY_MS);
    }
}

function selectProvider(id) {
    if (id === activeProvider.value && mode.value === id) return;
    clearBingeapiFailTimer();
    mode.value = id;
    activeProvider.value = id;
    hasError.value = false;
    errorMsg.value = '';
}

function retry() {
    hasError.value = false;
    errorMsg.value = '';
    if (mode.value === 'auto') {
        activeProvider.value = 'bingeapi';
    }
    startLoadTimer();
    if (iframeRef.value) {
        const original = iframeRef.value.src;
        iframeRef.value.src = '';
        requestAnimationFrame(() => {
            if (iframeRef.value) iframeRef.value.src = original;
        });
    }
}

function tryNextInChain() {
    const idx = AUTO_CHAIN.indexOf(activeProvider.value);
    for (let i = idx + 1; i < AUTO_CHAIN.length; i++) {
        const next = AUTO_CHAIN[i];
        if (srcForProvider(next)) {
            activeProvider.value = next;
            hasError.value = false;
            errorMsg.value = '';
            return true;
        }
    }

    clearLoadTimer();
    hasError.value = true;
    errorMsg.value = 'All streaming sources failed. Please try again later or choose another source above.';
    return false;
}

function handleFailure(providerId, defaultLabel) {
    clearLoadTimer();
    const label = PROVIDERS.find((p) => p.id === providerId)?.label || defaultLabel;
    if (mode.value !== 'auto') {
        hasError.value = true;
        errorMsg.value = `${label} failed to load this title. Please try another source above.`;
    } else {
        tryNextInChain();
    }
}

function onIframeError() {
    handleFailure(activeProvider.value, 'Source');
}

function handleMessage(event) {
    if (!ALLOWED_ORIGINS.includes(event.origin)) return;
    if (!iframeRef.value?.contentWindow || event.source !== iframeRef.value.contentWindow) return;
    if (!event.data || typeof event.data !== 'object') return;

    if (VIDRIFT_ORIGINS.includes(event.origin) && (event.data.type === 'vidrift:unpaused' || event.data.type === 'vidrift:progress')) {
        markPlaybackStarted();
        return;
    }

    if (event.origin === BINGEAPI_ORIGIN && event.data.source === 'bingeapi_player') {
        if (event.data.event === 'serverchange' || event.data.event === 'buffering' || event.data.event === 'duration') {
            clearBingeapiFailTimer();
            return;
        }
        if (event.data.event === 'play' || event.data.event === 'time') {
            clearBingeapiFailTimer();
            markPlaybackStarted();
            return;
        }
        if (event.data.event === 'error' && activeProvider.value === 'bingeapi') {
            const info = String(event.data.info || '').toLowerCase();
            const isTerminal = info.includes('all servers') || info.includes('no source') || info.includes('could not be found') || info.includes('not found');
            if (isTerminal) {
                clearBingeapiFailTimer();
                handleFailure('bingeapi', 'BingeAPI');
            } else {
                clearBingeapiFailTimer();
                bingeapiFailTimer = setTimeout(() => {
                    if (activeProvider.value === 'bingeapi' && !isPlaying.value && !hasError.value) {
                        handleFailure('bingeapi', 'BingeAPI');
                    }
                }, BINGEAPI_FAIL_DELAY_MS);
            }
            return;
        }
        return;
    }

    if (VIDRIFT_ORIGINS.includes(event.origin) && event.data.type === 'vidrift:wont-play' && activeProvider.value === 'vidrift') {
        handleFailure('vidrift', 'VidRift');
        return;
    }

    if (event.origin === EMBEDWAVE_ORIGIN && (event.data.error || event.data.type === 'error') && activeProvider.value === 'embedwave') {
        handleFailure('embedwave', 'EmbedWave');
        return;
    }
}

function handleFullscreenChange() {
    if (!screen.orientation?.lock) return;
    if (document.fullscreenElement) {
        screen.orientation.lock('landscape').catch(() => {});
    } else {
        try {
            screen.orientation.unlock();
        } catch {}
    }
}

onMounted(() => {
    window.addEventListener('message', handleMessage);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    if (activeSrc.value) {
        startLoadTimer();
    }
});

onBeforeUnmount(() => {
    clearLoadTimer();
    window.removeEventListener('message', handleMessage);
    document.removeEventListener('fullscreenchange', handleFullscreenChange);
});

watch(activeSrc, (newSrc) => {
    if (newSrc) {
        startLoadTimer();
    } else {
        clearLoadTimer();
    }
});

watch(
    () => props.src,
    () => {
        hasError.value = false;
        errorMsg.value = '';
        mode.value = 'auto';
        activeProvider.value = 'bingeapi';
        isPlaying.value = false;
    }
);
</script>

<template>
    <div class="video-player">
        <div class="video-player__source-bar">
            <label for="video-source-select" class="video-player__source-label">Source</label>
            <div class="video-player__select-wrap">
                <select id="video-source-select" class="video-player__select" :value="activeProvider" @change="(e) => selectProvider(e.target.value)">
                    <option v-for="p in PROVIDERS" :key="p.id" :value="p.id">
                        {{ p.label }}
                    </option>
                </select>
                <svg viewBox="0 0 24 24" aria-hidden="true" class="video-player__select-arrow">
                    <path fill="currentColor" d="M7 10l5 5 5-5z" />
                </svg>
            </div>
        </div>

        <div v-if="isBlockedSrc" class="video-player__placeholder">
            <div class="video-player__placeholder-inner">
                <p class="video-player__placeholder-eyebrow">Player unavailable</p>
                <p class="video-player__placeholder-note">This source isn't allowed.</p>
            </div>
        </div>

        <div v-else class="video-player__frame">
            <iframe :key="activeProvider" ref="iframeRef" :src="safeSrc" title="Video player" frameborder="0" allowfullscreen :sandbox="isNative || activeProvider === 'bingeapi' ? undefined : 'allow-scripts allow-same-origin allow-forms allow-presentation'" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" :referrerpolicy="activeProvider === 'embedwave' ? 'no-referrer' : 'strict-origin-when-cross-origin'" @load="onIframeLoad" @error="onIframeError" />
            <div v-if="hasError" class="video-player__error" role="alert">
                <p>{{ errorMsg || 'Unable to load the player. Try again.' }}</p>
                <Button variant="primary" size="md" @click="retry">Retry</Button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.video-player {
    position: relative;
    width: 100%;
    background-color: #000;
    border: 1px solid var(--color-line);
    border-radius: 0;
    overflow: hidden;
}

.video-player__source-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 12px;
    background-color: rgba(7, 7, 10, 0.88);
    border-bottom: 1px solid var(--color-line);
}

.video-player__source-label {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-surface-400);
    white-space: nowrap;
    flex-shrink: 0;
}

.video-player__select-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    min-width: 140px;
}

.video-player__select {
    appearance: none;
    background-color: var(--color-bg-elevated);
    color: var(--color-surface-50);
    border: 1px solid var(--color-line);
    border-radius: 0;
    padding: 5px 28px 5px 10px;
    font-family: var(--font-sans);
    font-size: 0.82rem;
    font-weight: 500;
    letter-spacing: 0.02em;
    width: 100%;
    cursor: pointer;
    transition:
        border-color 500ms ease-in-out,
        color 500ms ease-in-out;
}

.video-player__select:hover,
.video-player__select:focus-visible {
    border-color: var(--color-brand);
    outline: none;
}

.video-player__select:focus-visible {
    outline: 2px solid var(--color-brand);
    outline-offset: 1px;
}

.video-player__select option {
    background-color: var(--color-bg-elevated);
    color: var(--color-surface-100);
    font-family: var(--font-sans);
}

.video-player__select-arrow {
    position: absolute;
    right: 8px;
    width: 14px;
    height: 14px;
    pointer-events: none;
    color: var(--color-brand);
}

.video-player__placeholder {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    display: flex;
    align-items: center;
    justify-content: center;
    background: radial-gradient(circle at 50% 35%, rgba(240, 180, 41, 0.08) 0%, transparent 55%), var(--color-bg-elevated);
}

.video-player__placeholder-inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    text-align: center;
}

.video-player__placeholder-eyebrow {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--color-surface-500);
}

.video-player__placeholder-note {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 0.7rem;
    letter-spacing: 0.08em;
    color: var(--color-surface-500);
}

.video-player__frame {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
}

.video-player__frame iframe {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
}

.video-player__error {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
    align-items: center;
    justify-content: center;
    color: #fff;
    background-color: rgba(7, 7, 10, 0.92);
    padding: 24px;
    text-align: center;
}
</style>
