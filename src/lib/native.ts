import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

/** Set while the system file picker is open, so the PIN lock does not close the screen underneath it. */
export const picker = { open: false };

export const isNative = Capacitor.isNativePlatform();

export function buzz(enabled: boolean) {
  if (!enabled) return;
  if (isNative) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
  else navigator.vibrate?.(12);
}

/** Returns an error message, or an empty string on success. */
export async function setReminder(on: boolean, time: string): Promise<string> {
  if (!isNative) return on ? 'Reminders work in the Android app, not in the browser.' : '';
  try {
    await LocalNotifications.cancel({ notifications: [{ id: 1 }] });
    if (!on) return '';
    const permission = await LocalNotifications.requestPermissions();
    if (permission.display !== 'granted') return 'Notification permission was not allowed.';
    const [hour, minute] = time.split(':').map(Number);
    // Wording is deliberately discreet because it can appear on the lock screen.
    await LocalNotifications.schedule({ notifications: [{ id: 1, title: 'Daily check-in', body: 'Take a minute for yourself.', schedule: { on: { hour, minute } } }] });
    return '';
  } catch {
    return 'Could not set the reminder.';
  }
}

export async function exportFile(name: string, text: string) {
  if (isNative) {
    const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: name, files: [uri] });
    return;
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
