import { cookies } from "next/headers";
import { PasscodeGate } from "@/components/PasscodeGate";
import { TinigStudioClient } from "@/components/TinigStudioClient";
import {
  SESSION_COOKIE_NAME,
  isPasscodeConfigured,
  isPasscodeRequired,
  isRequestAuthenticated,
} from "@/lib/studioAuth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const authenticated = isRequestAuthenticated(sessionCookie);

  if (!authenticated) {
    return <PasscodeGate configured={isPasscodeConfigured()} />;
  }

  return <TinigStudioClient showLockButton={isPasscodeRequired()} />;
}
