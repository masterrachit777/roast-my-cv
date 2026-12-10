import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import type { GeneratedRoastPayload } from "@/lib/roastEngine";
import type { AtsRewrite, RedFlag, RoastResult } from "@/types/roast";

interface RoastJsonColumn {
  file_name?: string;
  score: number;
  verdict_stamp: string;
  persona_badge: string;
  brutal_summary: string;
  red_flags: RedFlag[];
}

interface RewriteJsonColumn {
  ats_rewrite: AtsRewrite;
  referral_dm: string;
}

interface RoastDbRow {
  id: string;
  file_name: string | null;
  raw_text: string;
  roast_json: RoastJsonColumn;
  rewrite_json: RewriteJsonColumn;
  is_paid: boolean;
  razorpay_order_id: string | null;
  created_at: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function mapRowToRoastResult(row: RoastDbRow): RoastResult {
  return {
    id: row.id,
    file_name: row.file_name || row.roast_json.file_name || "resume.pdf",
    score: row.roast_json.score,
    verdict_stamp: row.roast_json.verdict_stamp,
    persona_badge: row.roast_json.persona_badge,
    brutal_summary: row.roast_json.brutal_summary,
    red_flags: row.roast_json.red_flags ?? [],
    ats_rewrite: row.rewrite_json.ats_rewrite,
    referral_dm: row.rewrite_json.referral_dm,
    is_paid: Boolean(row.is_paid),
    created_at: row.created_at,
  };
}

export async function saveRoastToDb(params: {
  fileName: string;
  rawText: string;
  aiRoast: GeneratedRoastPayload;
}): Promise<RoastResult> {
  const supabase = getSupabaseAdmin();

  const roastJson: RoastJsonColumn = {
    file_name: params.fileName,
    score: params.aiRoast.score,
    verdict_stamp: params.aiRoast.verdict_stamp,
    persona_badge: params.aiRoast.persona_badge,
    brutal_summary: params.aiRoast.brutal_summary,
    red_flags: params.aiRoast.red_flags,
  };

  const rewriteJson: RewriteJsonColumn = {
    ats_rewrite: params.aiRoast.ats_rewrite,
    referral_dm: params.aiRoast.referral_dm,
  };

  const { data, error } = await supabase
    .from("roasts")
    .insert({
      file_name: params.fileName,
      raw_text: params.rawText,
      roast_json: roastJson,
      rewrite_json: rewriteJson,
      is_paid: false,
    })
    .select(
      "id, file_name, raw_text, roast_json, rewrite_json, is_paid, razorpay_order_id, created_at"
    )
    .single();

  if (error || !data) {
    throw new Error(
      `SUPABASE_INSERT_ERROR: ${error?.message || "No data returned"}`
    );
  }

  return mapRowToRoastResult(data as RoastDbRow);
}

export async function getRoastByIdFromDb(
  id: string
): Promise<RoastResult | null> {
  if (!UUID_REGEX.test(id)) {
    return null;
  }

  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("roasts")
    .select(
      "id, file_name, raw_text, roast_json, rewrite_json, is_paid, razorpay_order_id, created_at"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`SUPABASE_SELECT_ERROR: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  return mapRowToRoastResult(data as RoastDbRow);
}

export async function getRoastPaymentStateById(id: string): Promise<{
  id: string;
  is_paid: boolean;
  razorpay_order_id: string | null;
} | null> {
  if (!UUID_REGEX.test(id)) {
    return null;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("roasts")
    .select("id, is_paid, razorpay_order_id")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`SUPABASE_SELECT_ERROR: ${error.message}`);
  }

  return data
    ? {
        id: data.id,
        is_paid: Boolean(data.is_paid),
        razorpay_order_id: data.razorpay_order_id ?? null,
      }
    : null;
}

export async function setRoastRazorpayOrderId(
  id: string,
  orderId: string
): Promise<void> {
  if (!UUID_REGEX.test(id)) {
    throw new Error("INVALID_ROAST_ID");
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("roasts")
    .update({ razorpay_order_id: orderId })
    .eq("id", id);

  if (error) {
    throw new Error(`SUPABASE_UPDATE_ERROR: ${error.message}`);
  }
}

export async function markRoastPaidByIdAndOrder(
  id: string,
  orderId: string
): Promise<boolean> {
  if (!UUID_REGEX.test(id)) {
    return false;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("roasts")
    .update({ is_paid: true })
    .eq("id", id)
    .eq("razorpay_order_id", orderId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`SUPABASE_UPDATE_ERROR: ${error.message}`);
  }

  return Boolean(data);
}

export async function markRoastPaidFromWebhook(params: {
  orderId: string;
  roastId?: string;
}): Promise<boolean> {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("roasts")
    .update({ is_paid: true })
    .eq("razorpay_order_id", params.orderId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`SUPABASE_UPDATE_ERROR: ${error.message}`);
  }

  if (data) return true;

  if (params.roastId && UUID_REGEX.test(params.roastId)) {
    const { data: fallbackData, error: fallbackError } = await supabase
      .from("roasts")
      .update({ is_paid: true, razorpay_order_id: params.orderId })
      .eq("id", params.roastId)
      .select("id")
      .maybeSingle();

    if (fallbackError) {
      throw new Error(`SUPABASE_UPDATE_ERROR: ${fallbackError.message}`);
    }
    return Boolean(fallbackData);
  }

  return false;
}
