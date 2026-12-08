<script setup>
import { Search, Bookmark, Film, Tv, List, User } from 'lucide-vue-next';

const props = defineProps({
    title: { type: String, default: 'Nothing here yet' },
    message: { type: String, default: '' },
    icon: {
        type: String,
        default: 'search',
        validator: (v) => ['search', 'bookmark', 'film', 'tv', 'list', 'user'].includes(v),
    },
});

const iconComponents = {
    search: Search,
    bookmark: Bookmark,
    film: Film,
    tv: Tv,
    list: List,
    user: User,
};

const IconComponent = iconComponents[props.icon] || Search;

const displayTitle = computed(() => props.title?.trim() || 'Nothing here yet');

const displayMessage = computed(() => {
    const raw = props.message?.trim();
    if (!raw) return '';
    if (raw.toLowerCase() === displayTitle.value.toLowerCase()) return '';
    return raw;
});
</script>

<template>
    <div class="empty-state">
        <div class="empty-state__content">
            <div class="empty-state__icon" aria-hidden="true">
                <component :is="IconComponent" size="48" stroke-width="1.25" />
            </div>
            <h3 class="empty-state__title">
                {{ displayTitle }}
            </h3>
            <p v-if="displayMessage" class="empty-state__message">
                {{ displayMessage }}
            </p>
            <slot />
        </div>
    </div>
</template>

<style scoped>
.empty-state {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 60vh;
    padding: 48px 16px;
    text-align: center;
    color: var(--color-surface-200);
}

.empty-state__content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    width: 100%;
    max-width: 36rem;
}

.empty-state__icon {
    color: var(--color-surface-500);
    margin-bottom: 4px;
}

.empty-state__title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 1.35rem;
    font-weight: 500;
    color: var(--color-surface-50);
    letter-spacing: -0.01em;
}

.empty-state__message {
    margin: 0;
    font-size: 0.95rem;
    line-height: 1.6;
    color: var(--color-surface-400);
}
</style>
