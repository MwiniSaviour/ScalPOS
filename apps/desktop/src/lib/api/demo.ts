import { createDemoOrg } from "@/lib/supabase/client"
import { clearDemoOrg, readDemoOrg, setDemoOrg } from "@/lib/auth/org"

export async function isDemoModeActive(userId: string): Promise<boolean> {
  return Boolean(readDemoOrg(userId))
}

export async function enterDemoMode(userId: string): Promise<void> {
  const existing = readDemoOrg(userId)
  if (existing) {
    setDemoOrg(userId, existing)
    return
  }
  const orgId = await createDemoOrg()
  setDemoOrg(userId, orgId)
}

export function exitDemoMode(userId: string): void {
  clearDemoOrg(userId)
}
