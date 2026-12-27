import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TaskBoard from "@/components/TaskBoard";
import Link from "next/link";

export default async function ProjectContent({
  projectId,
}: {
  projectId: string;
}) {
  await connection();

  const supabase = await createClient();

  const { data: claims, error: authError } =
    await supabase.auth.getClaims();

  if (authError || !claims?.claims?.sub) {
    redirect("/login");
  }

  const userId = claims.claims.sub;

  const { data: project } = await supabase
    .from("projects")
    .select("id, name, description")
    .eq("id", projectId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!project) notFound();

  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("project_id", projectId)
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error("Unable to load tasks");
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-7xl mx-auto">
        <Link href="/dashboard" className="text-blue-400">
          ← Back to Dashboard
        </Link>

        <h1 className="text-4xl font-bold mt-6">{project.name}</h1>

        <p className="text-gray-400 mt-2">
          {project.description}
        </p>

        <div className="mt-10">
          <TaskBoard
            projectId={projectId}
            initialTasks={tasks || []}
            userId={userId}
          />
        </div>
      </div>
    </main>
  );
}