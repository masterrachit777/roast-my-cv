import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpayClient";
import { markRoastPaidFromWebhook } from "@/lib/roastsRepo";
import { isSupabaseConfigured } from "@/lib/supabaseAdmin";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        notes?: Record<string, string>;
      };
    };
    order?: {
      entity?: {
        id?: string;
        notes?: Record<string, string>;
      };
    };
  };
}

export async function POST(request: Request) {
  try {
    if (!process.env.RAZORPAY_WEBHOOK_SECRET?.trim()) {
      return NextResponse.json(
        { error: "RAZORPAY_WEBHOOK_SECRET is not configured." },
        { status: 503 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase is not configured." },
        { status: 503 }
      );
    }

    const signature = request.headers.get("x-razorpay-signature")?.trim();
    if (!signature) {
      return NextResponse.json(
        { error: "Missing x-razorpay-signature header." },
        { status: 400 }
      );
    }

    const rawBody = await request.text();
    const isValid = verifyRazorpayWebhookSignature({ rawBody, signature });

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 400 }
      );
    }

    const parsed = JSON.parse(rawBody) as RazorpayWebhookPayload;
    const event = parsed.event;

    if (event === "payment.captured" || event === "order.paid") {
      const paymentEntity = parsed.payload?.payment?.entity;
      const orderEntity = parsed.payload?.order?.entity;
      const orderId = paymentEntity?.order_id || orderEntity?.id;
      const roastId =
        paymentEntity?.notes?.roastId || orderEntity?.notes?.roastId;

      if (orderId) {
        await markRoastPaidFromWebhook({ orderId, roastId });
      }
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("POST /api/webhooks/razorpay error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
