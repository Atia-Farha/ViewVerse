<script setup>
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';

const router = useRouter();

onMounted(() => {
    const { hydrate } = useWhitelist();
    hydrate();

    if (Capacitor.isNativePlatform()) {
        CapApp.addListener('backButton', ({ canGoBack }) => {
            if (canGoBack) router.back();
            else CapApp.exitApp();
        });
    }
});
</script>

<template>
    <div>
        <NuxtRouteAnnouncer />
        <NuxtLayout>
            <NuxtPage />
        </NuxtLayout>
    </div>
</template>
