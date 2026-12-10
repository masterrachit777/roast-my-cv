import Link from "next/link";
import { FileQuestion, Flame } from "lucide-react";
import { MarqueeTicker } from "@/components/MarqueeTicker";
import { Navbar } from "@/components/Navbar";

export default function RoastNotFoundPage() {
  return (
    <div className="bg-dot-grid flex min-h-screen flex-col">
      <Navbar hasResult={true} />
      <MarqueeTicker />

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-12">
        <div className="brutal-box-lg w-full max-w-md rounded-2xl bg-white p-6 text-center sm:p-8">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#0D0D0D] bg-[#FF4D4D] text-white">
            <FileQuestion className="h-7 w-7" />
          </div>
          <span className="rounded-md border-2 border-[#0D0D0D] bg-[#FFE500] px-2.5 py-0.5 font-mono text-xs font-extrabold uppercase">
            404 • Roast Ghosted
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight">
            This roast link doesn&apos;t exist.
          </h1>
          <p className="mt-2 text-sm text-[#0D0D0D]/75">
            Even our database rejected this URL. Drop a fresh PDF to get your
            own brutal verdict.
          </p>
          <Link
            href="/"
            className="brutal-btn mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6FF00] px-5 py-3 font-mono text-xs font-extrabold uppercase text-[#0D0D0D]"
          >
            <Flame className="h-4 w-4" />
            <span>Roast My Resume</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
