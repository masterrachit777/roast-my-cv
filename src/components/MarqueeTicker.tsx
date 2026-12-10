"use client";

const TICKER_ITEMS = [
  "WARNING: CONTAINS 'I HEREBY DECLARE'",
  "NETFLIX CLONE DETECTED",
  "CANVA 2-COLUMN TRAP",
  "90-DAY NOTICE PERIOD VICTIM",
  "SKILL BAR: 95% HTML 💀",
  "WORKDAY ATS AUTO-REJECTED",
  "TCS BENCH SURVIVOR",
  "HOBBIES: SURFING INTERNET",
];

export function MarqueeTicker() {
  return (
    <div className="w-full overflow-hidden border-y-2 border-[#0D0D0D] bg-[#0D0D0D] py-2 text-[#C6FF00]">
      <div className="animate-marquee flex items-center gap-6 font-mono text-xs font-bold uppercase tracking-widest sm:text-sm">
        {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
          <span key={`${item}-${idx}`} className="flex shrink-0 items-center gap-6">
            <span>{item}</span>
            <span className="inline-block h-2 w-2 rotate-45 bg-[#FF4D4D]" />
          </span>
        ))}
      </div>
    </div>
  );
}
