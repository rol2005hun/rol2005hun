<script setup lang="ts">
import {
  defineAsyncComponent,
  shallowRef,
  ref,
  computed,
  watch,
  onMounted,
  onUnmounted,
  nextTick,
  type Component
} from 'vue';
import { useI18n } from 'vue-i18n';

interface Project {
  id: string;
  titleKey: string;
  descKey: string;
  component: Component;
  icon: string;
  logo?: string;
  color: string;
}

const { t } = useI18n();

const SanoviseProject = defineAsyncComponent(() => import('./content/SanoviseProject.vue'));
const WolimbyProject = defineAsyncComponent(() => import('./content/WolimbyProject.vue'));
const KnightSwapProject = defineAsyncComponent(() => import('./content/KnightSwapProject.vue'));
const NexusProject = defineAsyncComponent(() => import('./content/NexusProject.vue'));
const DeikProject = defineAsyncComponent(() => import('./content/DeikProject.vue'));
const RanzaKordProject = defineAsyncComponent(() => import('./content/RanzaKordProject.vue'));
const RanzaKubeProject = defineAsyncComponent(() => import('./content/RanzaKubeProject.vue'));
const RanzaKonnectProject = defineAsyncComponent(() => import('./content/RanzaKonnectProject.vue'));

const failedLogos = ref<Record<string, boolean>>({});
const searchQuery = ref('');

const projects: Project[] = [
  {
    id: 'ranzaKord',
    titleKey: 'os.apps.projects.ranzaKord.title',
    descKey: 'os.apps.projects.ranzaKord.description',
    component: RanzaKordProject,
    icon: 'ph:music-notes-duotone',
    logo: '/ranzaKord.webp',
    color: '#ec4899'
  },
  {
    id: 'ranzaKube',
    titleKey: 'os.apps.projects.ranzaKube.title',
    descKey: 'os.apps.projects.ranzaKube.description',
    component: RanzaKubeProject,
    icon: 'ph:game-controller-duotone',
    color: '#06b6d4'
  },
  {
    id: 'ranzaKonnect',
    titleKey: 'os.apps.projects.ranzaKonnect.title',
    descKey: 'os.apps.projects.ranzaKonnect.description',
    component: RanzaKonnectProject,
    icon: 'ph:shield-check-duotone',
    logo: '/ranzaKonnect.webp',
    color: '#22c55e'
  },
  {
    id: 'nexus',
    titleKey: 'os.apps.projects.nexus.title',
    descKey: 'os.apps.projects.nexus.description',
    component: NexusProject,
    icon: 'ph:planet-duotone',
    color: '#8b5cf6'
  },
  {
    id: 'deik',
    titleKey: 'os.apps.projects.deik.title',
    descKey: 'os.apps.projects.deik.description',
    component: DeikProject,
    icon: 'ph:graduation-cap-duotone',
    color: '#3b82f6'
  },
  {
    id: 'sanovise',
    titleKey: 'os.apps.projects.sanovise.title',
    descKey: 'os.apps.projects.sanovise.description',
    component: SanoviseProject,
    icon: 'ph:heartbeat-duotone',
    color: '#10b981'
  },
  {
    id: 'wolimby',
    titleKey: 'os.apps.projects.wolimby.title',
    descKey: 'os.apps.projects.wolimby.description',
    component: WolimbyProject,
    icon: 'ph:cloud-fog-duotone',
    color: '#f59e0b'
  },
  {
    id: 'knightswap',
    titleKey: 'os.apps.projects.knightswap.title',
    descKey: 'os.apps.projects.knightswap.description',
    component: KnightSwapProject,
    icon: 'ph:sword-duotone',
    color: '#ef4444'
  }
];

const filteredProjects = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return projects;
  return projects.filter(
    (p) => t(p.titleKey).toLowerCase().includes(q) || t(p.descKey).toLowerCase().includes(q)
  );
});

const activeProject = shallowRef<Project>(projects[0] as Project);
const scrollContainer = ref<HTMLElement | null>(null);

let isDown = false;
let startX = 0;
let scrollLeft = 0;
let isDragging = false;

const onMouseDown = (e: MouseEvent) => {
  if (!scrollContainer.value) return;
  isDown = true;
  isDragging = false;
  scrollContainer.value.style.scrollSnapType = 'none';
  scrollContainer.value.style.cursor = 'grabbing';
  startX = e.pageX - scrollContainer.value.offsetLeft;
  scrollLeft = scrollContainer.value.scrollLeft;
};

const onMouseLeave = () => {
  isDown = false;
  if (scrollContainer.value) {
    scrollContainer.value.style.scrollSnapType = '';
    scrollContainer.value.style.cursor = 'grab';
  }
};

const onMouseUp = () => {
  isDown = false;
  if (scrollContainer.value) {
    scrollContainer.value.style.scrollSnapType = '';
    scrollContainer.value.style.cursor = 'grab';
  }
  setTimeout(() => {
    isDragging = false;
  }, 50);
};

const onMouseMove = (e: MouseEvent) => {
  if (!isDown || !scrollContainer.value) return;
  e.preventDefault();
  const x = e.pageX - scrollContainer.value.offsetLeft;
  const walk = (x - startX) * 1.5;
  if (Math.abs(walk) > 5) {
    isDragging = true;
  }
  scrollContainer.value.scrollLeft = scrollLeft - walk;
};

const selectProject = (project: Project) => {
  if (isDragging) return;
  activeProject.value = project;
};

const canScrollLeft = ref(false);
const canScrollRight = ref(false);

const updateScrollButtons = () => {
  const el = scrollContainer.value;
  if (!el) return;
  canScrollLeft.value = el.scrollLeft > 4;
  canScrollRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
};

const scrollProjects = (direction: -1 | 1) => {
  const el = scrollContainer.value;
  if (!el) return;
  el.scrollBy({ left: direction * 250, behavior: 'smooth' });
};

watch(filteredProjects, () => {
  nextTick(updateScrollButtons);
});

onMounted(() => {
  nextTick(updateScrollButtons);
  window.addEventListener('resize', updateScrollButtons);
});

onUnmounted(() => {
  window.removeEventListener('resize', updateScrollButtons);
});
</script>

<template>
  <div class="projects-app">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-top">
        <div class="sidebar-title-row">
          <div class="title-with-count">
            <h2 class="title">{{ $t('os.apps.projects.name') }}</h2>
            <span class="count-pill">{{ projects.length }}</span>
          </div>
          <a
            href="https://github.com/rol2005hun"
            target="_blank"
            class="github-pill"
            title="GitHub">
            <Icon name="ph:github-logo-fill" />
            <span>GitHub</span>
          </a>
        </div>

        <div class="search-box">
          <Icon name="ph:magnifying-glass-bold" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            class="search-input"
            :placeholder="$t('os.apps.projects.searchPlaceholder')" />
          <button v-if="searchQuery" class="clear-btn" @click="searchQuery = ''">
            <Icon name="ph:x-bold" />
          </button>
        </div>
      </div>

      <div class="projects-list-wrapper">
        <button
          v-show="canScrollLeft"
          type="button"
          class="scroll-nav-btn left"
          aria-label="Scroll left"
          @click="scrollProjects(-1)">
          <Icon name="ph:caret-left-bold" />
        </button>

        <div
          ref="scrollContainer"
          class="projects-list"
          @scroll="updateScrollButtons"
          @mousedown="onMouseDown"
          @mouseleave="onMouseLeave"
          @mouseup="onMouseUp"
          @mousemove="onMouseMove">
        <button
          v-for="project in filteredProjects"
          :key="project.id"
          class="project-item"
          :class="{ active: activeProject?.id === project.id }"
          :style="
            activeProject?.id === project.id
              ? {
                  backgroundColor: `color-mix(in srgb, ${project.color} 14%, transparent)`,
                  borderColor: `color-mix(in srgb, ${project.color} 35%, transparent)`
                }
              : undefined
          "
          @click="selectProject(project)">
          <span
            v-if="activeProject?.id === project.id"
            class="active-bar"
            :style="{ backgroundColor: project.color }" />
          <div
            class="item-icon-wrapper"
            :style="{
              backgroundColor: `color-mix(in srgb, ${project.color} 16%, transparent)`,
              borderColor: `color-mix(in srgb, ${project.color} 25%, transparent)`
            }">
            <img
              v-if="project.logo && !failedLogos[project.id]"
              :src="project.logo"
              :alt="$t(project.titleKey)"
              class="item-logo"
              @error="failedLogos[project.id] = true" />
            <Icon v-else :name="project.icon" class="item-icon" :style="{ color: project.color }" />
          </div>
          <div class="item-details">
            <h3 class="item-title">{{ $t(project.titleKey) }}</h3>
            <p class="item-desc">{{ $t(project.descKey) }}</p>
          </div>
          <Icon name="ph:caret-right-bold" class="item-arrow" />
        </button>
        </div>

        <button
          v-show="canScrollRight"
          type="button"
          class="scroll-nav-btn right"
          aria-label="Scroll right"
          @click="scrollProjects(1)">
          <Icon name="ph:caret-right-bold" />
        </button>
      </div>
    </aside>

    <!-- Main Content Area -->
    <main class="main-content">
      <div
        v-if="activeProject"
        class="ambient-glow"
        :style="{
          background: `radial-gradient(circle at 20% 0%, color-mix(in srgb, ${activeProject.color} 18%, transparent), transparent 60%)`
        }" />

      <transition name="fade-slide" mode="out-in">
        <div v-if="activeProject" :key="activeProject.id" class="project-detail-wrapper">
          <!-- Unified Hero Header -->
          <header
            class="hero-header"
            :style="{
              borderColor: `color-mix(in srgb, ${activeProject.color} 25%, rgba(255, 255, 255, 0.08))`
            }">
            <div
              class="hero-icon-box"
              :style="{
                backgroundColor: `color-mix(in srgb, ${activeProject.color} 16%, transparent)`,
                borderColor: `color-mix(in srgb, ${activeProject.color} 32%, transparent)`,
                boxShadow: `0 8px 28px color-mix(in srgb, ${activeProject.color} 20%, transparent)`
              }">
              <img
                v-if="activeProject.logo && !failedLogos[activeProject.id]"
                :src="activeProject.logo"
                :alt="$t(activeProject.titleKey)"
                class="hero-logo"
                @error="failedLogos[activeProject.id] = true" />
              <Icon
                v-else
                :name="activeProject.icon"
                class="hero-icon"
                :style="{ color: activeProject.color }" />
            </div>

            <div class="hero-meta">
              <div class="hero-title-row">
                <h1 class="content-title">{{ $t(activeProject.titleKey) }}</h1>
                <span
                  class="status-badge"
                  :style="{
                    color: activeProject.color,
                    backgroundColor: `color-mix(in srgb, ${activeProject.color} 14%, transparent)`,
                    borderColor: `color-mix(in srgb, ${activeProject.color} 28%, transparent)`
                  }">
                  {{ $t('os.apps.projects.projectView') }}
                </span>
              </div>
              <p class="hero-subtitle">{{ $t(activeProject.descKey) }}</p>
            </div>
          </header>

          <!-- Project Details Body -->
          <div class="detail-body">
            <component :is="activeProject.component" />
          </div>
        </div>
      </transition>
    </main>
  </div>
</template>

<style scoped lang="scss">
.projects-app {
  display: flex;
  height: 100%;
  width: 100%;
  background: var(--os-window-bg);
  color: var(--os-text, #fff);
  overflow: hidden;
  border-radius: inherit;

  @media (max-width: 768px) {
    flex-direction: column;
  }
}

/* ---- Sidebar ---- */
.sidebar {
  width: 300px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: rgba(0, 0, 0, 0.22);
  border-right: 1px solid rgba(255, 255, 255, 0.07);
  backdrop-filter: blur(12px);

  @media (max-width: 768px) {
    width: 100vw;
    max-width: 100vw;
    border-right: none;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    overflow: hidden;
  }
}

.sidebar-top {
  padding: 18px 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.sidebar-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.title-with-count {
  display: flex;
  align-items: center;
  gap: 8px;

  .title {
    font-size: 20px;
    font-weight: 700;
    margin: 0;
    letter-spacing: -0.02em;
  }

  .count-pill {
    font-size: 11px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    color: color-mix(in srgb, var(--os-text) 75%, transparent);
  }
}

.github-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: var(--os-text);
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.09);
  text-decoration: none;
  transition: all 0.16s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.13);
    transform: translateY(-1px);
  }
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;

  .search-icon {
    position: absolute;
    left: 11px;
    font-size: 14px;
    color: color-mix(in srgb, var(--os-text) 45%, transparent);
    pointer-events: none;
  }

  .search-input {
    width: 100%;
    padding: 8px 30px 8px 32px;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    background: rgba(255, 255, 255, 0.05);
    color: var(--os-text);
    font-size: 13px;
    outline: none;
    transition: all 0.16s ease;

    &::placeholder {
      color: color-mix(in srgb, var(--os-text) 40%, transparent);
    }

    &:focus {
      background: rgba(255, 255, 255, 0.08);
      border-color: var(--os-primary-color, rgba(255, 255, 255, 0.25));
    }
  }

  .clear-btn {
    position: absolute;
    right: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 3px;
    border-radius: 6px;
    border: none;
    background: transparent;
    color: color-mix(in srgb, var(--os-text) 55%, transparent);
    cursor: pointer;

    &:hover {
      background: rgba(255, 255, 255, 0.1);
      color: var(--os-text);
    }
  }
}

.projects-list-wrapper {
  flex: 1;
  min-height: 0;
  display: flex;
  position: relative;

  @media (max-width: 768px) {
    width: 100%;
    align-items: center;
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

.projects-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;

  @media (max-width: 768px) {
    flex-direction: row;
    overflow-x: auto;
    overflow-y: hidden;
    padding: 12px 16px;
    gap: 10px;
    width: 100vw;
    box-sizing: border-box;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
    cursor: grab;

    &::-webkit-scrollbar {
      display: none;
    }
    scrollbar-width: none;
  }
}

.project-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.18s ease;
  border: 1px solid transparent;
  background: transparent;
  color: var(--os-text);
  text-align: left;
  width: 100%;

  @media (max-width: 768px) {
    flex-shrink: 0;
    width: 240px;
    max-width: 80vw;
    scroll-snap-align: center;
  }

  &:hover:not(.active) {
    background: rgba(255, 255, 255, 0.05);

    .item-arrow {
      opacity: 0.5;
      transform: translateX(2px);
    }
  }

  &.active {
    .item-arrow {
      opacity: 0.9;
    }
  }

  .active-bar {
    position: absolute;
    left: 0;
    top: 22%;
    height: 56%;
    width: 3px;
    border-radius: 0 4px 4px 0;
  }

  .item-icon-wrapper {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    border: 1px solid transparent;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-shrink: 0;
    overflow: hidden;

    .item-icon {
      font-size: 21px;
    }

    .item-logo {
      width: 24px;
      height: 24px;
      object-fit: contain;
      border-radius: 6px;
    }
  }

  .item-details {
    flex: 1;
    overflow: hidden;

    .item-title {
      font-size: 14px;
      font-weight: 600;
      margin: 0 0 2px 0;
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }

    .item-desc {
      font-size: 11.5px;
      margin: 0;
      color: color-mix(in srgb, var(--os-text) 55%, transparent);
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }
  }

  .item-arrow {
    font-size: 12px;
    opacity: 0;
    transition: all 0.18s ease;
    flex-shrink: 0;
  }
}

/* ---- Main Content ---- */
.main-content {
  flex: 1;
  overflow-y: auto;
  position: relative;
  background: var(--os-window-bg);
}

.ambient-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  transition: background 0.4s ease;
  z-index: 0;
}

.project-detail-wrapper {
  position: relative;
  z-index: 1;
  padding: 28px 32px 36px;
  max-width: 860px;
  margin: 0 auto;

  @media (max-width: 768px) {
    padding: 20px 16px 80px;
  }
}

.hero-header {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16px;
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.hero-icon-box {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  border: 1px solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  padding: 10px;
  overflow: hidden;

  @media (max-width: 560px) {
    width: 52px;
    height: 52px;
    padding: 8px;
    border-radius: 14px;
  }

  .hero-logo {
    width: 100%;
    height: 100%;
    object-fit: contain;
    border-radius: 10px;
  }

  .hero-icon {
    font-size: 34px;
  }
}

.hero-meta {
  flex: 1;
  min-width: 0;
}

.hero-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 6px;

  .content-title {
    font-size: 28px;
    font-weight: 700;
    margin: 0;
    letter-spacing: -0.02em;

    @media (max-width: 768px) {
      font-size: 22px;
    }
  }

  .status-badge {
    font-size: 11.5px;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 999px;
    border: 1px solid transparent;
  }
}

.hero-subtitle {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: color-mix(in srgb, var(--os-text) 72%, transparent);
}

/* ---- Unified Child Styling ---- */
.detail-body {
  line-height: 1.6;

  :deep(.project-header) {
    display: none;
  }

  :deep(.content-body) {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  :deep(.info-card) {
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid rgba(255, 255, 255, 0.075);
    border-radius: 14px;
    padding: 16px 18px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
    transition: transform 0.18s ease, background 0.18s ease, border-color 0.18s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.055);
      border-color: rgba(255, 255, 255, 0.14);
      transform: translateY(-1px);
    }

    p {
      font-size: 14px;
      line-height: 1.6;
      color: color-mix(in srgb, var(--os-text) 90%, transparent);
    }
  }

  :deep(.links-grid) {
    margin-top: 8px;
    gap: 10px;

    .action-btn {
      border-radius: 10px;
      padding: 10px 16px;
      font-size: 13.5px;
      font-weight: 600;
    }
  }
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.24s cubic-bezier(0.25, 0.8, 0.25, 1);
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
