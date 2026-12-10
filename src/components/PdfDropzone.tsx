"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { FileUp, FileText, Sparkles, AlertTriangle, Zap } from "lucide-react";
import { MOCK_ROAST_PRESETS, type SampleResumePreset } from "@/data/mockRoasts";

interface PdfDropzoneProps {
  onFileSelected: (file: File) => void;
  onPresetSelected: (preset: SampleResumePreset) => void;
}

const MAX_BYTES = 5 * 1024 * 1024;

export function PdfDropzone({ onFileSelected, onPresetSelected }: PdfDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const validateAndEmit = (file: File | undefined | null) => {
    if (!file) return;
    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setErrorMsg("PDF only, bro. Don't upload a Canva PNG or .docx screenshot.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setErrorMsg("File > 5MB?! Bro wrote a whole Mahabharata. Keep it under 5MB.");
      return;
    }
    setErrorMsg(null);
    onFileSelected(file);
  };

  return (
    <div className="w-full space-y-5">
      <motion.div
        whileHover={{ y: -2 }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          validateAndEmit(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`brutal-box-lg relative cursor-pointer rounded-2xl p-6 text-center transition-colors sm:p-10 ${
          isDragging ? "bg-[#C6FF00]" : "bg-white hover:bg-[#FFF9D6]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            validateAndEmit(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        {/* Corner Sticker */}
        <div className="brutal-box-sm absolute -top-3.5 right-4 rotate-2 rounded-md bg-[#FFE500] px-2.5 py-0.5 font-mono text-[11px] font-extrabold uppercase text-[#0D0D0D]">
          Zero Login • PDF ≤ 5MB
        </div>

        <div className="mx-auto flex max-w-md flex-col items-center gap-4">
          <div
            className={`brutal-box flex h-16 w-16 items-center justify-center rounded-2xl transition-transform ${
              isDragging ? "scale-110 bg-[#FF4D4D]" : "bg-[#C6FF00]"
            }`}
          >
            <FileUp className="h-8 w-8 text-[#0D0D0D]" strokeWidth={2.5} />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold leading-snug tracking-tight sm:text-2xl">
              Drop your PDF here.
              <br />
              <span className="text-[#FF4D4D]">
                Don&apos;t worry, HR already rejected it anyway.
              </span>
            </h2>
            <p className="font-mono text-xs text-[#0D0D0D]/70 sm:text-sm">
              Tap to pick a PDF from your phone or drag &amp; drop here.
            </p>
          </div>

          <span className="brutal-btn inline-flex items-center gap-2 rounded-xl bg-[#0D0D0D] px-6 py-3 font-mono text-sm font-bold uppercase tracking-wide text-[#C6FF00]">
            <Zap className="h-4 w-4 fill-[#C6FF00]" />
            <span>Roast My Resume Free</span>
          </span>
        </div>
      </motion.div>

      {errorMsg && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="brutal-box-sm flex items-center gap-2.5 rounded-xl bg-[#FF4D4D] px-4 py-3 font-mono text-xs font-bold text-white sm:text-sm"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </motion.div>
      )}

      {/* Quick Demo Presets for instant testing */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0D0D0D]/70">
          <Sparkles className="h-3.5 w-3.5 text-[#FF4D4D]" />
          <span>No PDF handy? Test the vibe with a sample Indian CV:</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {MOCK_ROAST_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              onClick={() => onPresetSelected(preset)}
              className="brutal-btn flex items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 text-left hover:bg-[#C6FF00]"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-[#0D0D0D]">
                  {preset.label}
                </div>
                <div className="truncate font-mono text-[11px] text-[#0D0D0D]/70">
                  {preset.tag}
                </div>
              </div>
              <FileText className="h-4 w-4 shrink-0 text-[#0D0D0D]" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
