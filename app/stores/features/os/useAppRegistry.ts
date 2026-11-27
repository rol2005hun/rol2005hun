import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface AppDefinition {
  id: string;
  nameKey: string;
  icon: string;
  logo?: string;
  defaultWidth?: number;
  defaultHeight?: number;
  allowMultipleInstances?: boolean;
  showOnDesktop?: boolean | ('mobile' | 'desktop')[];
  showInStartMenu?: boolean | ('mobile' | 'desktop')[];
}

export const useAppRegistry = defineStore('os-app-registry', () => {
  const installedApps = ref<AppDefinition[]>([
    {
      id: 'contact',
      nameKey: 'os.apps.contact.name',
      icon: 'ph:envelope-simple-fill',
      defaultWidth: 600,
      defaultHeight: 500,
      allowMultipleInstances: false,
      showOnDesktop: false,
      showInStartMenu: false
    },
    {
      id: 'browser',
      nameKey: 'os.apps.browser.name',
      icon: 'ph:globe-hemisphere-west-fill',
      defaultWidth: 900,
      defaultHeight: 600,
      allowMultipleInstances: true
    },
    {
      id: 'terminal',
      nameKey: 'os.apps.terminal.name',
      icon: 'ph:terminal-window-fill',
      defaultWidth: 700,
      defaultHeight: 450,
      allowMultipleInstances: true
    },
    {
      id: 'projects',
      nameKey: 'os.apps.projects.name',
      icon: 'ph:folder-open-fill',
      defaultWidth: 800,
      defaultHeight: 500,
      allowMultipleInstances: false
    },
    {
      id: 'settings',
      nameKey: 'os.apps.settings.name',
      icon: 'ph:gear-six-fill',
      defaultWidth: 700,
      defaultHeight: 550,
      allowMultipleInstances: false,
      showOnDesktop: ['mobile']
    },
    {
      id: 'paint',
      nameKey: 'os.apps.paint.name',
      icon: 'ph:palette-fill',
      defaultWidth: 800,
      defaultHeight: 600,
      allowMultipleInstances: true,
      showOnDesktop: true
    },
    {
      id: 'calculator',
      nameKey: 'os.apps.calculator.name',
      icon: 'ph:calculator-fill',
      defaultWidth: 350,
      defaultHeight: 500,
      allowMultipleInstances: true,
      showOnDesktop: true
    },
    {
      id: 'games',
      nameKey: 'os.apps.games.name',
      icon: 'ph:game-controller-fill',
      defaultWidth: 900,
      defaultHeight: 650,
      allowMultipleInstances: false,
      showOnDesktop: true
    },
    {
      id: 'notepad',
      nameKey: 'os.apps.notepad.name',
      icon: 'ph:notepad-fill',
      defaultWidth: 700,
      defaultHeight: 500,
      allowMultipleInstances: true,
      showOnDesktop: true
    },
    {
      id: 'music',
      nameKey: 'os.apps.music.name',
      icon: 'ph:music-notes-fill',
      defaultWidth: 1000,
      defaultHeight: 700,
      allowMultipleInstances: false,
      showOnDesktop: true
    },
    {
      id: 'calendar',
      nameKey: 'os.apps.calendar.name',
      icon: 'ph:calendar-blank',
      defaultWidth: 700,
      defaultHeight: 550,
      allowMultipleInstances: true,
      showOnDesktop: true
    },
    {
      id: 'weather',
      nameKey: 'os.apps.weather.name',
      icon: 'ph:cloud-sun-fill',
      defaultWidth: 650,
      defaultHeight: 580,
      allowMultipleInstances: false,
      showOnDesktop: true
    },
    {
      id: 'about',
      nameKey: 'os.apps.about.name',
      icon: 'ph:info-fill',
      defaultWidth: 700,
      defaultHeight: 550,
      allowMultipleInstances: false,
      showOnDesktop: false
    },
    {
      id: 'files',
      nameKey: 'os.apps.files.name',
      icon: 'ph:folder-open-fill',
      defaultWidth: 900,
      defaultHeight: 580,
      allowMultipleInstances: false,
      showOnDesktop: true
    },
    {
      id: 'changelog',
      nameKey: 'os.apps.changelog.title',
      icon: 'ph:list-dashes-bold',
      defaultWidth: 650,
      defaultHeight: 550,
      allowMultipleInstances: false,
      showOnDesktop: false,
      showInStartMenu: false
    }
  ]);

  const getAppById = (id: string) => installedApps.value.find((app) => app.id === id);

  const updateAppLogo = (id: string, logoUrl: string) => {
    const app = installedApps.value.find((a) => a.id === id);
    if (app) {
      app.logo = logoUrl;
      installedApps.value = [...installedApps.value];
    }
  };

  return {
    installedApps,
    getAppById,
    updateAppLogo
  };
});
