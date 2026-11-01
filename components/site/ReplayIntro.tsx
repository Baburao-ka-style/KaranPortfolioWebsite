"use client";

import { usePathname, useRouter } from "next/navigation";

export function ReplayIntro() {
  const pathname = usePathname();
  const router = useRouter();

  const replay = () => {
    if (pathname !== "/") {
      router.push("/");
      return;
    }
    // LandingStage listens for this and restarts the journey from the top
    window.dispatchEvent(new Event("kb:replay-intro"));
  };

  return (
    <button
      type="button"
      onClick={replay}
      className="inline-flex min-h-11 items-center gap-2 font-mono text-xs tracking-[0.16em] text-muted uppercase hover:text-phosphor"
    >
      <span aria-hidden="true">↺</span> Replay the intro
    </button>
  );
}
