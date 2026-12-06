<script setup>
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { ScreenOrientation } from '@capacitor/screen-orientation';

const router = useRouter();
const { info: toastInfo } = useToast();

async function checkAppUpdate() {
    const res = await fetch('https://api.github.com/repos/Atia-Farha/ViewVerse/releases/latest');
    if (!res.ok) return;
    const release = await res.json();
    const tag = release?.tag_name;
    if (!tag) return;

    const { version: nativeVersion } = await CapApp.getInfo();
    if (nativeVersion === tag.replace(/^v/, '')) return;

    const assetName = Capacitor.getPlatform() === 'ios' ? 'ViewVerse-iOS.ipa' : 'ViewVerse-Android.apk';
    const nativeAsset = release?.assets?.find((a) => a.name === assetName);
    toastInfo(`ViewVerse ${tag} is available.`, {
        duration: 0,
        actionLabel: 'Download',
        actionUrl: nativeAsset?.browser_download_url || release.html_url,
    });
}

onMounted(() => {
    const { hydrate } = useWhitelist();
    hydrate();

    if (!Capacitor.isNativePlatform()) return;

    checkAppUpdate().catch(() => {});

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
