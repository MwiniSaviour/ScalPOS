import { businessKey } from "./businesses";

export const DEMO_FLAG_KEY = () => businessKey("nova-pos-demo-v1");
const DEMO_BACKUP_KEY = () => businessKey("nova-pos-demo-backup-v1");
const PERSIST_KEY = () => businessKey("nova-pos-v1");

export function isDemoMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(DEMO_FLAG_KEY()) === "1";
  } catch {
    return false;
  }
}

export function exitDemo(): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(DEMO_BACKUP_KEY());
    const backup = raw ? (JSON.parse(raw) as { had?: boolean; data?: string | null }) : null;
    if (backup?.had && typeof backup.data === "string") {
      window.localStorage.setItem(PERSIST_KEY(), backup.data);
    } else {
      window.localStorage.removeItem(PERSIST_KEY());
    }
    window.localStorage.removeItem(DEMO_FLAG_KEY());
    window.localStorage.removeItem(DEMO_BACKUP_KEY());
  } catch {
    return;
  }
  window.location.reload();
}
