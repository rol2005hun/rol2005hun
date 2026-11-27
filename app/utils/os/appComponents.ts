import { defineAsyncComponent, type Component } from 'vue';

/** Async component map for all OS applications, shared by desktop windows and mobile OS. */
export const appComponents: Record<string, Component> = {
  settings: defineAsyncComponent(
    () => import('@/components/features/os/apps/settings/SettingsApp.vue')
  ),
  paint: defineAsyncComponent(() => import('@/components/features/os/apps/paint/PaintApp.vue')),
  calculator: defineAsyncComponent(
    () => import('@/components/features/os/apps/calculator/CalculatorApp.vue')
  ),
  games: defineAsyncComponent(() => import('@/components/features/os/apps/games/GamesApp.vue')),
  notepad: defineAsyncComponent(
    () => import('@/components/features/os/apps/notepad/NotepadApp.vue')
  ),
  browser: defineAsyncComponent(
    () => import('@/components/features/os/apps/browser/BrowserApp.vue')
  ),
  terminal: defineAsyncComponent(
    () => import('@/components/features/os/apps/terminal/TerminalApp.vue')
  ),
  about: defineAsyncComponent(() => import('@/components/features/os/apps/about/AboutApp.vue')),
  projects: defineAsyncComponent(
    () => import('@/components/features/os/apps/projects/ProjectsApp.vue')
  ),
  music: defineAsyncComponent(() => import('@/components/features/os/apps/music/MusicApp.vue')),
  contact: defineAsyncComponent(
    () => import('@/components/features/os/apps/contact/ContactApp.vue')
  ),
  changelog: defineAsyncComponent(
    () => import('@/components/features/os/apps/changelog/ChangelogApp.vue')
  ),
  calendar: defineAsyncComponent(
    () => import('@/components/features/os/apps/calendar/CalendarApp.vue')
  ),
  files: defineAsyncComponent(
    () => import('@/components/features/os/apps/files/FilesApp.vue')
  ),
  weather: defineAsyncComponent(
    () => import('@/components/features/os/apps/weather/WeatherApp.vue')
  )
};
