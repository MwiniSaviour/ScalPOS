import { Suspense } from "react";
import LandingScreen, {
  CAPACITOR_LINKS,
} from "@/apps/desktop/src/components/landing/landing-screen";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LandingScreen links={CAPACITOR_LINKS} />
    </Suspense>
  );
}
