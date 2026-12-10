import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarqueeTicker } from "@/components/MarqueeTicker";
import { Navbar } from "@/components/Navbar";
import { RoastPageMountReset } from "@/components/RoastPageMountReset";
import { RoastResultsView } from "@/components/RoastResultsView";
import { getRoastByIdFromDb } from "@/lib/roastsRepo";

export const metadata: Metadata = {
  title: "Resume Roast Verdict",
  description:
    "View this brutal Indian AI recruiter verdict, top 3 red flags, and 1-page ATS rewrite.",
  openGraph: {
    title: "Resume Roast Verdict | RoastMyCV.in",
    description:
      "See the brutal recruiter score, top 3 red flags, and 1-page ATS glow-up.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Resume Roast Verdict | RoastMyCV.in",
    description:
      "See the brutal recruiter score, top 3 red flags, and 1-page ATS glow-up.",
  },
};

function RoastDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-16">
      <div className="brutal-box-lg animate-pulse rounded-2xl bg-white p-6 sm:p-8">
        <div className="h-6 w-40 rounded-full bg-[#C6FF00]/60" />
        <div className="mt-4 h-14 w-32 rounded-xl bg-[#0D0D0D]/10" />
        <div className="mt-5 h-24 w-full rounded-xl bg-[#0D0D0D]/10" />
      </div>
      <div className="brutal-box-lg animate-pulse rounded-2xl bg-white p-6 sm:p-8">
        <div className="h-6 w-52 rounded bg-[#0D0D0D]/10" />
        <div className="mt-4 space-y-3">
          <div className="h-24 w-full rounded-xl bg-[#0D0D0D]/10" />
          <div className="h-24 w-full rounded-xl bg-[#0D0D0D]/10" />
        </div>
      </div>
    </div>
  );
}

async function RoastDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const roast = await getRoastByIdFromDb(id);

  if (!roast) {
    notFound();
  }

  return <RoastResultsView roast={roast} isMockedNotice={false} />;
}

export default function RoastByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="bg-dot-grid flex min-h-screen flex-col">
      <RoastPageMountReset />
      <Navbar hasResult={true} />
      <MarqueeTicker />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Suspense fallback={<RoastDetailSkeleton />}>
          <RoastDetailLoader params={params} />
        </Suspense>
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
