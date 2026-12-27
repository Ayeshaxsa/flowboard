
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import DashboardHeader from "@/components/DashboardHeader";
import CreateProject from "@/components/CreateProject";
import ProjectFilters from "@/components/ProjectFilters";
import AnalyticsCards from "@/components/AnalyticsCards";

export default async function DashboardContent() {
  await connection();

  const supabase = await createClient();

  const { data: claims, error: authError } =
    await supabase.auth.getClaims();

  if (authError || !claims?.claims?.sub) {
    redirect("/login");
  }

  const userId = claims.claims.sub;

  const { data: memberships, error } = await supabase
    .from("project_members")
    .select("project_id")
    .eq("user_id", userId);

  if (error) throw new Error("Unable to load memberships");

  const projectIds = memberships.map((m) => m.project_id);

  const [projectsResult, tasksResult] = await Promise.all([
    projectIds.length
      ? supabase
          .from("projects")
          .select("id, name, description")
          .in("id", projectIds)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),

    supabase
      .from("tasks")
      .select("id, status")
      .in("project_id", projectIds.length ? projectIds : ["00000000-0000-0000-0000-000000000000"]),
  ]);

  if (projectsResult.error || tasksResult.error) {
    throw new Error("Unable to load dashboard");
  }

  const projects = projectsResult.data || [];
  const tasks = tasksResult.data || [];

  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <DashboardHeader />

      <div className="max-w-7xl mx-auto p-6 md:p-10 space-y-10">
        <section>
          <p className="text-blue-400 text-sm font-medium">
            WORKSPACE OVERVIEW
          </p>
          <h1 className="text-4xl font-bold mt-2">Dashboard</h1>
          <p className="text-gray-400 mt-2">
            Welcome back! Here's what's happening.
          </p>
        </section>

        <AnalyticsCards projects={projects.length} tasks={tasks} />

        <section className="bg-gray-900 border border-gray-800 p-6 rounded-xl">
          <h2 className="text-xl font-bold mb-5">Create a new project</h2>
          <CreateProject />
        </section>

        <section className="space-y-5">
          <h2 className="text-2xl font-bold">Your Projects & Shared Projects</h2>
          <ProjectFilters projects={projects} />
        </section>
      </div>
    </main>
  );
}
