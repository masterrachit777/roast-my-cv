import { NextResponse } from "next/server";
import {
  isRazorpayConfigured,
  verifyRazorpayPaymentSignature,
} from "@/lib/razorpayClient";
import { markRoastPaidByIdAndOrder } from "@/lib/roastsRepo";
import { isSupabaseConfigured } from "@/lib/supabaseAdmin";

interface VerifyPaymentBody {
  roastId?: unknown;
  razorpay_order_id?: unknown;
  razorpay_payment_id?: unknown;
  razorpay_signature?: unknown;
}

export async function POST(request: Request) {
  try {
    if (!isRazorpayConfigured() || !isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Server payment or database configuration is missing." },
        { status: 503 }
      );
    }

    const body = (await request.json()) as VerifyPaymentBody;
    const roastId =
      typeof body.roastId === "string" ? body.roastId.trim() : "";
    const orderId =
      typeof body.razorpay_order_id === "string"
        ? body.razorpay_order_id.trim()
        : "";
    const paymentId =
      typeof body.razorpay_payment_id === "string"
        ? body.razorpay_payment_id.trim()
        : "";
    const signature =
      typeof body.razorpay_signature === "string"
        ? body.razorpay_signature.trim()
        : "";

    if (!roastId || !orderId || !paymentId || !signature) {
      return NextResponse.json(
        { error: "Missing required Razorpay payment verification fields." },
        { status: 400 }
      );
    }

    const isValid = verifyRazorpayPaymentSignature({
      orderId,
      paymentId,
      signature,
    });

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid Razorpay payment signature." },
        { status: 400 }
      );
    }

    const updated = await markRoastPaidByIdAndOrder(roastId, orderId);
    if (!updated) {
      return NextResponse.json(
        { error: "Roast/order mismatch — could not verify unlock." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { verified: true, is_paid: true },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/verify-payment error:", error);
    return NextResponse.json(
      { error: "Failed to verify payment right now." },
      { status: 500 }
    );
  }
}
