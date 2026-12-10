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

    document.addEventListener('dragstart', preventLinkDrag, { passive: false });

    if (isNative.value) {
        document.addEventListener('contextmenu', preventDefault, { passive: false });
        document.addEventListener('selectstart', preventSelectStart, { passive: false });
    }
});

function preventDefault(e) {
    e.preventDefault();
}

function preventSelectStart(e) {
    const target = e.target;
    const isEditable = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target.isContentEditable;
    if (!isEditable) e.preventDefault();
}

function preventLinkDrag(e) {
    if (e.target instanceof HTMLAnchorElement) {
        e.preventDefault();
    }
}

onBeforeUnmount(() => {
    window.removeEventListener('offline', onOffline);
    window.removeEventListener('online', onOnline);
    document.removeEventListener('dragstart', preventLinkDrag);
    document.removeEventListener('contextmenu', preventDefault);
    document.removeEventListener('selectstart', preventSelectStart);
});
</script>

<template>
    <div class="app-shell" :class="{ 'has-bottom-nav': isNative, 'is-native': isNative }">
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
    -webkit-tap-highlight-color: transparent;
}

.app-shell a {
    -webkit-touch-callout: none;
    -webkit-user-drag: none;
    user-drag: none;
}

.app-shell a::selection {
    background: transparent;
}

.app-shell.is-native {
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    -webkit-tap-highlight-color: transparent;
}

.app-shell.is-native input,
.app-shell.is-native textarea,
.app-shell.is-native select,
.app-shell.is-native [contenteditable='true'] {
    user-select: auto;
    -webkit-user-select: auto;
}

.app-shell.has-bottom-nav {
    --bottom-nav-height: 64px;
}

.app-shell__main {
    flex: 1;
    padding-top: calc(var(--topbar-height, 56px) + env(safe-area-inset-top, 0px));
    padding-bottom: 64px;
}

.app-shell__main.has-bottom-nav {
    padding-bottom: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom, 0px));
}
</style>
