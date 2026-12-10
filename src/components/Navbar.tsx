"use client";

import { useRouter } from "next/navigation";
import { Flame, RotateCcw } from "lucide-react";
import { triggerHomeReset } from "@/lib/homeResetStore";

interface NavbarProps {
  hasResult: boolean;
  onReset?: () => void;
}

export function Navbar({ hasResult, onReset }: NavbarProps) {
  const router = useRouter();

  const handleGoHome = () => {
    if (onReset) {
      onReset();
    } else {
      triggerHomeReset();
      router.push("/");
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-[#0D0D0D] bg-[#FFFDF5]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={handleGoHome}
          className="group flex items-center gap-2 text-left focus:outline-none"
        >
          <span className="brutal-box-sm flex h-9 w-9 items-center justify-center rounded-lg bg-[#FF4D4D] text-[#0D0D0D] transition-transform group-hover:-rotate-6">
            <Flame className="h-5 w-5 fill-[#C6FF00] text-[#0D0D0D]" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-lg font-bold tracking-tight sm:text-xl">
              RoastMyCV<span className="text-[#FF4D4D]">.in</span>
            </span>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0D0D0D]/70">
              No Login • Brutal AF
            </span>
          </span>
        </button>

        <div className="flex items-center gap-2">
          {hasResult ? (
            <button
              type="button"
              onClick={handleGoHome}
              className="brutal-btn flex items-center gap-1.5 rounded-lg bg-[#C6FF00] px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-tight text-[#0D0D0D]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Roast Another</span>
            </button>
          ) : (
            <div className="brutal-box-sm flex items-center gap-1.5 rounded-full bg-[#C6FF00] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-tight text-[#0D0D0D]">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[#FF4D4D]" />
              <span>Free Roast • ₹29 Fix</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
