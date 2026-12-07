<script setup>
import { Capacitor } from '@capacitor/core';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const isNative = Capacitor.isNativePlatform();

const tabs = [
    { to: '/', label: 'Home', icon: 'home' },
    { to: '/movies', label: 'Movies', icon: 'film' },
    { to: '/tv', label: 'TV Shows', icon: 'tv' },
];

function isActive(tab) {
    if (tab.to === '/') return route.path === '/';
    return route.path.startsWith(tab.to);
}

function navigate(tab) {
    if (!isActive(tab)) {
        router.push(tab.to);
    }
}
</script>

<template>
    <nav v-if="isNative" class="app-bottom-nav" aria-label="Primary navigation">
        <NuxtLink v-for="tab in tabs" :key="tab.to" :to="tab.to" class="app-bottom-nav__item" :class="{ 'is-active': isActive(tab) }" @click="navigate(tab)">
            <svg class="app-bottom-nav__icon" aria-hidden="true" :data-icon="tab.icon">
                <use :href="`#icon-${tab.icon}`" />
            </svg>
            <span class="app-bottom-nav__label">{{ tab.label }}</span>
        </NuxtLink>
    </nav>

    <svg aria-hidden="true" style="position: absolute; width: 0; height: 0">
        <symbol id="icon-home" viewBox="0 0 24 24">
            <path fill="none" stroke="currentColor" stroke-width="1.5" d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline fill="none" stroke="currentColor" stroke-width="1.5" points="9 22 9 12 15 12 15 22" />
        </symbol>
        <symbol id="icon-film" viewBox="0 0 24 24">
            <rect x="2" y="2" width="20" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" />
            <line x1="2" y1="8" x2="22" y2="8" fill="none" stroke="currentColor" stroke-width="1.5" />
            <line x1="2" y1="16" x2="22" y2="16" fill="none" stroke="currentColor" stroke-width="1.5" />
            <line x1="8" y1="2" x2="8" y2="22" fill="none" stroke="currentColor" stroke-width="1.5" />
            <line x1="16" y1="2" x2="16" y2="22" fill="none" stroke="currentColor" stroke-width="1.5" />
        </symbol>
        <symbol id="icon-tv" viewBox="0 0 24 24">
            <rect x="2" y="7" width="20" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" />
            <path fill="none" stroke="currentColor" stroke-width="1.5" d="M17 21v-5a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v5" />
            <line x1="9" y1="7" x2="9" y2="21" fill="none" stroke="currentColor" stroke-width="1.5" />
            <line x1="15" y1="7" x2="15" y2="21" fill="none" stroke="currentColor" stroke-width="1.5" />
        </symbol>
    </svg>
</template>

<style scoped>
.app-bottom-nav {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 50;
    display: flex;
    background-color: var(--color-bg);
    border-top: 1px solid var(--color-line);
    padding-bottom: env(safe-area-inset-bottom, 0);
}

.app-bottom-nav__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 10px 0;
    color: var(--color-surface-400);
    text-decoration: none;
    font-size: 0.65rem;
    font-weight: 500;
    letter-spacing: 0.02em;
    transition: color 500ms ease-in-out;
    -webkit-tap-highlight-color: transparent;
}

.app-bottom-nav__item:active {
    background-color: rgba(240, 180, 41, 0.06);
}

.app-bottom-nav__item.is-active {
    color: var(--color-brand);
}

.app-bottom-nav__icon {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
    transition: transform 500ms ease-in-out;
}

.app-bottom-nav__item.is-active .app-bottom-nav__icon {
    transform: scale(1.1);
}
</style>
