<template>
  <div class="browser-app">
    <div class="browser-toolbar">
      <button
        class="nav-btn"
        :disabled="!canGoBack"
        :title="$t('os.apps.browser.back')"
        @click="goBack">
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round">
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
      </button>
      <button
        class="nav-btn"
        :disabled="!canGoForward"
        :title="$t('os.apps.browser.forward')"
        @click="goForward">
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      </button>
      <button class="nav-btn" :title="$t('os.apps.browser.refresh')" @click="refresh">
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round">
          <polyline points="23 4 23 10 17 10" />
          <polyline points="1 20 1 14 7 14" />
          <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
        </svg>
      </button>

      <div class="address-bar-container">
        <input
          v-model="inputUrl"
          type="text"
          class="address-bar"
          placeholder="https://..."
          @keyup.enter="navigate" />
      </div>
    </div>

    <div class="browser-content">
      <iframe
        v-if="currentUrl"
        :key="iframeKey"
        :src="currentUrl"
        class="browser-iframe"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups" />
      <div v-else class="empty-state">{{ $t('os.apps.browser.emptyState') }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useCookie } from '#imports';

const inputUrl = ref('https://chrcountback.netlify.app/');
const currentUrl = ref('');
const iframeKey = ref(0);

const historyCookie = useCookie<string[]>('browser_history', {
  default: () => [],
  maxAge: 31536000
});
const history = ref<string[]>([]);
const currentIndex = ref(-1);

onMounted(() => {
  if (historyCookie.value && historyCookie.value.length > 0) {
    history.value = [...historyCookie.value];
    currentIndex.value = history.value.length - 1;
    const initialUrl = history.value[currentIndex.value] || '';
    currentUrl.value = initialUrl;
    inputUrl.value = initialUrl;
  } else {
    navigate();
  }
});

const canGoBack = computed(() => currentIndex.value > 0);
const canGoForward = computed(() => currentIndex.value < history.value.length - 1);

const formatUrl = (url: string) => {
  if (!url) return '';
  url = url.trim();
  if (!/^https?:\/\//i.test(url)) {
    return 'https://' + url;
  }
  return url;
};

const navigate = () => {
  const destination = formatUrl(inputUrl.value);
  if (!destination) return;

  if (destination !== currentUrl.value) {
    history.value = history.value.slice(0, currentIndex.value + 1);
    history.value.push(destination);
    currentIndex.value++;
    saveHistory();
  }

  currentUrl.value = destination;
  inputUrl.value = destination;
};

const goBack = () => {
  if (canGoBack.value) {
    currentIndex.value--;
    const dest = history.value[currentIndex.value] || '';
    currentUrl.value = dest;
    inputUrl.value = dest;
  }
};

const goForward = () => {
  if (canGoForward.value) {
    currentIndex.value++;
    const dest = history.value[currentIndex.value] || '';
    currentUrl.value = dest;
    inputUrl.value = dest;
  }
};

const refresh = () => {
  iframeKey.value++;
};

const saveHistory = () => {
  if (history.value.length > 50) {
    history.value = history.value.slice(-50);
    currentIndex.value = history.value.length - 1;
  }
  historyCookie.value = [...history.value];
};
</script>

<style scoped lang="scss">
.browser-app {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: var(--os-window-bg);
  color: var(--os-text);
  overflow: hidden;
}

.browser-toolbar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: rgba(0, 0, 0, 0.15);
  border-bottom: 1px solid var(--os-border-color);
  backdrop-filter: blur(10px);
}

.nav-btn {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.07);
  color: var(--os-text);
  cursor: pointer;
  padding: 7px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.18s ease;

  &:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.15);
  }

  &:active:not(:disabled) {
    transform: scale(0.93);
  }

  &:disabled {
    opacity: 0.25;
    cursor: not-allowed;
  }
}

.address-bar-container {
  flex: 1;
  display: flex;
}

.address-bar {
  width: 100%;
  padding: 7px 14px;
  border-radius: 10px;
  border: 1px solid var(--os-border-color);
  background: rgba(0, 0, 0, 0.25);
  color: var(--os-text);
  font-family: inherit;
  font-size: 13px;
  outline: none;
  transition: all 0.2s ease;

  &:focus {
    border-color: var(--os-primary-color, rgba(255,255,255,0.4));
    background: rgba(0, 0, 0, 0.4);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--os-primary-color, #fff) 12%, transparent);
  }
}

.browser-content {
  flex: 1;
  position: relative;
  background-color: #fff;
}

.browser-iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: none;
  pointer-events: auto;
  touch-action: auto;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #666;
  font-size: 14px;
}
</style>
