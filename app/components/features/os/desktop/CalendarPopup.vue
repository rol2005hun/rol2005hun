<template>
  <div class="calendar-popup" @click.stop>
    <div class="popup-clock-header">
      <div class="live-time">{{ liveTime }}</div>
      <div class="live-date">{{ liveDate }}</div>
    </div>

    <div class="calendar-nav">
      <span class="month-label">{{ monthLabel }}</span>
      <div class="nav-arrows">
        <button type="button" class="nav-arrow-btn" @click="changeMonth(-1)">
          <Icon name="ph:caret-up-bold" />
        </button>
        <button type="button" class="nav-arrow-btn" @click="changeMonth(1)">
          <Icon name="ph:caret-down-bold" />
        </button>
      </div>
    </div>

    <div class="weekdays-row">
      <span v-for="day in weekdayLabels" :key="day" class="weekday">{{ day }}</span>
    </div>

    <div class="days-grid">
      <button
        v-for="(cell, idx) in calendarCells"
        :key="idx"
        type="button"
        class="day-cell"
        :class="{
          'other-month': !cell.isCurrentMonth,
          'is-today': cell.isToday,
          'is-selected': cell.isSelected
        }"
        @click="selectDate(cell.date)">
        {{ cell.day }}
      </button>
    </div>

    <div class="popup-footer">
      <button type="button" class="open-app-btn" @click="openFullCalendar">
        <Icon name="ph:calendar-blank-fill" />
        <span>{{ $t('os.apps.calendar.name') }}</span>
        <Icon name="ph:arrow-up-right-bold" class="ext-icon" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useDesktopStore } from '@/stores/features/os/useDesktopStore';
import { useWindowStore } from '@/stores/features/os/useWindowStore';

const { locale } = useI18n();
const desktopStore = useDesktopStore();
const windowStore = useWindowStore();

const now = ref(new Date());
const viewDate = ref(new Date());
const selectedDate = ref(new Date());
let timer: ReturnType<typeof setInterval>;

onMounted(() => {
  timer = setInterval(() => {
    now.value = new Date();
  }, 1000);
});

onUnmounted(() => {
  clearInterval(timer);
});

const currentLocale = computed(() => (locale.value === 'hu' ? 'hu-HU' : 'en-US'));

const liveTime = computed(() =>
  now.value.toLocaleTimeString(currentLocale.value, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
);

const liveDate = computed(() =>
  now.value.toLocaleDateString(currentLocale.value, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
);

const monthLabel = computed(() =>
  viewDate.value.toLocaleDateString(currentLocale.value, {
    year: 'numeric',
    month: 'long'
  })
);

const weekdayLabels = computed(() => {
  const labels: string[] = [];
  // Start from Monday (2024-01-01 was Monday)
  const base = new Date(2024, 0, 1);
  for (let i = 0; i < 7; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    labels.push(d.toLocaleDateString(currentLocale.value, { weekday: 'short' }).slice(0, 2));
  }
  return labels;
});

const calendarCells = computed(() => {
  const year = viewDate.value.getFullYear();
  const month = viewDate.value.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // Monday-based offset (0 = Mon, 6 = Sun)
  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells: {
    day: number;
    date: Date;
    isCurrentMonth: boolean;
    isToday: boolean;
    isSelected: boolean;
  }[] = [];

  const today = now.value;
  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  // Previous month trailing days
  const prevMonthLast = new Date(year, month, 0).getDate();
  for (let i = startOffset - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, prevMonthLast - i);
    cells.push({
      day: d.getDate(),
      date: d,
      isCurrentMonth: false,
      isToday: isSameDay(d, today),
      isSelected: isSameDay(d, selectedDate.value)
    });
  }

  // Current month days
  for (let day = 1; day <= lastDay.getDate(); day++) {
    const d = new Date(year, month, day);
    cells.push({
      day,
      date: d,
      isCurrentMonth: true,
      isToday: isSameDay(d, today),
      isSelected: isSameDay(d, selectedDate.value)
    });
  }

  // Next month leading days to fill 6 rows (42 cells) or complete row
  const totalNeeded = cells.length <= 35 ? 35 : 42;
  let nextDay = 1;
  while (cells.length < totalNeeded) {
    const d = new Date(year, month + 1, nextDay++);
    cells.push({
      day: d.getDate(),
      date: d,
      isCurrentMonth: false,
      isToday: isSameDay(d, today),
      isSelected: isSameDay(d, selectedDate.value)
    });
  }

  return cells;
});

const changeMonth = (delta: number) => {
  viewDate.value = new Date(viewDate.value.getFullYear(), viewDate.value.getMonth() + delta, 1);
};

const selectDate = (date: Date) => {
  selectedDate.value = date;
};

const openFullCalendar = () => {
  desktopStore.closeCalendarPopup();
  windowStore.openWindow({
    id: 'calendar',
    appId: 'calendar',
    titleKey: 'os.apps.calendar.name',
    width: 700,
    height: 550
  });
};
</script>

<style scoped lang="scss">
.calendar-popup {
  width: 320px;
  padding: 18px;
  border-radius: 18px;
  background: var(--os-menu-bg, rgba(20, 22, 30, 0.92));
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
  color: var(--os-text, #fff);
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-sizing: border-box;
  user-select: none;
}

.popup-clock-header {
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);

  .live-time {
    font-size: 28px;
    font-weight: 600;
    letter-spacing: -0.02em;
    line-height: 1.15;
    font-variant-numeric: tabular-nums;
  }

  .live-date {
    font-size: 13px;
    color: var(--os-primary-color, #60a5fa);
    margin-top: 4px;
    text-transform: capitalize;
    font-weight: 500;
  }
}

.calendar-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;

  .month-label {
    font-size: 14px;
    font-weight: 600;
    text-transform: capitalize;
  }

  .nav-arrows {
    display: flex;
    gap: 4px;
  }

  .nav-arrow-btn {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    border: none;
    background: rgba(255, 255, 255, 0.05);
    color: var(--os-text, #fff);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.15s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.12);
    }
  }
}

.weekdays-row {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  gap: 4px;

  .weekday {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    color: color-mix(in srgb, var(--os-text) 45%, transparent);
    padding: 4px 0;
  }
}

.days-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.day-cell {
  aspect-ratio: 1;
  border-radius: 50%;
  border: 1px solid transparent;
  background: transparent;
  color: var(--os-text, #fff);
  font-size: 13px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover:not(.is-today) {
    background: rgba(255, 255, 255, 0.08);
  }

  &.other-month {
    color: color-mix(in srgb, var(--os-text) 28%, transparent);
  }

  &.is-selected:not(.is-today) {
    border-color: color-mix(in srgb, var(--os-primary-color, #3b82f6) 65%, transparent);
    background: color-mix(in srgb, var(--os-primary-color, #3b82f6) 15%, transparent);
  }

  &.is-today {
    background: var(--os-primary-color, #3b82f6);
    color: var(--os-primary-text, #fff);
    font-weight: 700;
    box-shadow: 0 4px 14px color-mix(in srgb, var(--os-primary-color, #3b82f6) 40%, transparent);
  }
}

.popup-footer {
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.open-app-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  background: rgba(255, 255, 255, 0.05);
  color: var(--os-text, #fff);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.16s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.11);
  }

  .ext-icon {
    font-size: 12px;
    opacity: 0.65;
  }
}
</style>
