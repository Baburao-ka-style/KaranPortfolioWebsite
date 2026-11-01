"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content/profile";
import { cityFromZone, clock, overlapHours } from "@/lib/time";

// "You 14:20 London · Me 19:50 IST · 5.5h overlap", computed in the visitor's browser.
export function TimeOverlap({ className }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, []);

  if (!now) return <p className={className}>&nbsp;</p>;

  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const overlap = overlapHours(now, zone);
  const sameZone = zone === profile.timeZone || zone === "Asia/Calcutta";

  return (
    <p className={className}>
      {!sameZone && (
        <>
          <span className="text-faint">You</span> {clock(now)} {cityFromZone(zone)} <span aria-hidden="true">·</span>{" "}
        </>
      )}
      <span className="text-faint">Me</span> {clock(now, profile.timeZone)} IST
      {overlap !== null && !sameZone && (
        <>
          {" "}
          <span aria-hidden="true">·</span> <span className="text-phosphor">{overlap}h</span> of your working day overlaps mine
        </>
      )}
    </p>
  );
}
