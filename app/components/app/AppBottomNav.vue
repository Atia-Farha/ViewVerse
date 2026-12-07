<script setup>
import { Capacitor } from '@capacitor/core';
import { useRoute, useRouter } from 'vue-router';
import { Home, Film, Tv } from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const isNative = Capacitor.isNativePlatform();

const tabs = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/movies', label: 'Movies', icon: Film },
    { to: '/tv', label: 'TV Shows', icon: Tv },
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
            <component :is="tab.icon" class="app-bottom-nav__icon" :stroke-width="1.5" aria-hidden="true" />
            <span class="app-bottom-nav__label">{{ tab.label }}</span>
        </NuxtLink>
    </nav>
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
