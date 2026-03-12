import { getCurrentWindow } from '@tauri-apps/api/window';
import { storage } from './storage.js';

export function getAlwaysOnTopSetting() {
  return Boolean(storage.getSettings().alwaysOnTop);
}

export async function applyAlwaysOnTopSetting() {
  const alwaysOnTop = getAlwaysOnTopSetting();
  await getCurrentWindow().setAlwaysOnTop(alwaysOnTop);
  return alwaysOnTop;
}

export async function setAlwaysOnTop(alwaysOnTop) {
  await getCurrentWindow().setAlwaysOnTop(alwaysOnTop);

  const settings = storage.getSettings();
  settings.alwaysOnTop = alwaysOnTop;
  storage.saveSettings(settings);

  window.dispatchEvent(new Event('settingsChanged'));

  return alwaysOnTop;
}

export async function toggleAlwaysOnTop() {
  return setAlwaysOnTop(!getAlwaysOnTopSetting());
}