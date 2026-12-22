"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2 } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { parseApiJson } from "@/lib/safeJson";
import { TinigLogo } from "@/components/TinigLogo";

interface PasscodeGateProps {
  configured: boolean;
}

export function PasscodeGate({ configured }: PasscodeGateProps) {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!configured || isSubmitting) return;

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });

      const { data, fallbackError } = await parseApiJson<{
        authenticated?: boolean;
        error?: string;
      }>(response, "studio unlock");
      if (!response.ok || !data?.authenticated) {
        throw new Error(data?.error || fallbackError || "Incorrect passcode.");
      }

      setPasscode("");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to unlock studio.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F6F2] px-4 py-12 text-[#171715] dark:bg-[#111110] dark:text-[#F5F4EF]">
      <div className="w-full max-w-md rounded-2xl border border-[#E5E3DC] bg-[#FFFFFF] p-7 shadow-xs dark:border-[#2E2E2A] dark:bg-[#1A1A18] sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-3">
          <TinigLogo
            size="md"
            showWordmark
            subtitle="Personal Filipino Text-to-Voice"
          />
          <ThemeToggle />
        </div>

        {!configured ? (
          <div
            role="status"
            className="rounded-xl border border-[#F2C6BE] bg-[#FEF4F2] p-4 text-xs leading-relaxed text-[#7F1D1D] dark:border-[#5C2B22] dark:bg-[#2A1612] dark:text-[#FCA5A5]"
          >
            <p className="font-semibold">Studio passcode not configured</p>
            <p className="mt-1.5">
              Access is locked by default in production. Set{" "}
              <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px] dark:bg-[#1A1A18]">
                STUDIO_PASSCODE
              </code>{" "}
              and{" "}
              <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px] dark:bg-[#1A1A18]">
                GEMINI_API_KEY
              </code>{" "}
              in your Vercel Environment Variables, then redeploy.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="studio-passcode-input"
                className="mb-1.5 block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]"
              >
                Personal Passcode
              </label>
              <div className="relative">
                <input
                  id="studio-passcode-input"
                  type="password"
                  autoComplete="current-password"
                  autoFocus
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter your studio passcode"
                  className="w-full rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] py-2.5 pl-3.5 pr-10 text-sm text-[#171715] placeholder:text-[#8A8882] focus:border-[#D94826] focus:bg-white focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:placeholder:text-[#78756E] dark:focus:border-[#E85D3B] dark:focus:bg-[#1A1A18]"
                />
                <KeyRound
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8882] dark:text-[#78756E]"
                  aria-hidden="true"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !passcode.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D94826] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#BE3B1C] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94826]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Unlocking...</span>
                </>
              ) : (
                <span>Unlock Studio</span>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
