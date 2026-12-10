import { NextResponse } from "next/server";
import {
  getRazorpayClient,
  isRazorpayConfigured,
  ROAST_UNLOCK_AMOUNT_PAISE,
} from "@/lib/razorpayClient";
import {
  getRoastPaymentStateById,
  setRoastRazorpayOrderId,
} from "@/lib/roastsRepo";
import { isSupabaseConfigured } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          error:
            "Razorpay keys are not configured in .env.local (NEXT_PUBLIC_RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET).",
        },
        { status: 503 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase is not configured in .env.local." },
        { status: 503 }
      );
    }

    const body = (await request.json()) as { roastId?: unknown };
    const roastId =
      typeof body.roastId === "string" ? body.roastId.trim() : "";

    if (!roastId) {
      return NextResponse.json(
        { error: "roastId is required." },
        { status: 400 }
      );
    }

    const roastState = await getRoastPaymentStateById(roastId);
    if (!roastState) {
      return NextResponse.json(
        { error: "Roast record not found." },
        { status: 404 }
      );
    }

    if (roastState.is_paid) {
      return NextResponse.json({ alreadyPaid: true }, { status: 200 });
    }

    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: ROAST_UNLOCK_AMOUNT_PAISE,
      currency: "INR",
      receipt: `rcpt_${roastId.replace(/-/g, "").slice(0, 30)}`,
      notes: {
        roastId,
      },
    });

    await setRoastRazorpayOrderId(roastId, order.id);

    return NextResponse.json(
      {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/create-order error:", error);
    return NextResponse.json(
      {
        error:
          "Failed to create Razorpay order. Double-check your Razorpay Test Mode keys.",
      },
      { status: 500 }
    );
  }
}
