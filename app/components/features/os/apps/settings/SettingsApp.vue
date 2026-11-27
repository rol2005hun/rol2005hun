<template>
  <div class="settings-app">
    <div class="sidebar-wrapper">
      <button
        v-show="canScrollLeft"
        type="button"
        class="scroll-nav-btn left"
        aria-label="Scroll left"
        @click="scrollSidebar(-1)">
        <Icon name="ph:caret-left-bold" />
      </button>
      <div
        ref="scrollContainer"
        class="sidebar"
        @scroll="updateScrollButtons"
        @mousedown="onMouseDown"
        @mouseleave="onMouseLeave"
        @mouseup="onMouseUp"
        @mousemove="onMouseMove">
        <ul>
          <li :class="{ active: activeTab === 'appearance' }" @click="activeTab = 'appearance'">
            <Icon name="ph:paint-brush-broad-fill" class="icon" />
            {{ $t('os.apps.settings.appearance') }}
          </li>
          <li :class="{ active: activeTab === 'wallpaper' }" @click="activeTab = 'wallpaper'">
            <Icon name="ph:image-fill" class="icon" />
            {{ $t('os.apps.settings.wallpaper') }}
          </li>
          <li :class="{ active: activeTab === 'language' }" @click="activeTab = 'language'">
            <Icon name="ph:globe-hemisphere-west-fill" class="icon" />
            {{ $t('os.apps.settings.language') }}
          </li>
          <li :class="{ active: activeTab === 'system' }" @click="activeTab = 'system'">
            <Icon name="ph:cpu-fill" class="icon" />
            {{ $t('os.apps.settings.system') }}
          </li>
        </ul>
      </div>
      <button
        v-show="canScrollRight"
        type="button"
        class="scroll-nav-btn right"
        aria-label="Scroll right"
        @click="scrollSidebar(1)">
        <Icon name="ph:caret-right-bold" />
      </button>
    </div>
    <div class="content">
      <transition name="fade-slide" mode="out-in">
        <div v-if="activeTab === 'appearance'" key="appearance" class="tab-content">
          <div class="header">
            <h2>{{ $t('os.apps.settings.themeSelection') }}</h2>
            <p class="subtitle">{{ $t('os.apps.settings.themeSubtitle') }}</p>
          </div>

          <div class="theme-grid">
            <button
              v-for="theme in themeStore.availableThemes"
              :key="theme.id"
              class="theme-card"
              :class="{ active: themeStore.currentTheme === theme.id }"
              :style="{ '--theme-color': theme.color }"
              @click="themeStore.setTheme(theme.id)">
              <div class="color-preview" :style="{ backgroundColor: theme.color }" />
              <span>{{ $t(theme.nameKey) }}</span>
            </button>
          </div>

          <div class="section-title">
            <Icon name="ph:palette-fill" />
            <span>{{ $t('os.apps.settings.accentColor') }}</span>
          </div>

          <div class="accent-customizer glass-panel">
            <div class="color-picker-row">
              <input
                type="color"
                :value="themeStore.accentColor || '#3b82f6'"
                class="color-input"
                @input="(e) => themeStore.setAccentColor((e.target as HTMLInputElement).value)" />
              <div class="accent-info">
                <p>{{ $t('os.apps.settings.accentDesc') }}</p>
                <button
                  v-if="themeStore.accentColor"
                  class="reset-link"
                  @click="themeStore.setAccentColor('')">
                  {{ $t('os.apps.settings.resetAccent') }}
                </button>
              </div>
            </div>
            <div
              class="preview-line"
              :style="{
                backgroundColor: themeStore.accentColor || 'var(--os-primary-color)'
              }"></div>
          </div>
        </div>

        <div v-else-if="activeTab === 'wallpaper'" key="wallpaper" class="tab-content">
          <div class="header">
            <h2>{{ $t('os.apps.settings.wallpaperSelection') }}</h2>
            <p class="subtitle">{{ $t('os.apps.settings.wallpaperSubtitle') }}</p>
          </div>

          <div class="wallpaper-grid">
            <button
              v-for="wp in themeStore.availableWallpapers"
              :key="wp.id"
              class="wallpaper-card"
              :class="{ active: themeStore.currentWallpaper === wp.id }"
              @click="themeStore.setWallpaper(wp.id)">
              <div
                class="wallpaper-preview"
                :style="{ backgroundImage: 'url(' + wp.thumb + ')' }" />
              <div class="active-indicator">
                <Icon name="ph:check-circle-fill" />
              </div>
            </button>
          </div>

          <div class="section-title">
            <Icon name="ph:paint-brush-broad-duotone" />
            <span>{{ $t('os.apps.settings.customWallpaper') }}</span>
          </div>

          <div class="custom-wallpaper-form glass-panel">
            <div class="input-group">
              <label>{{ $t('os.apps.settings.wallpaperUrl') }}</label>
              <div class="input-row">
                <input v-model="customUrlInput" type="text" placeholder="https://..." />
                <button
                  class="apply-btn"
                  :disabled="!customUrlInput.trim()"
                  @click="applyCustomUrl">
                  <Icon name="ph:check-bold" />
                </button>
              </div>
            </div>

            <div class="divider">
              <span>{{ $t('os.apps.settings.or') || 'OR' }}</span>
            </div>

            <div class="input-group">
              <label>{{ $t('os.apps.settings.uploadWallpaper') }}</label>
              <input type="file" accept="image/*" class="file-input" @change="handleFileUpload" />
            </div>

            <div
              v-if="themeStore.currentWallpaper === 'custom' && themeStore.customWallpaperData"
              class="custom-preview-box">
              <div
                class="wallpaper-preview"
                :style="{ backgroundImage: 'url(' + themeStore.customWallpaperData + ')' }" />
            </div>
          </div>
        </div>

        <div v-else-if="activeTab === 'language'" key="language" class="tab-content">
          <div class="header">
            <h2>{{ $t('os.apps.settings.languageSelection') }}</h2>
            <p class="subtitle">{{ $t('os.apps.settings.languageSubtitle') }}</p>
          </div>

          <div class="theme-grid">
            <button
              class="theme-card lang-card"
              :class="{ active: languageStore.currentLanguage === 'en' }"
              @click="languageStore.setLanguage('en')">
              <div class="language-icon"><Icon name="flag:gb-4x3" /></div>
              <span>{{ $t('os.apps.settings.english') }}</span>
            </button>
            <button
              class="theme-card lang-card"
              :class="{ active: languageStore.currentLanguage === 'hu' }"
              @click="languageStore.setLanguage('hu')">
              <div class="language-icon"><Icon name="flag:hu-4x3" /></div>
              <span>{{ $t('os.apps.settings.hungarian') }}</span>
            </button>
          </div>
        </div>

        <div v-else-if="activeTab === 'system'" key="system" class="tab-content">
          <div class="header">
            <h2>{{ $t('os.apps.settings.systemInfo') }}</h2>
            <p class="subtitle">{{ $t('os.apps.settings.systemSubtitle') }}</p>
          </div>

          <div class="system-grid">
            <div class="info-card glass-panel">
              <div class="info-item">
                <span class="label">OS Name</span>
                <span class="val">RanzakOS v3.4</span>
              </div>
              <div class="info-item">
                <span class="label">Kernel</span>
                <span class="val">Nuxt 4 / Vue 3.4</span>
              </div>
              <div class="info-item">
                <span class="label">Architecture</span>
                <span class="val">x86_64 Web-WASM</span>
              </div>
            </div>

            <div class="settings-card glass-panel desktop-only-setting">
              <div class="card-header">
                <Icon name="ph:layout-fill" />
                <h3>{{ $t('os.apps.settings.desktopLayout') }}</h3>
              </div>
              <div class="setting-row">
                <div class="label-group">
                  <span>{{ $t('os.apps.settings.showClock') }}</span>
                  <p>{{ $t('os.apps.settings.clockDesc') }}</p>
                </div>
                <label class="switch">
                  <input
                    type="checkbox"
                    :checked="themeStore.activeWidgets.clock"
                    @change="themeStore.toggleWidget('clock')" />
                  <span class="slider"></span>
                </label>
              </div>

              <div class="setting-row">
                <div class="label-group">
                  <span>{{ $t('os.apps.settings.showStats') }}</span>
                  <p>{{ $t('os.apps.settings.statsDesc') }}</p>
                </div>
                <label class="switch">
                  <input
                    type="checkbox"
                    :checked="themeStore.activeWidgets.stats"
                    @change="themeStore.toggleWidget('stats')" />
                  <span class="slider"></span>
                </label>
              </div>

              <div class="setting-row">
                <div class="label-group">
                  <span>{{ $t('os.apps.settings.showWelcome') }}</span>
                  <p>{{ $t('os.apps.settings.welcomeDesc') }}</p>
                </div>
                <label class="switch">
                  <input
                    type="checkbox"
                    :checked="themeStore.activeWidgets.welcome"
                    @change="themeStore.toggleWidget('welcome')" />
                  <span class="slider"></span>
                </label>
              </div>

              <div class="setting-row">
                <div class="label-group">
                  <span>{{ $t('os.apps.settings.showMusic') }}</span>
                  <p>{{ $t('os.apps.settings.musicDesc') }}</p>
                </div>
                <label class="switch">
                  <input
                    type="checkbox"
                    :checked="themeStore.activeWidgets.music"
                    @change="themeStore.toggleWidget('music')" />
                  <span class="slider"></span>
                </label>
              </div>

              <div class="setting-row">
                <div class="label-group">
                  <span>{{ $t('os.apps.settings.showTodo') }}</span>
                  <p>{{ $t('os.apps.settings.todoDesc') }}</p>
                </div>
                <label class="switch">
                  <input
                    type="checkbox"
                    :checked="themeStore.activeWidgets.todo"
                    @change="themeStore.toggleWidget('todo')" />
                  <span class="slider"></span>
                </label>
              </div>

              <div class="setting-row">
                <div class="label-group">
                  <span>{{ $t('os.apps.settings.floatingTaskbar') }}</span>
                  <p>{{ $t('os.apps.settings.floatingTaskbarDesc') }}</p>
                </div>
                <label class="switch">
                  <input
                    type="checkbox"
                    :checked="desktopStore.isTaskbarFloating"
                    @change="desktopStore.toggleTaskbarFloating()" />
                  <span class="slider"></span>
                </label>
              </div>
              <div class="setting-row vertical">
                <div class="label-group">
                  <span>{{ $t('os.apps.settings.taskbarPosition') }}</span>
                  <p>{{ $t('os.apps.settings.taskbarPosDesc') }}</p>
                </div>
                <div class="pos-picker">
                  <button
                    v-for="pos in ['top', 'bottom', 'left', 'right']"
                    :key="pos"
                    class="pos-btn"
                    :class="{ active: desktopStore.taskbarPosition === pos }"
                    @click="
                      desktopStore.setTaskbarPosition(pos as 'top' | 'bottom' | 'left' | 'right')
                    ">
                    {{ $t(`os.apps.settings.pos.${pos}`) }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { useThemeStore } from '@/stores/features/os/useThemeStore';
import { useLanguageStore } from '@/stores/features/os/useLanguageStore';
import { useDesktopStore } from '@/stores/features/os/useDesktopStore';

const themeStore = useThemeStore();
const languageStore = useLanguageStore();
const desktopStore = useDesktopStore();

const activeTab = ref<'appearance' | 'wallpaper' | 'language' | 'system'>('appearance');

const scrollContainer = ref<HTMLElement | null>(null);
const canScrollLeft = ref(false);
const canScrollRight = ref(false);

const updateScrollButtons = () => {
  const el = scrollContainer.value;
  if (!el) return;
  canScrollLeft.value = el.scrollLeft > 4;
  canScrollRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
};

const scrollSidebar = (direction: -1 | 1) => {
  const el = scrollContainer.value;
  if (!el) return;
  el.scrollBy({ left: direction * 180, behavior: 'smooth' });
};

onMounted(() => {
  nextTick(updateScrollButtons);
  window.addEventListener('resize', updateScrollButtons);
});

onUnmounted(() => {
  window.removeEventListener('resize', updateScrollButtons);
});

let isDown = false;
let startX = 0;
let scrollLeft = 0;

const onMouseDown = (e: MouseEvent) => {
  if (!scrollContainer.value) return;
  // Csak akkor kellhet ha mobil nezetben (vizszintes) vagyunk, desktopon nincsen ertelme
  if (scrollContainer.value.scrollWidth <= scrollContainer.value.clientWidth) return;
  isDown = true;
  scrollContainer.value.style.cursor = 'grabbing';
  startX = e.pageX - scrollContainer.value.offsetLeft;
  scrollLeft = scrollContainer.value.scrollLeft;
};

const onMouseLeave = () => {
  isDown = false;
  if (scrollContainer.value) {
    scrollContainer.value.style.cursor = 'default';
  }
};

const onMouseUp = () => {
  isDown = false;
  if (scrollContainer.value) {
    scrollContainer.value.style.cursor = 'default';
  }
};

const onMouseMove = (e: MouseEvent) => {
  if (!isDown || !scrollContainer.value) return;
  e.preventDefault();
  const x = e.pageX - scrollContainer.value.offsetLeft;
  const walk = (x - startX) * 1.5; // Scroll-fast
  scrollContainer.value.scrollLeft = scrollLeft - walk;
};

const customUrlInput = ref('');

watch(
  () => themeStore.customWallpaperData,
  (newVal) => {
    if (themeStore.currentWallpaper === 'custom' && newVal && newVal.startsWith('http')) {
      customUrlInput.value = newVal;
    }
  },
  { immediate: true }
);

const applyCustomUrl = () => {
  if (customUrlInput.value.trim()) {
    themeStore.setCustomWallpaper(customUrlInput.value.trim());
  }
};

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    const file = target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDim = 1920;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
            themeStore.setCustomWallpaper(compressedDataUrl);
            customUrlInput.value = '';
          }
        };
        img.src = e.target.result as string;
      }
    };
    reader.readAsDataURL(file);
  }
};
</script>

<style scoped lang="scss">
.settings-app {
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 100%;
  background: var(--os-window-bg, rgba(30, 30, 30, 0.95));
  color: var(--os-text, var(--os-text));
  border-radius: inherit;
  overflow: hidden;

  @media (max-width: 768px) {
    flex-direction: column;
  }
}

.sidebar-wrapper {
  display: flex;
  flex-shrink: 0;
  position: relative;

  @media (max-width: 768px) {
    width: 100%;
    align-items: center;
    background: rgba(0, 0, 0, 0.2);
    border-bottom: 1px solid var(--os-border-color, var(--os-border-color));
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
}

.scroll-nav-btn {
  display: none;

  @media (max-width: 768px) {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 5;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.16);
    background: rgba(15, 17, 24, 0.85);
    backdrop-filter: blur(8px);
    color: var(--os-text, #fff);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);
    transition: all 0.15s ease;

    &:active {
      transform: translateY(-50%) scale(0.92);
    }

    &.left {
      left: 6px;
    }

    &.right {
      right: 6px;
    }
  }
}

.sidebar {
  width: 220px;
  background: rgba(0, 0, 0, 0.2);
  border-right: 1px solid var(--os-border-color, var(--os-border-color));
  padding: 24px 12px;
  flex-shrink: 0;
  overflow-y: auto;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);

  @media (max-width: 768px) {
    width: 100%;
    max-width: 100%;
    padding: 12px 0;
    background: transparent;
    border-right: none;
    border-bottom: none;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    display: flex;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior-x: contain;
    scrollbar-width: none;
    &::-webkit-scrollbar {
      display: none;
    }
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;

    @media (max-width: 768px) {
      flex-direction: row;
      gap: 12px;
      padding: 0 16px;
      width: max-content;
      min-width: 100%;
      flex-shrink: 0;
    }

    li {
      padding: 12px 16px;
      border-radius: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 14px;
      font-weight: 500;
      color: var(--os-text);
      opacity: 0.7;
      transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
      white-space: nowrap;
      flex-shrink: 0;

      .icon {
        font-size: 20px;
        transition: color 0.3s ease;
      }

      &:hover {
        background: var(--os-hover);
        color: var(--os-text);
        opacity: 0.95;
        transform: translateX(4px);

        @media (max-width: 768px) {
          transform: translateY(-2px);
        }
      }

      &.active {
        background: var(--os-primary-color, var(--os-border-color));
        color: var(--os-primary-text, #000);
        font-weight: 600;
        box-shadow: 0 4px 15px
          color-mix(in srgb, var(--os-primary-color, var(--os-text)) 20%, transparent);

        .icon {
          color: var(--os-primary-text, #000);
        }

        &:hover {
          transform: translateY(0);
        }
      }
    }
  }
}

.content {
  flex: 1;
  padding: 32px;
  overflow-y: auto;
  position: relative;
  background: radial-gradient(circle at top right, var(--os-border-color), transparent 70%);

  @media (max-width: 768px) {
    padding: 20px;
  }
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(15px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-15px);
}

.header {
  margin-bottom: 32px;

  h2 {
    margin: 0 0 8px 0;
    font-size: 28px;
    font-weight: 700;
    letter-spacing: -0.5px;
    color: var(--os-text);
  }

  .subtitle {
    font-size: 15px;
    opacity: 0.7;
    margin: 0;
    line-height: 1.5;
  }
}

.theme-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 20px;

  @media (max-width: 480px) {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 16px;
  }
}

.theme-card {
  --theme-color: var(--os-text);
  background: rgba(20, 20, 25, 0.4);
  border: 1px solid var(--os-border-color);
  border-radius: 16px;
  padding: 20px 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  color: var(--os-text, var(--os-text));
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);

  &:hover {
    background: var(--os-hover);
    transform: translateY(-4px);
    border-color: color-mix(in srgb, var(--os-text) 20%, transparent);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
  }

  &.active {
    border-color: var(--theme-color);
    background: var(--os-hover);
    box-shadow:
      0 8px 30px color-mix(in srgb, var(--theme-color) 30%, transparent),
      0 0 0 1px var(--theme-color) inset;
  }

  .color-preview {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
    border: 3px solid var(--os-primary-color);
    transition: transform 0.3s ease;
  }

  &:hover .color-preview {
    transform: scale(1.05);
  }

  .language-icon {
    width: 60px;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 48px;
    border-radius: 12px;
    background: var(--os-hover);
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    border: 1px solid var(--os-border-color);
  }

  span {
    font-size: 14px;
    font-weight: 600;
  }
}

.wallpaper-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 24px;
  margin-bottom: 40px;

  @media (max-width: 480px) {
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 16px;
  }
}

.wallpaper-card {
  position: relative;
  background: var(--os-hover);
  border: 2px solid transparent;
  border-radius: 16px;
  padding: 4px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  overflow: hidden;

  .active-indicator {
    position: absolute;
    top: 12px;
    right: 12px;
    color: var(--os-text);
    background: var(--os-primary-color, #3b82f6);
    border-radius: 50%;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    opacity: 0;
    transform: scale(0.8) translateY(-10px);
    transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  }

  &:hover {
    transform: translateY(-4px) scale(1.02);
    background: var(--os-hover);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4);
  }

  &.active {
    border-color: var(--os-primary-color, var(--os-text));
    box-shadow: 0 0 20px
      color-mix(in srgb, var(--os-primary-color, var(--os-text)) 30%, transparent);

    .active-indicator {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }

  .wallpaper-preview {
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 10px;
    background-size: cover;
    background-position: center;
    transition: filter 0.3s ease;
  }

  &:not(.active):hover .wallpaper-preview {
    filter: brightness(1.1);
  }
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 48px;
  margin-bottom: 24px;
  font-size: 20px;
  font-weight: 600;
  color: var(--os-text);
  border-bottom: 1px solid var(--os-border-color);
  padding-bottom: 12px;

  svg {
    font-size: 24px;
    color: var(--os-primary-color, var(--os-text));
  }
}

.glass-panel {
  background: rgba(20, 20, 25, 0.4);
  border: 1px solid var(--os-border-color);
  border-radius: 20px;
  padding: 24px;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}

.custom-wallpaper-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 500px;
  width: 100%;

  .input-group {
    display: flex;
    flex-direction: column;
    gap: 12px;

    label {
      font-size: 14px;
      color: var(--os-text);
      opacity: 0.8;
      font-weight: 500;
    }

    .input-row {
      display: flex;
      gap: 12px;

      input[type='text'] {
        flex: 1;
        background: rgba(0, 0, 0, 0.3);
        border: 1px solid var(--os-border-color);
        color: var(--os-text);
        padding: 12px 16px;
        border-radius: 12px;
        font-size: 14px;
        outline: none;
        transition: all 0.2s;

        &:focus {
          border-color: var(--os-primary-color, var(--os-border-color));
          box-shadow: 0 0 0 3px
            color-mix(in srgb, var(--os-primary-color, var(--os-text)) 15%, transparent);
        }
      }

      .apply-btn {
        background: var(--os-primary-color, #3b82f6);
        color: var(--os-primary-text, #ffffff);
        border: none;
        border-radius: 12px;
        width: 46px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s;

        &:hover:not(:disabled) {
          filter: brightness(1.1);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px
            color-mix(in srgb, var(--os-primary-color, #3b82f6) 40%, transparent);
        }

        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          background: var(--os-hover);
        }
      }
    }

    .file-input {
      font-size: 14px;
      color: var(--os-text);
      opacity: 0.8;
      width: 100%;

      &::file-selector-button {
        background: var(--os-hover);
        border: 1px solid var(--os-border-color);
        color: var(--os-text);
        padding: 10px 20px;
        border-radius: 10px;
        cursor: pointer;
        margin-right: 16px;
        font-weight: 500;
        transition: all 0.2s;

        &:hover {
          background: var(--os-hover);
          border-color: color-mix(in srgb, var(--os-text) 20%, transparent);
        }
      }
    }
  }

  .divider {
    display: flex;
    align-items: center;
    text-align: center;
    color: var(--os-text);
    opacity: 0.4;
    font-size: 12px;
    font-weight: 600;
    margin: 8px 0;

    &::before,
    &::after {
      content: '';
      flex: 1;
      border-bottom: 1px solid var(--os-border-color);
    }

    &::before {
      margin-right: 16px;
    }
    &::after {
      margin-left: 16px;
    }
  }

  .custom-preview-box {
    margin-top: 16px;
    border: 2px solid var(--os-primary-color, var(--os-text));
    border-radius: 16px;
    padding: 6px;
    background: rgba(0, 0, 0, 0.2);
    animation: fadeSlideUp 0.4s ease-out forwards;

    .wallpaper-preview {
      width: 100%;
      aspect-ratio: 16 / 9;
      border-radius: 10px;
      background-size: cover;
      background-position: center;
    }
  }
}

@keyframes fadeSlideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.accent-customizer {
  .color-picker-row {
    display: flex;
    align-items: center;
    gap: 20px;

    .color-input {
      width: 60px;
      height: 60px;
      padding: 0;
      border: none;
      border-radius: 12px;
      background: transparent;
      cursor: pointer;

      &::-webkit-color-swatch-wrapper {
        padding: 0;
      }
      &::-webkit-color-swatch {
        border: 2px solid rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
      }
    }

    .accent-info {
      flex: 1;
      p {
        font-size: 14px;
        opacity: 0.7;
        margin-bottom: 8px;
      }
      .reset-link {
        background: none;
        border: none;
        color: var(--os-primary-color);
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        padding: 0;
        text-decoration: underline;
        &:hover {
          opacity: 0.8;
        }
      }
    }
  }

  .preview-line {
    height: 4px;
    width: 100%;
    border-radius: 2px;
    margin-top: 20px;
    opacity: 0.5;
  }
}

.system-grid {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.info-card {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;

  .info-item {
    display: flex;
    flex-direction: column;
    gap: 4px;

    .label {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 1px;
      opacity: 0.5;
      font-weight: 700;
    }
    .val {
      font-size: 16px;
      font-weight: 600;
    }
  }
}

.settings-card {
  .card-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;
    h3 {
      margin: 0;
      font-size: 18px;
    }
    svg {
      font-size: 24px;
      color: var(--os-primary-color);
    }
  }

  .setting-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;

    .label-group {
      flex: 1;
      padding-right: 16px;
      span {
        font-weight: 600;
        font-size: 15px;
      }
      p {
        font-size: 13px;
        opacity: 0.6;
        margin: 4px 0 0;
      }
    }
  }
}

.switch {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 26px;
  flex-shrink: 0;

  input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .slider {
    position: absolute;
    cursor: pointer;
    inset: 0;
    background-color: rgba(255, 255, 255, 0.08);
    transition: 0.4s;
    border-radius: 34px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.2);

    &::before {
      position: absolute;
      content: '';
      height: 18px;
      width: 18px;
      left: 3px;
      bottom: 3px;
      background-color: #ffffff;
      transition: 0.4s;
      border-radius: 50%;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
      z-index: 2;
    }
  }

  input:checked + .slider {
    background-color: var(--os-primary-color);
    border-color: rgba(255, 255, 255, 0.2);
  }

  input:checked + .slider::before {
    transform: translateX(24px);
    background-color: var(--os-primary-text, #ffffff);
    box-shadow: -2px 2px 5px rgba(0, 0, 0, 0.2);
  }
}
.pos-picker {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  width: 100%;
  margin-top: 10px;
}

.pos-btn {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 8px;
  color: white;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  &.active {
    background: var(--os-primary-color, #0078d4);
    border-color: var(--os-primary-color, #0078d4);
    color: #000;
    font-weight: 700;
  }
}

.setting-row.vertical {
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

@media (max-width: 768px) {
  .desktop-only-setting {
    display: none !important;
  }
}
</style>
