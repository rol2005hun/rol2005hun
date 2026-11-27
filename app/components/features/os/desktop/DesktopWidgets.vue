<template>
  <div class="desktop-widgets visible">
    <div
      v-if="themeStore.activeWidgets.clock"
      class="widget clock-widget"
      :style="getWidgetStyle('clock')"
      @mousedown="startDrag($event, 'clock')">
      <div class="time">{{ currentTime }}</div>
      <div class="date">{{ currentDate }}</div>
    </div>

    <div
      v-if="themeStore.activeWidgets.stats"
      class="widget stats-widget glass-card"
      :style="getWidgetStyle('stats')"
      @mousedown="startDrag($event, 'stats')">
      <div class="stat-item">
        <div class="label">
          <Icon name="ph:cpu-fill" />
          <span>CPU</span>
        </div>
        <div class="bar-container">
          <div class="bar" :style="{ width: cpuLoad + '%' }"></div>
        </div>
        <div class="value">{{ cpuLoad }}%</div>
      </div>
      <div class="stat-item">
        <div class="label">
          <Icon name="ph:memory-fill" />
          <span>RAM</span>
        </div>
        <div class="bar-container">
          <div class="bar" :style="{ width: ramUsage + '%' }"></div>
        </div>
        <div class="value">{{ ramUsage }}%</div>
      </div>
    </div>

    <div
      v-if="themeStore.activeWidgets.welcome"
      class="widget welcome-widget glass-card"
      :style="getWidgetStyle('welcome')"
      @mousedown="startDrag($event, 'welcome')">
      <Icon name="ph:sparkle-fill" class="sparkle" />
      <div class="text">
        <h3>{{ greeting }}</h3>
        <p>{{ $t('os.widgets.welcomeMsg') }}</p>
      </div>
    </div>

    <!-- Music Player Widget -->
    <div
      v-if="themeStore.activeWidgets.music"
      class="widget music-widget glass-card"
      :style="getWidgetStyle('music')"
      @mousedown="startDrag($event, 'music')">
      <div v-if="musicStore.currentTrack" class="music-info">
        <img
          v-if="musicStore.currentTrack.cover"
          :src="musicStore.currentTrack.cover"
          class="track-cover"
          :alt="musicStore.currentTrack.title" />
        <div v-else class="track-cover-placeholder">
          <Icon name="ph:music-note-fill" size="24px" />
        </div>
        <div class="track-meta">
          <div class="track-title">{{ musicStore.currentTrack.title }}</div>
          <div class="track-artist">{{ musicStore.currentTrack.artist }}</div>
        </div>
      </div>
      <div v-else class="music-idle">
        <Icon name="ph:music-notes-fill" class="idle-icon" />
        <span>{{ $t('os.widgets.musicIdle') }}</span>
      </div>

      <div v-if="musicStore.currentTrack" class="music-progress-bar" @click="seekMusic">
        <div class="music-progress-fill" :style="{ width: musicStore.progressPercent + '%' }" />
      </div>

      <div class="music-controls">
        <button class="ctrl" @click.stop="musicStore.prevTrack()">
          <Icon name="ph:skip-back-fill" size="16px" />
        </button>
        <button class="ctrl play-btn" @click.stop="musicStore.togglePlay()">
          <Icon :name="musicStore.isPlaying ? 'ph:pause-fill' : 'ph:play-fill'" size="20px" />
        </button>
        <button class="ctrl" @click.stop="musicStore.nextTrack()">
          <Icon name="ph:skip-forward-fill" size="16px" />
        </button>
      </div>
    </div>

    <!-- Quick Todo Widget -->
    <div
      v-if="themeStore.activeWidgets.todo"
      class="widget todo-widget glass-card"
      :style="getWidgetStyle('todo')"
      @mousedown="startDrag($event, 'todo')">
      <div class="todo-header">
        <Icon name="ph:check-square-fill" class="todo-icon" />
        <span>{{ $t('os.widgets.todo') }}</span>
        <span class="todo-count">{{ todoItems.filter(t => t.done).length }}/{{ todoItems.length }}</span>
      </div>

      <div class="todo-list">
        <div
          v-for="item in todoItems"
          :key="item.id"
          class="todo-item"
          :class="{ done: item.done }">
          <button class="todo-check" @click.stop="toggleTodo(item.id)">
            <Icon :name="item.done ? 'ph:check-circle-fill' : 'ph:circle'" size="16px" />
          </button>
          <span class="todo-text">{{ item.text }}</span>
          <button class="todo-delete" @click.stop="deleteTodo(item.id)">
            <Icon name="ph:x" size="12px" />
          </button>
        </div>
        <div v-if="todoItems.length === 0" class="todo-empty">
          {{ $t('os.widgets.todoEmpty') }}
        </div>
      </div>

      <form class="todo-input-row" @submit.prevent="addTodo">
        <input
          v-model="newTodoText"
          class="todo-input"
          :placeholder="$t('os.widgets.todoPlaceholder')"
          @mousedown.stop />
        <button type="submit" class="todo-add-btn">
          <Icon name="ph:plus-bold" size="14px" />
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, type CSSProperties } from 'vue';
import { useThemeStore } from '@/stores/features/os/useThemeStore';
import { useMusicStore } from '@/stores/features/os/useMusicStore';
import { useI18n } from 'vue-i18n';

const themeStore = useThemeStore();
const musicStore = useMusicStore();
const { t, locale } = useI18n();

const currentTime = ref('');
const currentDate = ref('');
const cpuLoad = ref(0);
const ramUsage = ref(0);

const updateTime = () => {
  const now = new Date();
  currentTime.value = now.toLocaleTimeString(locale.value, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  currentDate.value = now.toLocaleDateString(locale.value, {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });
};

const updateStats = () => {
  cpuLoad.value = Math.floor(Math.random() * 15) + 5;
  ramUsage.value = 42 + Math.floor(Math.random() * 5);
};

const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return t('os.widgets.goodMorning');
  if (hour < 18) return t('os.widgets.goodAfternoon');
  return t('os.widgets.goodEvening');
});

// --- Todo ---
interface TodoItem {
  id: number;
  text: string;
  done: boolean;
}

const TODO_STORAGE_KEY = 'os-widget-todos';
const todoItems = ref<TodoItem[]>([]);
const newTodoText = ref('');

const loadTodos = () => {
  if (!import.meta.client) return;
  try {
    const saved = localStorage.getItem(TODO_STORAGE_KEY);
    todoItems.value = saved ? JSON.parse(saved) : [];
  } catch {
    todoItems.value = [];
  }
};

const saveTodos = () => {
  if (!import.meta.client) return;
  localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todoItems.value));
};

const addTodo = () => {
  const text = newTodoText.value.trim();
  if (!text) return;
  todoItems.value.push({ id: Date.now(), text, done: false });
  newTodoText.value = '';
  saveTodos();
};

const toggleTodo = (id: number) => {
  const item = todoItems.value.find((t) => t.id === id);
  if (item) {
    item.done = !item.done;
    saveTodos();
  }
};

const deleteTodo = (id: number) => {
  todoItems.value = todoItems.value.filter((t) => t.id !== id);
  saveTodos();
};

// --- Music seek ---
const seekMusic = (e: MouseEvent) => {
  const bar = e.currentTarget as HTMLElement;
  const rect = bar.getBoundingClientRect();
  const pct = (e.clientX - rect.left) / rect.width;
  musicStore.seek(pct);
};

// --- Drag ---
const isDragging = ref(false);
const activeWidget = ref<string | null>(null);
const offset = { x: 0, y: 0 };

const startDrag = (e: MouseEvent, id: string) => {
  const pos = themeStore.widgetPositions[id];
  if (!pos) return;

  isDragging.value = true;
  activeWidget.value = id;

  const screenX = pos.x < 0 ? window.innerWidth + pos.x : pos.x;
  const screenY = pos.y;

  offset.x = e.clientX - screenX;
  offset.y = e.clientY - screenY;

  document.addEventListener('mousemove', onDrag);
  document.addEventListener('mouseup', stopDrag);
};

const onDrag = (e: MouseEvent) => {
  if (!isDragging.value || !activeWidget.value) return;

  const currentPos = themeStore.widgetPositions[activeWidget.value];
  if (!currentPos) return;

  const x = e.clientX - offset.x;
  const y = e.clientY - offset.y;

  const isRightAligned = currentPos.x < 0;
  const storedX = isRightAligned ? x - window.innerWidth : x;

  themeStore.updateWidgetPosition(activeWidget.value, storedX, y);
};

const stopDrag = () => {
  isDragging.value = false;
  activeWidget.value = null;
  document.removeEventListener('mousemove', onDrag);
  document.removeEventListener('mouseup', stopDrag);
};

const getWidgetStyle = (id: string): CSSProperties => {
  const pos = themeStore.widgetPositions[id];
  if (!pos) return {};

  const style: CSSProperties = {
    top: `${pos.y}px`,
    cursor: isDragging.value ? 'grabbing' : 'grab'
  };

  if (pos.x < 0) {
    style.right = `${Math.abs(pos.x)}px`;
  } else {
    style.left = `${pos.x}px`;
  }

  if (activeWidget.value === id) {
    style.zIndex = 100;
    style.transition = 'none';
    style.boxShadow = '0 20px 40px rgba(0,0,0,0.4)';
  }

  return style;
};

let timeInterval: ReturnType<typeof setInterval>;
let statsInterval: ReturnType<typeof setInterval>;

onMounted(() => {
  updateTime();
  updateStats();
  loadTodos();
  timeInterval = setInterval(updateTime, 1000);
  statsInterval = setInterval(updateStats, 5000);
});

onUnmounted(() => {
  clearInterval(timeInterval);
  clearInterval(statsInterval);
});
</script>

<style scoped lang="scss">
.desktop-widgets {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 1s cubic-bezier(0.2, 0.8, 0.2, 1);
  z-index: 5;

  &.visible {
    opacity: 1;
    .widget {
      pointer-events: auto;
    }
  }
}

.widget {
  position: absolute;
  transition:
    transform 0.3s ease,
    opacity 0.3s ease,
    box-shadow 0.3s ease;
  user-select: none;
}

.clock-widget {
  color: white;
  text-shadow: 0 0 40px rgba(0, 0, 0, 0.5);
  width: fit-content;
  padding: 20px 28px;
  border-radius: 24px;

  .time {
    font-size: 120px;
    font-weight: 800;
    line-height: 1;
    letter-spacing: -4px;
    font-variant-numeric: tabular-nums;
  }

  .date {
    font-size: 24px;
    font-weight: 500;
    opacity: 0.9;
    margin-top: 10px;
    text-transform: capitalize;
  }

  @media (max-width: 1024px) {
    .time {
      font-size: 80px;
    }
  }
}

.glass-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  width: 320px;

  &:hover {
    background: rgba(255, 255, 255, 0.08);
  }
}

.stats-widget {
  display: flex;
  flex-direction: column;
  gap: 20px;

  .stat-item {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 600;
      opacity: 0.8;
      color: white;
    }

    .bar-container {
      height: 6px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 3px;
      overflow: hidden;

      .bar {
        height: 100%;
        background: var(--os-primary-color, #fff);
        border-radius: 3px;
        transition: width 1s ease;
      }
    }

    .value {
      font-size: 12px;
      text-align: right;
      font-weight: 700;
      opacity: 0.6;
      color: white;
    }
  }
}

.welcome-widget {
  display: flex;
  align-items: center;
  gap: 20px;
  color: white;

  .sparkle {
    font-size: 32px;
    color: var(--os-primary-color, #fff);
    filter: drop-shadow(0 0 10px var(--os-primary-color));
  }

  h3 {
    font-size: 18px;
    font-weight: 700;
    margin: 0;
  }

  p {
    font-size: 13px;
    margin: 4px 0 0;
    opacity: 0.7;
  }
}

/* ---- Music Widget ---- */
.music-widget {
  display: flex;
  flex-direction: column;
  gap: 16px;
  color: white;
  padding: 20px;

  .music-info {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .track-cover {
    width: 52px;
    height: 52px;
    border-radius: 10px;
    object-fit: cover;
    flex-shrink: 0;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  }

  .track-cover-placeholder {
    width: 52px;
    height: 52px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: rgba(255, 255, 255, 0.5);
  }

  .track-meta {
    min-width: 0;
  }

  .track-title {
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .track-artist {
    font-size: 12px;
    opacity: 0.6;
    margin-top: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .music-idle {
    display: flex;
    align-items: center;
    gap: 10px;
    opacity: 0.5;
    font-size: 13px;

    .idle-icon {
      font-size: 24px;
    }
  }

  .music-progress-bar {
    height: 4px;
    background: rgba(255, 255, 255, 0.12);
    border-radius: 999px;
    overflow: hidden;
    cursor: pointer;
    transition: height 0.2s;

    &:hover {
      height: 6px;
    }
  }

  .music-progress-fill {
    height: 100%;
    background: var(--os-primary-color, #fff);
    border-radius: 999px;
    transition: width 0.5s linear;
  }

  .music-controls {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }

  .ctrl {
    background: rgba(255, 255, 255, 0.07);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: white;
    border-radius: 50%;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      background: rgba(255, 255, 255, 0.14);
      transform: scale(1.08);
    }

    &:active {
      transform: scale(0.94);
    }
  }

  .play-btn {
    width: 44px;
    height: 44px;
    background: var(--os-primary-color, rgba(255, 255, 255, 0.15));
    border-color: transparent;
    color: var(--os-primary-text, #000);

    &:hover {
      filter: brightness(1.15);
      background: var(--os-primary-color, rgba(255, 255, 255, 0.2));
    }
  }
}

/* ---- Todo Widget ---- */
.todo-widget {
  display: flex;
  flex-direction: column;
  gap: 14px;
  color: white;
  padding: 20px;
  max-height: 360px;

  .todo-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 600;

    .todo-icon {
      font-size: 18px;
      color: var(--os-primary-color, #fff);
    }

    .todo-count {
      margin-left: auto;
      font-size: 12px;
      opacity: 0.5;
      font-weight: 400;
    }
  }

  .todo-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    overflow-y: auto;
    max-height: 200px;
    scrollbar-width: thin;
  }

  .todo-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.07);
    transition: all 0.2s;

    &.done {
      opacity: 0.45;
      .todo-text {
        text-decoration: line-through;
      }
    }

    &:hover {
      background: rgba(255, 255, 255, 0.07);
      .todo-delete {
        opacity: 1;
      }
    }
  }

  .todo-check {
    background: none;
    border: none;
    color: var(--os-primary-color, #fff);
    cursor: pointer;
    padding: 0;
    display: flex;
    align-items: center;
    flex-shrink: 0;
    transition: transform 0.15s;

    &:hover {
      transform: scale(1.15);
    }
  }

  .todo-text {
    flex: 1;
    font-size: 13px;
    line-height: 1.3;
    min-width: 0;
    word-break: break-word;
  }

  .todo-delete {
    background: none;
    border: none;
    color: rgba(255, 255, 255, 0.4);
    cursor: pointer;
    padding: 2px;
    display: flex;
    align-items: center;
    opacity: 0;
    transition: all 0.15s;
    flex-shrink: 0;

    &:hover {
      color: #ef4444;
    }
  }

  .todo-empty {
    text-align: center;
    opacity: 0.4;
    font-size: 12px;
    padding: 12px 0;
  }

  .todo-input-row {
    display: flex;
    gap: 8px;
  }

  .todo-input {
    flex: 1;
    background: rgba(255, 255, 255, 0.07);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    padding: 8px 12px;
    color: white;
    font-size: 13px;
    font-family: inherit;
    outline: none;
    transition: all 0.2s;

    &::placeholder {
      opacity: 0.4;
    }

    &:focus {
      background: rgba(255, 255, 255, 0.1);
      border-color: var(--os-primary-color, rgba(255, 255, 255, 0.3));
    }
  }

  .todo-add-btn {
    background: var(--os-primary-color, rgba(255, 255, 255, 0.15));
    border: none;
    color: var(--os-primary-text, #000);
    border-radius: 10px;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: all 0.2s;

    &:hover {
      filter: brightness(1.15);
      transform: scale(1.06);
    }

    &:active {
      transform: scale(0.94);
    }
  }
}
</style>
