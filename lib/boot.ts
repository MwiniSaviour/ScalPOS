export type BootRevealInput = {
  hydrated: boolean;
  isLanding: boolean;
  legal: boolean;
  route: string;
  onboarded: boolean;
};

export function shouldRevealApp({
  hydrated,
  isLanding,
  legal,
  route,
  onboarded,
}: BootRevealInput): boolean {
  if (!hydrated) return false;
  if (route === "/home" && !onboarded) return false;
  if (isLanding) return legal && route !== "/";
  return true;
}
