"use client";

import { forwardRef } from "react";
import { AlertOctagon, Award, Flame } from "lucide-react";
import type { RoastResult } from "@/types/roast";

interface IgStoryCardProps {
  roast: RoastResult;
}

export const IgStoryCard = forwardRef<HTMLDivElement, IgStoryCardProps>(
  function IgStoryCard({ roast }, ref) {
    const topFlag = roast.red_flags[0];
    const isLowScore = roast.score < 60;

    return (
      <div
        ref={ref}
        style={{
          width: "360px",
          height: "640px",
          backgroundColor: "#FFFDF5",
          backgroundImage: "radial-gradient(#0D0D0D 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
        className="relative flex flex-col justify-between overflow-hidden border-[3px] border-[#0D0D0D] p-5 text-[#0D0D0D]"
      >
        {/* Top Brand Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#0D0D0D] bg-[#FF4D4D] shadow-[2px_2px_0px_#0D0D0D]">
              <Flame className="h-4 w-4 fill-[#C6FF00] text-[#0D0D0D]" />
            </span>
            <span className="text-base font-extrabold tracking-tight">
              RoastMyCV<span className="text-[#FF4D4D]">.in</span>
            </span>
          </div>

          <span className="rounded-md border-2 border-[#0D0D0D] bg-[#FFE500] px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider shadow-[2px_2px_0px_#0D0D0D]">
            HR Verdict
          </span>
        </div>

        {/* Main Verdict Card */}
        <div className="my-2 flex flex-1 flex-col justify-between gap-3">
          <div className="rounded-2xl border-2 border-[#0D0D0D] bg-white p-4 shadow-[4px_4px_0px_#0D0D0D]">
            {/* Persona Badge */}
            <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border-2 border-[#0D0D0D] bg-[#C6FF00] px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase">
              <Award className="h-3 w-3" />
              <span>{roast.persona_badge}</span>
            </div>

            {/* Score + Stamp */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-1">
                <span className="font-mono text-5xl font-extrabold leading-none tracking-tighter">
                  {roast.score}
                </span>
                <span className="font-mono text-base font-bold text-[#0D0D0D]/55">
                  /100
                </span>
              </div>

              <div
                style={{ transform: "rotate(-6deg)" }}
                className={`max-w-[165px] rounded-md border-[2.5px] px-2.5 py-1 text-center font-mono text-[11px] font-extrabold uppercase leading-tight ${
                  isLowScore
                    ? "border-[#FF4D4D] bg-[#FFE8E8] text-[#FF4D4D]"
                    : "border-[#0D0D0D] bg-[#C6FF00] text-[#0D0D0D]"
                }`}
              >
                {roast.verdict_stamp}
              </div>
            </div>

            {/* Brutal Summary */}
            <p className="mt-3 line-clamp-4 rounded-xl border border-[#0D0D0D]/25 bg-[#FFFDF5] p-2.5 text-xs font-medium leading-relaxed text-[#0D0D0D]">
              {roast.brutal_summary}
            </p>
          </div>

          {/* Top Red Flag */}
          {topFlag && (
            <div className="rounded-2xl border-2 border-[#0D0D0D] bg-[#0D0D0D] p-4 text-white shadow-[4px_4px_0px_#FF4D4D]">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#C6FF00]">
                  <AlertOctagon className="h-3.5 w-3.5 text-[#FF4D4D]" />
                  <span>Top Red Flag</span>
                </div>
                <span className="rounded border border-[#0D0D0D] bg-[#FF4D4D] px-2 py-0.5 font-mono text-[9px] font-extrabold uppercase text-white">
                  {topFlag.severity}
                </span>
              </div>

              <div className="text-sm font-bold leading-snug text-white">
                {topFlag.title}
              </div>

              <div className="mt-2 line-clamp-2 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 font-mono text-[10px] text-[#C6FF00]">
                {topFlag.quoted_line}
              </div>

              <p className="mt-2 line-clamp-3 text-[11px] leading-relaxed text-white/85">
                {topFlag.roast_comment}
              </p>
            </div>
          )}
        </div>

        {/* Viral Watermark Footer */}
        <div className="flex items-center justify-between rounded-xl border-2 border-[#0D0D0D] bg-[#C6FF00] px-3.5 py-2.5 shadow-[3px_3px_0px_#0D0D0D]">
          <div>
            <div className="font-mono text-xs font-extrabold uppercase tracking-tight text-[#0D0D0D]">
              roastmycv.in
            </div>
            <div className="text-[10px] font-bold text-[#0D0D0D]/80">
              Get roasted before HR ghosts you
            </div>
          </div>
          <span className="rounded-lg border-2 border-[#0D0D0D] bg-[#0D0D0D] px-2 py-1 font-mono text-[10px] font-extrabold uppercase text-[#C6FF00]">
            Free AI Roast
          </span>
        </div>
      </div>
    );
  }
);
