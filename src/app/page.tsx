"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { MarqueeTicker } from "@/components/MarqueeTicker";
import { PdfDropzone } from "@/components/PdfDropzone";
import { RoastLoader } from "@/components/RoastLoader";
import { RoastResultsView } from "@/components/RoastResultsView";
import { type SampleResumePreset } from "@/data/mockRoasts";
import {
  getHomeResetEpoch,
  subscribeHomeReset,
  triggerHomeReset,
} from "@/lib/homeResetStore";
import type { RoastResult } from "@/types/roast";

type ViewState = "landing" | "loading" | "results";

interface RoastStreamEvent {
  type: "progress" | "result" | "error";
  progress?: number;
  stageLabel?: string;
  roast?: RoastResult;
  error?: string;
}

const getServerSnapshot = () => 0;

function HomePageContent() {
  const router = useRouter();
  const [viewState, setViewState] = useState<ViewState>("landing");
  const [activeFileName, setActiveFileName] = useState<string>("");
  const [roastResult, setRoastResult] = useState<RoastResult | null>(null);
  const [isMockedResult, setIsMockedResult] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loadProgress, setLoadProgress] = useState(8);
  const [stageLabel, setStageLabel] = useState("Uploading PDF...");
  const [isAiThinking, setIsAiThinking] = useState(false);

  const presetTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Smoothly advance progress while Gemini thinks (38% -> 92% asymptotically)
  useEffect(() => {
    if (viewState !== "loading" || !isAiThinking) return;

    const timer = setInterval(() => {
      setLoadProgress((prev) => {
        if (prev >= 92) return 92;
        const step = Math.max(0.5, (92 - prev) * 0.045);
        return Math.min(92, prev + step);
      });
    }, 500);

    return () => clearInterval(timer);
  }, [viewState, isAiThinking]);

  useEffect(() => {
    return () => {
      if (presetTimerRef.current) clearInterval(presetTimerRef.current);
    };
  }, []);

  const handleFileSelected = async (file: File) => {
    if (presetTimerRef.current) clearInterval(presetTimerRef.current);

    setApiError(null);
    setActiveFileName(file.name);
    setIsMockedResult(false);
    setLoadProgress(10);
    setStageLabel("Uploading PDF...");
    setIsAiThinking(false);
    setViewState("loading");

    const controller = new AbortController();
    const requestTimeout = setTimeout(() => controller.abort(), 55_000);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/roast", {
        method: "POST",
        headers: {
          Accept: "application/x-ndjson",
        },
        body: formData,
        signal: controller.signal,
      });

      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.includes("application/x-ndjson")) {
        const data = (await response.json()) as {
          roast?: RoastResult;
          error?: string;
        };
        if (!response.ok || !data.roast) {
          throw new Error(
            data.error || "Something broke while roasting your PDF."
          );
        }
        setLoadProgress(100);
        setStageLabel("Roast complete!");
        await new Promise((r) => setTimeout(r, 250));
        router.push(`/roast/${data.roast.id}`);
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Unable to read roast stream from server.");
      }

      const decoder = new TextDecoder();
      let buffer = "";
      let finalRoast: RoastResult | null = null;

      const processLine = (rawLine: string): RoastResult | null => {
        const line = rawLine.trim();
        if (!line) return null;

        const event = JSON.parse(line) as RoastStreamEvent;
        if (event.type === "progress") {
          if (typeof event.progress === "number") {
            setLoadProgress((prev) => Math.max(prev, event.progress!));
            if (event.progress >= 38 && event.progress < 100) {
              setIsAiThinking(true);
            }
          }
          if (event.stageLabel) {
            setStageLabel(event.stageLabel);
          }
        } else if (event.type === "error") {
          throw new Error(
            event.error || "Failed to roast this resume right now."
          );
        } else if (event.type === "result" && event.roast) {
          setIsAiThinking(false);
          setLoadProgress(100);
          setStageLabel("Roast complete!");
          return event.roast;
        }
        return null;
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          if (buffer.trim()) {
            const parsed = processLine(buffer);
            if (parsed) finalRoast = parsed;
          }
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const rawLine of lines) {
          const parsed = processLine(rawLine);
          if (parsed) finalRoast = parsed;
        }
      }

      if (!finalRoast) {
        throw new Error("Server finished without returning a roast result.");
      }

      await new Promise((r) => setTimeout(r, 280));
      router.push(`/roast/${finalRoast.id}`);
    } catch (err) {
      setIsAiThinking(false);
      const isAbort = err instanceof Error && err.name === "AbortError";
      const message = isAbort
        ? "Request timed out after 55s. Gemini may be busy — please retry."
        : err instanceof Error
          ? err.message
          : "Network error while uploading your PDF.";
      setApiError(message);
      setViewState("landing");
    } finally {
      clearTimeout(requestTimeout);
    }
  };

  const handlePresetSelected = (preset: SampleResumePreset) => {
    if (presetTimerRef.current) clearInterval(presetTimerRef.current);

    setApiError(null);
    setActiveFileName(preset.fileName);
    setIsMockedResult(true);
    setIsAiThinking(false);
    setLoadProgress(15);
    setStageLabel("Loading sample CV...");
    setViewState("loading");

    let step = 0;
    presetTimerRef.current = setInterval(() => {
      step += 1;
      if (step === 1) {
        setLoadProgress(45);
        setStageLabel("Scanning sample clichés...");
      } else if (step === 2) {
        setLoadProgress(78);
        setStageLabel("Preparing verdict receipt...");
      } else if (step >= 3) {
        if (presetTimerRef.current) clearInterval(presetTimerRef.current);
        setLoadProgress(100);
        setStageLabel("Roast complete!");
        setTimeout(() => {
          setRoastResult({
            ...preset.roast,
            file_name: preset.fileName,
            created_at: new Date().toISOString(),
          });
          setViewState("results");
        }, 250);
      }
    }, 800);
  };

  const handleReset = () => {
    if (presetTimerRef.current) clearInterval(presetTimerRef.current);
    triggerHomeReset();
  };

  return (
    <div className="bg-dot-grid flex min-h-screen flex-col">
      <Navbar hasResult={viewState === "results"} onReset={handleReset} />
      <MarqueeTicker />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {viewState === "landing" && (
          <div className="space-y-10">
            {/* Hero */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto max-w-3xl space-y-5 text-center"
            >
              <div className="inline-flex flex-wrap items-center justify-center gap-2">
                <span className="brutal-box-sm inline-flex items-center gap-1.5 rounded-full bg-[#FFE500] px-3 py-1 font-mono text-[11px] font-extrabold uppercase">
                  <Flame className="h-3.5 w-3.5 text-[#FF4D4D]" />
                  <span>Built for Indian B.Tech, MBA &amp; Switchers</span>
                </span>
              </div>

              <h1 className="text-4xl font-bold leading-[1.05] tracking-tight text-[#0D0D0D] sm:text-6xl">
                Find out why HR{" "}
                <span className="inline-block -rotate-1 border-2 border-[#0D0D0D] bg-[#FF4D4D] px-2.5 py-0.5 text-white shadow-[3px_3px_0px_#0D0D0D]">
                  ghosted
                </span>{" "}
                your resume in 10 seconds.
              </h1>

              <p className="mx-auto max-w-xl text-base font-medium text-[#0D0D0D]/80 sm:text-lg">
                Brutal AI recruiter roast tailored for Indian hiring reality —
                plus a{" "}
                <span className="underline decoration-[#FF4D4D] decoration-2 underline-offset-4">
                  ₹29 1-page ATS fix
                </span>{" "}
                if you want callbacks instead of Naukri spam.
              </p>
            </motion.section>

            {/* Upload Zone */}
            <section className="mx-auto max-w-2xl space-y-4">
              {apiError && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="brutal-box-sm flex items-start gap-2.5 rounded-xl bg-[#FF4D4D] px-4 py-3 font-mono text-xs font-bold text-white sm:text-sm"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{apiError}</span>
                </motion.div>
              )}
              <PdfDropzone
                onFileSelected={handleFileSelected}
                onPresetSelected={handlePresetSelected}
              />
            </section>

            {/* How It Works / Vibe Strip */}
            <section className="mx-auto grid max-w-4xl grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
              <div className="brutal-box rounded-2xl bg-white p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#0D0D0D] bg-[#FF4D4D] text-white">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold">1. Free Brutal Roast</h3>
                <p className="mt-1 text-sm text-[#0D0D0D]/75">
                  We quote your worst lines (&ldquo;I hereby declare&rdquo;,
                  Netflix clones, 90% HTML bars) and give an honest score.
                </p>
              </div>

              <div className="brutal-box rounded-2xl bg-white p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#0D0D0D] bg-[#D8B4FE] text-[#0D0D0D]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold">2. Viral 9:16 Verdict</h3>
                <p className="mt-1 text-sm text-[#0D0D0D]/75">
                  Download your recruiter stamp card (&ldquo;Certified Canva
                  Victim&rdquo;) ready for Instagram Stories.
                </p>
              </div>

              <div className="brutal-box rounded-2xl bg-white p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#0D0D0D] bg-[#C6FF00] text-[#0D0D0D]">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold">3. ₹29 ATS Glow-Up</h3>
                <p className="mt-1 text-sm text-[#0D0D0D]/75">
                  Unlock a clean 1-page recruiter-approved ATS PDF rewrite +
                  tailored LinkedIn referral DM via UPI.
                </p>
              </div>
            </section>
          </div>
        )}

        {viewState === "loading" && (
          <RoastLoader
            fileName={activeFileName}
            progress={loadProgress}
            stageLabel={stageLabel}
          />
        )}

        {viewState === "results" && roastResult && (
          <RoastResultsView
            key={roastResult.id}
            roast={roastResult}
            isMockedNotice={isMockedResult}
          />
        )}
      </main>

      <footer className="border-t-2 border-[#0D0D0D] bg-white py-5 text-center font-mono text-xs text-[#0D0D0D]/70">
        <div className="mx-auto max-w-5xl px-4">
          RoastMyCV.in • Built for Indian job seekers tired of &ldquo;We will
          get back to you&rdquo;.
        </div>
      </footer>
    </div>
  );
}

export default function HomePage() {
  const resetEpoch = useSyncExternalStore(
    subscribeHomeReset,
    getHomeResetEpoch,
    getServerSnapshot
  );

  return <HomePageContent key={resetEpoch} />;
}
