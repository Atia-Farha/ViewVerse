<script setup>
import { Capacitor } from '@capacitor/core';
import AppBottomNav from '~/components/app/AppBottomNav.vue';
import { onMounted, onBeforeUnmount } from 'vue';

const isNative = Capacitor.isNativePlatform();
const { success: toastSuccess, warning: toastWarning } = useToast();

function onOffline() {
    toastWarning('You appear to be offline. Some content may not load.');
}

function onOnline() {
    toastSuccess('Back online. Connection restored.');
}

onMounted(() => {
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
});

onBeforeUnmount(() => {
    window.removeEventListener('offline', onOffline);
    window.removeEventListener('online', onOnline);
});
</script>

<template>
    <div class="app-shell">
        <a href="#main-content" class="skip-link">Skip to main content</a>
        <AppHeader />
        <main id="main-content" class="app-shell__main" tabindex="-1" :class="{ 'has-bottom-nav': isNative }">
            <slot />
        </main>
        <AppBottomNav v-if="isNative" />
        <AppFooter v-if="!isNative" />
        <Toast />
    </div>
</template>

<style scoped>
.app-shell {
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    background-color: var(--color-bg);
}

.app-shell__main {
    flex: 1;
    padding-top: 56px;
}

.app-shell__main.has-bottom-nav {
    padding-bottom: 88px;
}
</style>
