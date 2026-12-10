import { NextResponse } from "next/server";
import { extractStructuredResumeText } from "@/lib/pdfExtract";
import { checkRoastRateLimit, getClientIp } from "@/lib/rateLimit";
import { generateResumeRoast } from "@/lib/roastEngine";
import { saveRoastToDb } from "@/lib/roastsRepo";
import { isSupabaseConfigured } from "@/lib/supabaseAdmin";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB

function mapApiError(error: unknown): { message: string; status: number } {
  if (error instanceof Error) {
    if (error.message === "MISSING_GEMINI_API_KEY") {
      return {
        message:
          "GEMINI_API_KEY is missing in .env.local. Paste your Gemini API key and restart the dev server.",
        status: 503,
      };
    }
    if (error.message === "MISSING_SUPABASE_ENV") {
      return {
        message:
          "Supabase env vars are missing in .env.local. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
        status: 503,
      };
    }
    if (error.message.startsWith("SUPABASE_INSERT_ERROR")) {
      return {
        message:
          "Generated roast, but failed saving to Supabase. Verify your `roasts` table schema and service role key.",
        status: 500,
      };
    }
    if (error.message.startsWith("MODEL_TIMEOUT_")) {
      return {
        message:
          "AI recruiter took too long to respond (high Gemini demand). Please retry in a few seconds.",
        status: 504,
      };
    }
  }

  const status = (error as { status?: number })?.status;
  if (status === 401 || status === 403) {
    return {
      message:
        "Your GEMINI_API_KEY was rejected by Google AI (401/403). Double-check the key in .env.local.",
      status: 401,
    };
  }
  if (status === 429) {
    return {
      message:
        "Gemini API rate limit / quota exceeded (429). Wait a few seconds and retry.",
      status: 429,
    };
  }
  if (status === 503) {
    return {
      message:
        "Gemini servers are momentarily overloaded (503). Retry in a few seconds.",
      status: 503,
    };
  }

  return {
    message:
      "Failed to roast this resume right now. Check your API keys or try another PDF.",
    status: 500,
  };
}

export async function POST(request: Request) {
  const wantsStream = request.headers
    .get("accept")
    ?.includes("application/x-ndjson");

  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRoastRateLimit(clientIp);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `Slow down, bro — max 5 roasts per 10 mins. Retry in ${rateCheck.retryAfterSeconds}s.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    if (!process.env.GEMINI_API_KEY?.trim()) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is missing in .env.local. Paste your Gemini API key in .env.local and restart the server.",
        },
        { status: 503 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase keys are missing in .env.local. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
        },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const uploaded = formData.get("file");

    if (!(uploaded instanceof File)) {
      return NextResponse.json(
        { error: "No PDF file found in request." },
        { status: 400 }
      );
    }

    const isPdf =
      uploaded.type === "application/pdf" ||
      uploaded.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      return NextResponse.json(
        { error: "PDF only, bro. Don't upload images or Word docs." },
        { status: 400 }
      );
    }

    if (uploaded.size === 0) {
      return NextResponse.json(
        { error: "This PDF is 0 bytes. Literally blank like a fresher's git log." },
        { status: 400 }
      );
    }

    if (uploaded.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "PDF exceeds 5MB limit. Compress it before HR blocks your email." },
        { status: 413 }
      );
    }

    const arrayBuffer = await uploaded.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    if (!wantsStream) {
      const { text, totalPages } = await extractStructuredResumeText(bytes);
      const readableCount = text.replace(/\s+/g, "").length;

      if (readableCount < 50) {
        return NextResponse.json(
          {
            error:
              "Could not extract selectable text from this PDF (likely a scanned image or flattened Canva export). Export a text-based PDF and retry.",
          },
          { status: 400 }
        );
      }

      const aiRoast = await generateResumeRoast(
        `${text}\n\n[Metadata: ${totalPages} page(s)]`,
        uploaded.name
      );

      const savedRoast = await saveRoastToDb({
        fileName: uploaded.name,
        rawText: text,
        aiRoast,
      });

      return NextResponse.json({ roast: savedRoast }, { status: 200 });
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (payload: Record<string, unknown>) => {
          controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
        };

        try {
          send({
            type: "progress",
            progress: 22,
            stageLabel: "PDF received. Extracting layout-aware text...",
          });

          const { text, totalPages } = await extractStructuredResumeText(bytes);
          const readableCount = text.replace(/\s+/g, "").length;

          if (readableCount < 50) {
            send({
              type: "error",
              error:
                "Could not extract selectable text from this PDF (likely a scanned image or flattened Canva export). Export a text-based PDF and retry.",
            });
            controller.close();
            return;
          }

          send({
            type: "progress",
            progress: 38,
            stageLabel: `Extracted ${totalPages} page${totalPages === 1 ? "" : "s"}. AI recruiter reviewing...`,
          });

          const aiRoast = await generateResumeRoast(
            `${text}\n\n[Metadata: ${totalPages} page(s)]`,
            uploaded.name
          );

          send({
            type: "progress",
            progress: 94,
            stageLabel: "Saving shareable roast link...",
          });

          const savedRoast = await saveRoastToDb({
            fileName: uploaded.name,
            rawText: text,
            aiRoast,
          });

          send({
            type: "progress",
            progress: 100,
            stageLabel: "Roast complete!",
          });
          send({ type: "result", roast: savedRoast });
          controller.close();
        } catch (err) {
          console.error("POST /api/roast stream error:", err);
          const mapped = mapApiError(err);
          send({ type: "error", error: mapped.message });
          controller.close();
        }
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error) {
    console.error("POST /api/roast error:", error);
    const mapped = mapApiError(error);
    return NextResponse.json({ error: mapped.message }, { status: mapped.status });
  }
}
