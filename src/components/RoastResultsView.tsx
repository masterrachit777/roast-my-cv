"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toPng } from "html-to-image";
import {
  AlertOctagon,
  Award,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  FileDown,
  FileText,
  Link2,
  Loader2,
  Lock,
  MessageSquareText,
  QrCode,
  Receipt,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { IgStoryCard } from "@/components/IgStoryCard";
import { downloadAtsResumePdf } from "@/lib/exportAtsPdf";
import {
  downloadResumeLatex,
  downloadResumeMarkdown,
  generateResumeLatex,
  generateResumeMarkdown,
} from "@/lib/exportResumeFormats";
import { loadRazorpayCheckoutScript } from "@/lib/loadRazorpay";
import type { RoastResult } from "@/types/roast";

interface RoastResultsViewProps {
  roast: RoastResult;
  isMockedNotice?: boolean;
}

const SEVERITY_STYLES: Record<string, string> = {
  FATAL: "bg-[#FF4D4D] text-white",
  CRINGE: "bg-[#FFE500] text-[#0D0D0D]",
  DELULU: "bg-[#D8B4FE] text-[#0D0D0D]",
};

export function RoastResultsView({
  roast,
  isMockedNotice = true,
}: RoastResultsViewProps) {
  const router = useRouter();
  const [isUnlocked, setIsUnlocked] = useState(roast.is_paid);
  const [copiedDm, setCopiedDm] = useState(false);
  const [copiedFormat, setCopiedFormat] = useState<"tex" | "md" | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const [isExportingStory, setIsExportingStory] = useState(false);
  const [isExportingAtsPdf, setIsExportingAtsPdf] = useState(false);
  const [showStoryPreview, setShowStoryPreview] = useState(false);
  const [generatedStoryUrl, setGeneratedStoryUrl] = useState<string | null>(null);

  // Payment states (Razorpay for real roasts, Demo modal for mocked presets)
  const [isStartingPayment, setIsStartingPayment] = useState(false);
  const [showDemoCheckout, setShowDemoCheckout] = useState(false);
  const [isVerifyingDemoPay, setIsVerifyingDemoPay] = useState(false);

  const storyCardRef = useRef<HTMLDivElement>(null);
  const isLowScore = roast.score < 60;

  const triggerToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3200);
  };

  const generateStoryPng = async (): Promise<string | null> => {
    if (!storyCardRef.current) return null;
    const dataUrl = await toPng(storyCardRef.current, {
      pixelRatio: 3,
      cacheBust: true,
      backgroundColor: "#FFFDF5",
    });
    setGeneratedStoryUrl(dataUrl);
    return dataUrl;
  };

  const handleDownloadStoryCard = async () => {
    if (isExportingStory) return;
    setIsExportingStory(true);
    try {
      const dataUrl = generatedStoryUrl ?? (await generateStoryPng());
      if (!dataUrl) {
        throw new Error("Story card element not ready.");
      }
      const link = document.createElement("a");
      link.download = `roastmycv-${roast.score}-story.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerToast("9:16 Story Card downloaded! Tag @roastmycv.in on IG.");
    } catch (err) {
      console.error("Story export error:", err);
      triggerToast("Could not export PNG directly — opening Preview to save.");
      setShowStoryPreview(true);
    } finally {
      setIsExportingStory(false);
    }
  };

  const handleOpenPreview = async () => {
    setShowStoryPreview(true);
    if (!generatedStoryUrl) {
      try {
        await generateStoryPng();
      } catch {
        // Fallback still displays live scaled IgStoryCard in modal
      }
    }
  };

  const handleSimulateUpiPayment = async () => {
    if (isVerifyingDemoPay) return;
    setIsVerifyingDemoPay(true);
    await new Promise((r) => setTimeout(r, 700));
    setIsVerifyingDemoPay(false);
    setShowDemoCheckout(false);
    setIsUnlocked(true);
    triggerToast("₹29 Demo UPI Verified! Full ATS Rewrite & Cold DM unlocked.");
  };

  const handleStartPayment = async () => {
    if (isMockedNotice) {
      setShowDemoCheckout(true);
      return;
    }

    if (isStartingPayment) return;
    setIsStartingPayment(true);

    try {
      const orderRes = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roastId: roast.id }),
      });

      const orderData = (await orderRes.json()) as {
        alreadyPaid?: boolean;
        orderId?: string;
        amount?: number;
        currency?: string;
        keyId?: string;
        error?: string;
      };

      if (!orderRes.ok) {
        throw new Error(orderData.error || "Could not start Razorpay checkout.");
      }

      if (orderData.alreadyPaid) {
        setIsUnlocked(true);
        setIsStartingPayment(false);
        triggerToast("Already unlocked! Showing your full ATS rewrite.");
        return;
      }

      if (!orderData.orderId || !orderData.keyId || !orderData.amount) {
        throw new Error("Incomplete order payload from server.");
      }

      const loaded = await loadRazorpayCheckoutScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Failed to load Razorpay Checkout script.");
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "RoastMyCV.in",
        description: "1-Page ATS Rewrite + LinkedIn Cold DM",
        order_id: orderData.orderId,
        theme: {
          color: "#0D0D0D",
        },
        modal: {
          ondismiss: () => {
            setIsStartingPayment(false);
          },
        },
        handler: async (paymentResp) => {
          try {
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                roastId: roast.id,
                razorpay_order_id: paymentResp.razorpay_order_id,
                razorpay_payment_id: paymentResp.razorpay_payment_id,
                razorpay_signature: paymentResp.razorpay_signature,
              }),
            });

            const verifyData = (await verifyRes.json()) as {
              verified?: boolean;
              error?: string;
            };

            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(
                verifyData.error || "Payment verification failed."
              );
            }

            setIsUnlocked(true);
            setIsStartingPayment(false);
            triggerToast("Payment verified! ATS Rewrite & Cold DM unlocked.");
            router.refresh();
          } catch (verifyErr) {
            setIsStartingPayment(false);
            triggerToast(
              verifyErr instanceof Error
                ? verifyErr.message
                : "Payment verification failed."
            );
          }
        },
      });

      rzp.on("payment.failed", (failedResp) => {
        setIsStartingPayment(false);
        triggerToast(
          failedResp.error?.description || "Payment failed or cancelled."
        );
      });

      rzp.open();
    } catch (err) {
      setIsStartingPayment(false);
      triggerToast(
        err instanceof Error ? err.message : "Could not open Razorpay checkout."
      );
    }
  };

  const handleDownloadAtsPdf = async () => {
    if (isExportingAtsPdf) return;
    setIsExportingAtsPdf(true);
    try {
      await downloadAtsResumePdf(roast.ats_rewrite);
      triggerToast("1-Page ATS Resume PDF downloaded!");
    } catch (err) {
      console.error("ATS PDF export error:", err);
      triggerToast("Could not generate ATS PDF right now. Retry.");
    } finally {
      setIsExportingAtsPdf(false);
    }
  };

  const handleDownloadLatex = () => {
    downloadResumeLatex(roast.ats_rewrite);
    triggerToast("LaTeX (.tex) downloaded — ready for Overleaf!");
  };

  const handleDownloadMarkdown = () => {
    downloadResumeMarkdown(roast.ats_rewrite);
    triggerToast("Markdown (.md) resume downloaded!");
  };

  const handleCopyFormat = async (fmt: "tex" | "md") => {
    try {
      const content =
        fmt === "tex"
          ? generateResumeLatex(roast.ats_rewrite)
          : generateResumeMarkdown(roast.ats_rewrite);
      await navigator.clipboard.writeText(content);
      setCopiedFormat(fmt);
      triggerToast(
        fmt === "tex"
          ? "LaTeX copied! Paste directly into Overleaf."
          : "Markdown copied to clipboard!"
      );
      setTimeout(() => setCopiedFormat(null), 2000);
    } catch {
      triggerToast("Could not copy automatically — use Download instead.");
    }
  };

  const handleCopyLink = async () => {
    try {
      const shareUrl = `${window.location.origin}/roast/${roast.id}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      triggerToast("Shareable roast link copied!");
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      triggerToast("Could not copy link automatically.");
    }
  };

  const handleCopyDm = async () => {
    try {
      await navigator.clipboard.writeText(roast.referral_dm);
      setCopiedDm(true);
      setTimeout(() => setCopiedDm(false), 2000);
    } catch {
      triggerToast("Copy failed — select and copy manually.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-16">
      {/* Off-screen 9:16 card rendered for crisp html-to-image PNG capture */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[-9999px] top-0 z-[-1]"
      >
        <IgStoryCard ref={storyCardRef} roast={roast} />
      </div>

      {/* Story Card Preview Modal */}
      {showStoryPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0D0D]/80 p-4 backdrop-blur-xs"
          onClick={() => setShowStoryPreview(false)}
        >
          <div
            className="brutal-box-lg relative flex max-h-[92vh] w-full max-w-sm flex-col items-center gap-3 overflow-y-auto rounded-2xl bg-[#FFFDF5] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex w-full items-center justify-between">
              <span className="font-mono text-xs font-extrabold uppercase">
                9:16 IG Story Preview (1080×1920)
              </span>
              <button
                type="button"
                onClick={() => setShowStoryPreview(false)}
                className="brutal-box-sm flex h-8 w-8 items-center justify-center rounded-lg bg-white hover:bg-[#FF4D4D] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {generatedStoryUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={generatedStoryUrl}
                alt="RoastMyCV 9:16 IG Story Verdict Card"
                className="w-full max-w-[270px] rounded-xl border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D]"
              />
            ) : (
              <div className="origin-top scale-[0.75] -mb-[155px]">
                <IgStoryCard roast={roast} />
              </div>
            )}

            <div className="w-full space-y-2 pt-1">
              <button
                type="button"
                onClick={handleDownloadStoryCard}
                disabled={isExportingStory}
                className="brutal-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] px-4 py-2.5 font-mono text-xs font-extrabold uppercase text-[#0D0D0D] disabled:opacity-60"
              >
                {isExportingStory ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                <span>Download Story Card (PNG)</span>
              </button>
              <p className="text-center font-mono text-[10px] text-[#0D0D0D]/65">
                On Instagram in-app browser? Long-press the image above to save
                to Photos.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Simulated Razorpay UPI Checkout Modal (Preview before Step 4/5 integration) */}
      {showDemoCheckout && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0D0D]/80 p-4 backdrop-blur-xs"
          onClick={() => !isVerifyingDemoPay && setShowDemoCheckout(false)}
        >
          <div
            className="brutal-box-lg w-full max-w-md rounded-2xl bg-[#FFFDF5] p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b-2 border-dashed border-[#0D0D0D]/30 pb-3">
              <div>
                <span className="rounded border-2 border-[#0D0D0D] bg-[#FFE500] px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase">
                  Demo Checkout Preview
                </span>
                <h4 className="mt-2 text-lg font-bold">RoastMyCV.in — ATS Fix</h4>
                <p className="font-mono text-xs text-[#0D0D0D]/70">
                  1-Page ATS Rewrite + LinkedIn Cold DM
                </p>
              </div>
              <button
                type="button"
                disabled={isVerifyingDemoPay}
                onClick={() => setShowDemoCheckout(false)}
                className="brutal-box-sm flex h-8 w-8 items-center justify-center rounded-lg bg-white hover:bg-[#FF4D4D] hover:text-white disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="my-4 space-y-3">
              <div className="brutal-box-sm flex items-center justify-between rounded-xl bg-white p-3.5">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="h-5 w-5 text-[#0D0D0D]" />
                  <div>
                    <div className="text-sm font-bold">UPI Intent / Apps</div>
                    <div className="font-mono text-[11px] text-[#0D0D0D]/65">
                      GPay • PhonePe • Paytm • BHIM
                    </div>
                  </div>
                </div>
                <span className="font-mono text-base font-extrabold">₹29</span>
              </div>

              <div className="brutal-box-sm flex items-center gap-3 rounded-xl bg-white p-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 border-[#0D0D0D] bg-[#FFFDF5]">
                  <QrCode className="h-7 w-7 text-[#0D0D0D]" />
                </div>
                <div className="text-xs text-[#0D0D0D]/80">
                  <div className="font-bold text-[#0D0D0D]">
                    Simulated UPI Payment Mode
                  </div>
                  Real Razorpay keys + HMAC verification will replace this modal
                  after Supabase setup.
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSimulateUpiPayment}
              disabled={isVerifyingDemoPay}
              className="brutal-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] px-5 py-3.5 font-mono text-sm font-extrabold uppercase text-[#0D0D0D] disabled:opacity-70"
            >
              {isVerifyingDemoPay ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying UPI Payment...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Simulate ₹29 Payment &amp; Unlock</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Mock Banner */}
      {isMockedNotice && (
        <div className="brutal-box-sm flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFE500] px-4 py-2.5 font-mono text-xs font-bold text-[#0D0D0D]">
          <span>
            SAMPLE CV PREVIEW (MOCKED DATA) • File: {roast.file_name}
          </span>
          <button
            type="button"
            onClick={() => setIsUnlocked((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#0D0D0D] bg-white px-2.5 py-1 text-[11px] font-bold hover:bg-[#C6FF00]"
          >
            {isUnlocked ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                <span>Lock Paywall</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>Preview Unlocked UI</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Floating Toast */}
      {actionToast && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="brutal-box fixed bottom-5 left-1/2 z-50 w-[90%] max-w-md -translate-x-1/2 rounded-xl bg-[#0D0D0D] px-4 py-3 text-center font-mono text-xs font-bold text-[#C6FF00]"
        >
          {actionToast}
        </motion.div>
      )}

      {/* 1. RECRUITER VERDICT CARD */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="brutal-box-lg relative overflow-hidden rounded-2xl bg-white p-5 sm:p-8"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#0D0D0D] bg-[#C6FF00] px-3 py-1 font-mono text-xs font-extrabold uppercase">
              <Award className="h-4 w-4" />
              <span>{roast.persona_badge}</span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-mono text-5xl font-extrabold tracking-tighter sm:text-6xl">
                {roast.score}
              </span>
              <span className="font-mono text-xl font-bold text-[#0D0D0D]/50">
                / 100
              </span>
            </div>
          </div>

          {/* Animated Rubber Stamp */}
          <motion.div
            initial={{ scale: 2.2, opacity: 0, rotate: -18 }}
            animate={{ scale: 1, opacity: 1, rotate: -5 }}
            transition={{
              type: "spring",
              stiffness: 280,
              damping: 16,
              delay: 0.15,
            }}
            className={`self-start rounded-lg border-[3px] px-4 py-2 font-mono text-sm font-extrabold uppercase tracking-wider shadow-[3px_3px_0px_rgba(0,0,0,0.2)] sm:text-base ${
              isLowScore
                ? "border-[#FF4D4D] bg-[#FF4D4D]/10 text-[#FF4D4D]"
                : "border-[#0D0D0D] bg-[#C6FF00] text-[#0D0D0D]"
            }`}
          >
            {roast.verdict_stamp}
          </motion.div>
        </div>

        <p className="mt-5 rounded-xl border-2 border-[#0D0D0D] bg-[#FFFDF5] p-4 text-base font-medium leading-relaxed text-[#0D0D0D] sm:text-lg">
          {roast.brutal_summary}
        </p>

        {/* IG Story & Share Action Row */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-xs text-[#0D0D0D]/70">
            Hurt feelings? Flex the damage on your Close Friends story.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {!isMockedNotice && (
              <button
                type="button"
                onClick={handleCopyLink}
                className="brutal-btn inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 py-2.5 font-mono text-xs font-extrabold uppercase text-[#0D0D0D]"
              >
                {copiedLink ? (
                  <Check className="h-4 w-4 text-[#0D0D0D]" />
                ) : (
                  <Link2 className="h-4 w-4" />
                )}
                <span>{copiedLink ? "Copied" : "Copy Link"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenPreview}
              className="brutal-btn inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 py-2.5 font-mono text-xs font-extrabold uppercase text-[#0D0D0D]"
            >
              <Eye className="h-4 w-4" />
              <span>Preview</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadStoryCard}
              disabled={isExportingStory}
              className="brutal-btn inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D8B4FE] px-4 py-2.5 font-mono text-xs font-extrabold uppercase text-[#0D0D0D] disabled:opacity-60 sm:flex-initial"
            >
              {isExportingStory ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Share2 className="h-4 w-4" />
              )}
              <span>Download Story Card</span>
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </motion.section>

      {/* 2. HR REJECTION RECEIPT (TOP 3 RED FLAGS) */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="brutal-box-lg rounded-2xl bg-white p-5 sm:p-8"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-[#0D0D0D] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="brutal-box-sm flex h-9 w-9 items-center justify-center rounded-lg bg-[#FF4D4D] text-white">
              <Receipt className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-lg font-bold uppercase tracking-tight">
                HR Rejection Receipt
              </h3>
              <p className="font-mono text-[11px] text-[#0D0D0D]/60">
                TOP 3 REASONS RECRUITERS GHOSTED YOU
              </p>
            </div>
          </div>
          <span className="font-mono text-xs font-bold text-[#0D0D0D]/60">
            STATUS: LEFT ON READ
          </span>
        </div>

        <div className="space-y-4">
          {roast.red_flags.map((flag, index) => (
            <div
              key={flag.id}
              className="brutal-box-sm rounded-xl bg-[#FFFDF5] p-4"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertOctagon className="h-4 w-4 shrink-0 text-[#FF4D4D]" />
                  <h4 className="font-bold text-[#0D0D0D]">
                    #{index + 1} {flag.title}
                  </h4>
                </div>
                <span
                  className={`rounded-md border-2 border-[#0D0D0D] px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase ${
                    SEVERITY_STYLES[flag.severity] ?? "bg-[#FFE500]"
                  }`}
                >
                  {flag.severity}
                </span>
              </div>

              <blockquote className="mb-2.5 rounded-lg border border-[#0D0D0D]/20 bg-white px-3 py-2 font-mono text-xs text-[#0D0D0D]/80">
                {flag.quoted_line}
              </blockquote>

              <p className="text-sm font-medium leading-relaxed text-[#0D0D0D]">
                {flag.roast_comment}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between border-t-2 border-dashed border-[#0D0D0D] pt-3 font-mono text-xs font-bold text-[#0D0D0D]/60">
          <span>SUBTOTAL CALLBACKS: 0</span>
          <span>ROAST TAX: ₹0</span>
        </div>
      </motion.section>

      {/* 3. BLURRED ₹29 PAYWALL / UNLOCKED ATS REWRITE */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="brutal-box-lg relative overflow-hidden rounded-2xl bg-white p-5 sm:p-8"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-md border-2 border-[#0D0D0D] bg-[#C6FF00] px-2.5 py-0.5 font-mono text-[11px] font-extrabold uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                <span>ATS-Proof Glow Up</span>
              </div>
              {isUnlocked && (
                <div className="inline-flex items-center gap-1 rounded-md border-2 border-[#0D0D0D] bg-[#A7F3D0] px-2 py-0.5 font-mono text-[11px] font-extrabold uppercase">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Unlocked</span>
                </div>
              )}
            </div>
            <h3 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
              1-Page Recruiter-Approved ATS Rewrite + Cold Referral DM
            </h3>
          </div>
        </div>

        {isUnlocked && (
          <div className="mb-5 rounded-xl border-2 border-[#0D0D0D] bg-[#FFFDF5] p-3">
            <div className="mb-2 font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#0D0D0D]/70">
              Export Your Fixed Resume
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadLatex}
                className="brutal-btn inline-flex items-center gap-1.5 rounded-xl bg-[#C6FF00] px-3.5 py-2 font-mono text-xs font-extrabold uppercase text-[#0D0D0D]"
              >
                <FileCode2 className="h-4 w-4" />
                <span>Download .tex (LaTeX)</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadMarkdown}
                className="brutal-btn inline-flex items-center gap-1.5 rounded-xl bg-[#FFE500] px-3.5 py-2 font-mono text-xs font-extrabold uppercase text-[#0D0D0D]"
              >
                <FileText className="h-4 w-4" />
                <span>Download .md</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadAtsPdf}
                disabled={isExportingAtsPdf}
                className="brutal-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 font-mono text-xs font-extrabold uppercase text-[#0D0D0D] disabled:opacity-60"
              >
                {isExportingAtsPdf ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileDown className="h-4 w-4" />
                )}
                <span>
                  {isExportingAtsPdf ? "Generating..." : "Download PDF"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleCopyFormat("tex")}
                className="brutal-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 font-mono text-xs font-bold uppercase text-[#0D0D0D]"
              >
                {copiedFormat === "tex" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Code2 className="h-3.5 w-3.5" />
                )}
                <span>{copiedFormat === "tex" ? "Copied .tex" : "Copy LaTeX"}</span>
              </button>

              <button
                type="button"
                onClick={() => handleCopyFormat("md")}
                className="brutal-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 font-mono text-xs font-bold uppercase text-[#0D0D0D]"
              >
                {copiedFormat === "md" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedFormat === "md" ? "Copied .md" : "Copy .md"}</span>
              </button>
            </div>
          </div>
        )}

        {/* Content Wrapper (Blurred when locked) */}
        <div className="relative">
          <div
            className={`space-y-5 transition-all duration-300 ${
              isUnlocked
                ? "select-text blur-none"
                : "pointer-events-none select-none blur-[6px]"
            }`}
          >
            {/* 1-Page ATS Resume Preview */}
            <div className="rounded-xl border-2 border-[#0D0D0D] bg-[#FFFDF5] p-4 font-sans sm:p-6">
              <div className="border-b-2 border-[#0D0D0D] pb-3 text-center">
                <h4 className="text-lg font-extrabold tracking-wide uppercase">
                  {roast.ats_rewrite.full_name}
                </h4>
                <p className="mt-1 font-mono text-[11px] text-[#0D0D0D]/75">
                  {roast.ats_rewrite.contact_line}
                </p>
              </div>

              <div className="mt-4 space-y-4 text-sm">
                {roast.ats_rewrite.summary && (
                  <div>
                    <h5 className="border-b border-[#0D0D0D] font-mono text-xs font-extrabold uppercase tracking-wider">
                      Summary
                    </h5>
                    <p className="mt-1.5 text-xs leading-relaxed sm:text-sm">
                      {roast.ats_rewrite.summary}
                    </p>
                  </div>
                )}

                {roast.ats_rewrite.education?.length > 0 && (
                  <div>
                    <h5 className="border-b border-[#0D0D0D] font-mono text-xs font-extrabold uppercase tracking-wider">
                      Education
                    </h5>
                    <div className="mt-2 space-y-1.5">
                      {roast.ats_rewrite.education.map((edu, i) => (
                        <div
                          key={i}
                          className="flex flex-wrap items-baseline justify-between gap-1 text-xs sm:text-sm"
                        >
                          <div>
                            <span className="font-bold">{edu.institution}</span>
                            <span> — {edu.degree}</span>
                          </div>
                          <div className="font-mono text-[11px] text-[#0D0D0D]/75">
                            {edu.duration} • {edu.score}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {roast.ats_rewrite.experience?.length > 0 && (
                  <div>
                    <h5 className="border-b border-[#0D0D0D] font-mono text-xs font-extrabold uppercase tracking-wider">
                      Experience
                    </h5>
                    {roast.ats_rewrite.experience.map((exp, i) => (
                      <div key={i} className="mt-2 space-y-1">
                        <div className="flex flex-wrap justify-between gap-1 font-bold">
                          <span>
                            {exp.role} — {exp.company}
                          </span>
                          <span className="font-mono text-xs">
                            {exp.duration}
                            {exp.location ? ` • ${exp.location}` : ""}
                          </span>
                        </div>
                        <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed sm:text-sm">
                          {exp.bullets.map((b, bi) => (
                            <li key={bi}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                {roast.ats_rewrite.projects?.length > 0 && (
                  <div>
                    <h5 className="border-b border-[#0D0D0D] font-mono text-xs font-extrabold uppercase tracking-wider">
                      Projects (Quantified)
                    </h5>
                    {roast.ats_rewrite.projects.map((proj, i) => (
                      <div key={i} className="mt-2 space-y-1">
                        <div className="flex flex-wrap justify-between gap-1 font-bold">
                          <span>{proj.name}</span>
                          <span className="font-mono text-[11px] text-[#0D0D0D]/70">
                            {proj.tech_stack}
                          </span>
                        </div>
                        <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed sm:text-sm">
                          {proj.bullets.map((b, bi) => (
                            <li key={bi}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                {roast.ats_rewrite.skills?.length > 0 && (
                  <div>
                    <h5 className="border-b border-[#0D0D0D] font-mono text-xs font-extrabold uppercase tracking-wider">
                      Technical Skills
                    </h5>
                    <div className="mt-2 space-y-1 text-xs sm:text-sm">
                      {roast.ats_rewrite.skills.map((sk, i) => (
                        <p key={i}>
                          <span className="font-bold">{sk.category}: </span>
                          <span>{sk.items}</span>
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* LinkedIn Referral Cold DM */}
            <div className="rounded-xl border-2 border-[#0D0D0D] bg-[#FFFDF5] p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MessageSquareText className="h-4 w-4 text-[#0D0D0D]" />
                  <h4 className="font-mono text-xs font-extrabold uppercase tracking-wider">
                    Copy-Paste LinkedIn Referral Cold DM
                  </h4>
                </div>
                {isUnlocked && (
                  <button
                    type="button"
                    onClick={handleCopyDm}
                    className="brutal-btn inline-flex items-center gap-1.5 rounded-lg bg-[#C6FF00] px-3 py-1 font-mono text-xs font-bold"
                  >
                    {copiedDm ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy DM</span>
                      </>
                    )}
                  </button>
                )}
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#0D0D0D] sm:text-sm">
                {roast.referral_dm}
              </pre>
            </div>
          </div>

          {/* Paywall Overlay */}
          {!isUnlocked && (
            <div className="absolute inset-0 flex items-center justify-center p-3 sm:p-6">
              <div className="brutal-box-lg w-full max-w-md rounded-2xl bg-[#FFFDF5] p-5 text-center sm:p-6">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#0D0D0D] bg-[#FFE500]">
                  <Lock className="h-6 w-6 text-[#0D0D0D]" />
                </div>

                <h4 className="text-lg font-bold tracking-tight sm:text-xl">
                  Stop getting auto-rejected by Workday.
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[#0D0D0D]/80 sm:text-sm">
                  Unlock your full{" "}
                  <strong>1-page single-column ATS rewrite</strong>,
                  quantified bullets &amp; custom{" "}
                  <strong>LinkedIn referral DM</strong>.
                </p>

                <ul className="my-4 space-y-1.5 text-left font-mono text-xs">
                  <li className="flex items-center gap-2">
                    <span className="inline-block h-2 w-2 bg-[#0D0D0D]" />
                    <span>Export as LaTeX (.tex), Markdown (.md) &amp; PDF</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="inline-block h-2 w-2 bg-[#0D0D0D]" />
                    <span>Rewritten project bullets with real metrics</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="inline-block h-2 w-2 bg-[#0D0D0D]" />
                    <span>Tailored LinkedIn referral DM that gets replies</span>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={handleStartPayment}
                  disabled={isStartingPayment}
                  className="brutal-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6FF00] px-5 py-3.5 text-base font-extrabold text-[#0D0D0D] disabled:opacity-70"
                >
                  {isStartingPayment ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Opening UPI Checkout...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="h-5 w-5 fill-[#0D0D0D]" />
                      <span>Fix My Life (₹29)</span>
                    </>
                  )}
                </button>

                <p className="mt-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0D0D0D]/60">
                  Instant UPI • GPay • PhonePe • Paytm • Razorpay Secured
                </p>
              </div>
            </div>
          )}
        </div>
      </motion.section>
    </div>
  );
}
