
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const { data: claims, error: authError } =
      await supabase.auth.getClaims();

    if (authError || !claims?.claims?.sub) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = claims.claims.sub;

    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const projectId = String(body.projectId || "");

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^[0-9a-f-]{36}$/i.test(projectId)
    ) {
      return NextResponse.json(
        { error: "Invalid email or project" },
        { status: 400 }
      );
    }

    const { data: project } = await supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq("user_id", userId)
      .maybeSingle();

    if (!project) {
      return NextResponse.json(
        { error: "Only the project owner can invite members" },
        { status: 403 }
      );
    }

    const admin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const { data: invitation, error } =
      await admin.auth.admin.inviteUserByEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/dashboard`,
      });

    if (error || !invitation.user) {
      return NextResponse.json(
        { error: error?.message || "Invitation failed" },
        { status: 400 }
      );
    }

    const { error: memberError } = await admin
      .from("project_members")
      .upsert(
        {
          project_id: projectId,
          user_id: invitation.user.id,
          role: "member",
        },
        { onConflict: "project_id,user_id" }
      );

    if (memberError) {
      return NextResponse.json(
        { error: "Invitation sent, but membership setup failed. Please retry." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Invitation sent!",
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
