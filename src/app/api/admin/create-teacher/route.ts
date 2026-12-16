import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: "Supabase is not configured on this deployment (missing environment variables)." }, { status: 503 });
    }
    if (!rateLimit(req, "admin", 8)) {
      return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
    }
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if ((profile as any)?.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });

    const { email, password, full_name, role } = await req.json();
    if (!email || !password || !full_name) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const admin = createAdminClient();
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name } });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    // Upsert profile with requested role (trigger may have created teacher profile)
    const { error: pErr } = await admin.from("profiles").upsert({ id: data.user.id, email, full_name, role: role === "admin" ? "admin" : "teacher" });
    if (pErr) return NextResponse.json({ error: pErr.message }, { status: 400 });

    return NextResponse.json({ ok: true, id: data.user.id });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "Server error" }, { status: 500 });
  }
}
