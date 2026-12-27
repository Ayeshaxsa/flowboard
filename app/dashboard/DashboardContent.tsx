import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import LogoutButton from "@/components/LogoutButton";
import CreateProject from "@/components/CreateProject";
import ProjectList from "@/components/ProjectList";

export default async function DashboardContent() {
  await connection();

  const supabase = await createClient();

  const { data: claims, error: authError } =
    await supabase.auth.getClaims();

  if (authError || !claims?.claims?.sub) {
    redirect("/login");
  }

  const { data: projects, error } = await supabase
    .from("projects")
    .select("id, name, description")
    .eq("user_id", claims.claims.sub)
    .order("created_at", { ascending: false });

  if (error) {
  console.error("Projects loading error:", error);
  throw new Error(
    `Unable to load projects: ${error.message}`
  );
}

  return (
    <main className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold">FlowBoard 🚀</h1>
            <p className="text-gray-400">Manage your projects</p>
          </div>
          <LogoutButton />
        </div>

        <section className="mt-10 bg-gray-900 p-6 rounded-xl">
          <h2 className="text-xl font-bold mb-4">New Project</h2>
          <CreateProject />
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold mb-5">Your Projects</h2>
          <ProjectList projects={projects || []} />
        </section>
      </div>
    </main>
  );
}