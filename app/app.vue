<script setup>
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { ScreenOrientation } from '@capacitor/screen-orientation';

const router = useRouter();

onMounted(async () => {
    const { hydrate } = useWhitelist();
    hydrate();

    if (!Capacitor.isNativePlatform()) return;

    StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    StatusBar.setBackgroundColor({ color: '#07070a' }).catch(() => {});
    StatusBar.setStyle({ style: Style.Dark }).catch(() => {});

    CapApp.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack) router.back();
        else CapApp.exitApp();
    });

    document.addEventListener('fullscreenchange', () => {
        if (document.fullscreenElement) {
            ScreenOrientation.lock({ orientation: 'landscape' }).catch(() => {});
        } else {
            ScreenOrientation.unlock().catch(() => {});
        }
    });
});
</script>

<template>
    <div>
        <NuxtLoadingIndicator color="#f0b429" :height="3" />
        <NuxtRouteAnnouncer />
        <NuxtLayout>
            <NuxtPage />
        </NuxtLayout>
    </div>
</template>
