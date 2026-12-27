
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EditProject from "@/components/EditProject";
import TaskFilters from "@/components/TaskFilters";
import InviteMember from "@/components/InviteMember";
import TeamMembers from "@/components/TeamMembers";
import Link from "next/link";
import RealtimeTasks from "@/components/RealtimeTasks";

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
    .select("id, name, description, user_id")
    .eq("id", projectId)
    .maybeSingle();

  if (!project) notFound();

  const isOwner = project.user_id === userId;

  const [tasksResult, membersResult] = await Promise.all([
    supabase
      .from("tasks")
      .select("id, title, description, status, priority, due_date")
      .eq("project_id", projectId)
      .order("created_at", { ascending: true }),

    supabase
      .from("project_members")
      .select("id, user_id, role")
      .eq("project_id", projectId),
  ]);

  if (tasksResult.error || membersResult.error) {
    throw new Error("Unable to load project data");
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white p-8">
        <RealtimeTasks projectId={projectId} />
      <div className="max-w-7xl mx-auto">
        <Link href="/dashboard" className="text-blue-400">
          ← Back to Dashboard
        </Link>

        <div className="flex flex-wrap justify-between items-center gap-4 mt-6">
          <div>
            <h1 className="text-4xl font-bold">{project.name}</h1>
            <p className="text-gray-400 mt-2">
              {project.description}
            </p>
          </div>

          {isOwner && <EditProject project={project} />}
        </div>

        {isOwner && (
          <div className="mt-8">
            <InviteMember projectId={projectId} />
          </div>
        )}

        <div className="mt-8">
          <TeamMembers
            members={membersResult.data || []}
            projectId={projectId}
            isOwner={isOwner}
          />
        </div>

        <section className="mt-10">
          <h2 className="text-2xl font-bold mb-5">
            Project Tasks
          </h2>

          <TaskFilters
            tasks={tasksResult.data || []}
            projectId={projectId}
            userId={userId}
          />
        </section>
      </div>
    </main>
  );
}
