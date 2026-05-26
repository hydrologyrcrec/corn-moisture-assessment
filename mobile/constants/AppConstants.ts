import { SettingsOption } from '@/src/types/settings'

export const AppInfo = {
  name: 'Corn MoistureIQ ',
  version: '1.0.0',
  description:
    'Mositure Assessment of Corn Kernel and Grain via Advanced Deep Learning Models',
}

export const AppFeatures = ['Info', 'Capture', 'Results', 'History', 'Settings']

export const APP_CONSTANTS = {
  STORAGE_KEYS: {
    DEVICE_ID: 'cma_device_id',
  },
  API: {
    BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL,
    TIMEOUT_MS: 10000,
  },
  SPLASH: {
    DURATION_MS: 1400,
  },
}

export const settingsOptions: SettingsOption[] = [
  {
    id: 'history',
    label: 'History',
    navigateTo: '/history',
  },
]
