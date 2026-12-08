<script setup>
import { Capacitor } from '@capacitor/core';
import AppBottomNav from '~/components/app/AppBottomNav.vue';
import { onMounted, onBeforeUnmount, ref } from 'vue';

const isNative = ref(false);
const { success: toastSuccess, warning: toastWarning } = useToast();

function onOffline() {
    toastWarning('You appear to be offline. Some content may not load.');
}

function onOnline() {
    toastSuccess('Back online. Connection restored.');
}

onMounted(() => {
    isNative.value = Capacitor.isNativePlatform();
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
});

onBeforeUnmount(() => {
    window.removeEventListener('offline', onOffline);
    window.removeEventListener('online', onOnline);
});
</script>

<template>
    <div class="app-shell" :class="{ 'has-bottom-nav': isNative }">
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
    --bottom-nav-height: 0px;
}

.app-shell.has-bottom-nav {
    --bottom-nav-height: 64px;
}

.app-shell__main {
    flex: 1;
    padding-top: 56px;
    padding-bottom: 64px;
}

.app-shell__main.has-bottom-nav {
    padding-bottom: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom, 0px));
}
</style>
