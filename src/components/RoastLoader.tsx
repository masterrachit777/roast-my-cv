"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, Terminal } from "lucide-react";

const LOADING_MESSAGES = [
  "Checking for 'I hereby declare'...",
  "Counting how many Netflix clones you built...",
  "Calculating your probability of getting ghosted...",
  "Calling the recruiter (they hung up)...",
  "Checking if your skill bar says 95% HTML...",
  "Scanning for 2-column Canva trauma...",
];

interface RoastLoaderProps {
  fileName: string;
  progress: number;
  stageLabel: string;
}

export function RoastLoader({
  fileName,
  progress,
  stageLabel,
}: RoastLoaderProps) {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const msgTimer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2600);

    return () => clearInterval(msgTimer);
  }, []);

  const displayPercent = Math.min(100, Math.max(0, Math.round(progress)));

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="mx-auto my-2 w-full max-w-xl sm:my-8"
    >
      <div className="brutal-box-lg rounded-2xl bg-white p-4 sm:p-8">
        <div className="mb-4 flex items-center justify-between gap-3 border-b-2 border-dashed border-[#0D0D0D]/30 pb-3 sm:mb-5">
          <div className="flex min-w-0 flex-1 items-center gap-2 font-mono text-xs font-bold uppercase text-[#0D0D0D]/70">
            <Terminal className="h-4 w-4 shrink-0 text-[#FF4D4D]" />
            <span className="truncate">{fileName}</span>
          </div>
          <span className="brutal-box-sm shrink-0 whitespace-nowrap rounded bg-[#FF4D4D] px-2.5 py-1 font-mono text-[10px] font-bold uppercase leading-none text-white">
            Cooking Roast
          </span>
        </div>

        <div className="flex flex-col items-center gap-4 py-2 text-center sm:gap-5 sm:py-4">
          <motion.div
            animate={{ rotate: [0, -8, 8, -4, 0], scale: [1, 1.08, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="brutal-box flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FF4D4D]"
          >
            <Flame className="h-9 w-9 fill-[#C6FF00] text-[#0D0D0D]" />
          </motion.div>

          <div className="flex min-h-[60px] items-center justify-center px-2">
            <AnimatePresence mode="wait">
              <motion.p
                key={msgIndex}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                className="text-lg font-bold tracking-tight text-[#0D0D0D] sm:text-xl"
              >
                {LOADING_MESSAGES[msgIndex]}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="w-full space-y-2">
            <div className="brutal-box-sm h-5 w-full overflow-hidden rounded-full bg-[#FFFDF5]">
              <motion.div
                className="h-full border-r-2 border-[#0D0D0D] bg-[#C6FF00]"
                animate={{ width: `${displayPercent}%` }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase text-[#0D0D0D]/70">
              <span className="truncate">{stageLabel}</span>
              <span className="shrink-0">{displayPercent}%</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
