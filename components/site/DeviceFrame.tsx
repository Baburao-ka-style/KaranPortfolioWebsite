import Image from "next/image";
import type { ReactNode } from "react";

type ScreenProps = { src?: string | null; alt: string; fallback: ReactNode; sizes: string };

function Screen({ src, alt, fallback, sizes }: ScreenProps) {
  if (!src) return <>{fallback}</>;
  return <Image src={src} alt={alt} fill sizes={sizes} className="object-cover object-top" />;
}

export function Monitor({ src, alt, fallback }: Omit<ScreenProps, "sizes">) {
  return (
    <div className="w-full">
      <div className="rounded-[10px] border border-line-strong bg-sunken p-[1.6%] shadow-[0_0_60px_-20px_var(--phosphor-dim)]">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] bg-bg">
          <Screen src={src} alt={alt} fallback={fallback} sizes="(min-width: 1024px) 560px, 90vw" />
        </div>
      </div>
      <div aria-hidden="true" className="mx-auto h-5 w-[14%] border-x border-line-strong bg-gradient-to-b from-sunken to-bg" />
      <div aria-hidden="true" className="mx-auto h-1.5 w-[30%] rounded-full border border-line-strong bg-sunken" />
    </div>
  );
}

export function Phone({ src, alt, fallback }: Omit<ScreenProps, "sizes">) {
  return (
    <div className="w-full rounded-[22px] border border-line-strong bg-sunken p-[6%] shadow-[0_0_50px_-18px_var(--phosphor-dim)]">
      <div className="relative aspect-[9/19.5] overflow-hidden rounded-[14px] bg-bg">
        <div aria-hidden="true" className="absolute top-[2%] left-1/2 z-10 h-[2.4%] w-[28%] -translate-x-1/2 rounded-full bg-sunken" />
        <Screen src={src} alt={alt} fallback={fallback} sizes="160px" />
      </div>
    </div>
  );
}

// A monitor with a phone overlapping its lower right corner, or the monitor alone until a project
// has a phone screenshot.
export function DevicePair({ desktop, mobile }: { desktop: ReactNode; mobile?: ReactNode }) {
  if (!mobile) return <div>{desktop}</div>;
  return (
    <div className="relative pr-[14%] pb-[6%]">
      {desktop}
      <div className="absolute right-0 bottom-0 w-[27%]">{mobile}</div>
    </div>
  );
}
