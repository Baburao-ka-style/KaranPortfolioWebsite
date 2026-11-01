// Drawn stand-ins shown until real screenshots are added (they need the client's written OK).
// They illustrate each site's look from the case study; they are labelled so nobody mistakes them for screenshots.

type Props = { poster: "tombay" | "bhanu"; device: "desktop" | "mobile" };

function Label() {
  return (
    <span className="absolute bottom-[4%] left-1/2 -translate-x-1/2 rounded-sm bg-black/60 px-1.5 py-0.5 font-mono text-[9px] tracking-wider whitespace-nowrap text-white/80 uppercase">
      Illustration
    </span>
  );
}

export function ProjectPoster({ poster, device }: Props) {
  const mobile = device === "mobile";

  if (poster === "tombay") {
    return (
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[linear-gradient(180deg,#0b1430_0%,#1a2a5a_55%,#0d3b4a_56%,#06202a_100%)]">
        <div className={`absolute aspect-square rounded-full bg-[#f4f1d0] shadow-[0_0_40px_10px_rgba(244,241,208,0.35)] ${mobile ? "top-[10%] right-[18%] w-[22%]" : "top-[12%] right-[16%] w-[9%]"}`} />
        <div className="absolute inset-x-0 top-[56%] h-[44%] bg-[repeating-linear-gradient(180deg,rgba(255,255,255,0.06)_0_2px,transparent_2px_9px)]" />
        <div className={`absolute left-1/2 -translate-x-1/2 font-black tracking-[0.12em] text-[#ff5fa2] [text-shadow:0_0_6px_#ff5fa2,0_0_18px_#ff2d7a] ${mobile ? "top-[30%] text-[22px]" : "top-[26%] text-[clamp(18px,4vw,44px)]"}`}>
          TOMBAY
        </div>
        <div className={`absolute bottom-[18%] left-1/2 h-[30%] -translate-x-1/2 rounded-t-[4px] border-2 border-[#ffb35c]/80 bg-[#2a1608] shadow-[0_0_24px_rgba(255,179,92,0.45)] ${mobile ? "w-[34%]" : "w-[12%]"}`}>
          <div className="absolute inset-[12%] bg-[radial-gradient(circle_at_50%_80%,#ffb35c_0%,#7a3a12_70%)] opacity-80" />
        </div>
        <div className="absolute inset-x-[8%] bottom-[12%] h-[7%] bg-[repeating-linear-gradient(90deg,#3b2414_0_14px,#2a190d_14px_16px)]" />
        <Label />
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#f3ede2] text-[#2b2620]">
      <div className={`flex items-center justify-between border-b border-[#2b2620]/15 ${mobile ? "px-[8%] py-[6%]" : "px-[8%] py-[3.5%]"}`}>
        <span className={`font-serif tracking-[0.18em] uppercase ${mobile ? "text-[8px]" : "text-[clamp(7px,1vw,12px)]"}`}>Bhanu Enterprise</span>
        {mobile ? (
          <span className="block h-[6px] w-[14px] border-y border-[#2b2620]/60" />
        ) : (
          <span className="flex gap-[1.6vw] font-serif text-[clamp(6px,0.75vw,10px)] tracking-widest text-[#2b2620]/85 uppercase">
            <span>Projects</span>
            <span>Journal</span>
            <span>Studio</span>
          </span>
        )}
      </div>
      <div className={mobile ? "px-[8%] pt-[14%]" : "grid grid-cols-[1.1fr_1fr] gap-[6%] px-[8%] pt-[7%]"}>
        <div>
          <p className={`font-serif leading-[1.05] font-light ${mobile ? "text-[19px]" : "text-[clamp(14px,3.1vw,40px)]"}`}>
            Rooms that read
            <br />
            like a monograph.
          </p>
          <div className={`mt-[8%] h-px w-[30%] bg-[#2b2620]/40`} />
        </div>
        <div className={`bg-[linear-gradient(160deg,#d9cdb8,#b9a687)] ${mobile ? "mt-[14%] aspect-[4/5]" : "aspect-[4/3]"}`} />
      </div>
      <Label />
    </div>
  );
}
