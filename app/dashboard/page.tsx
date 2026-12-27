import { createClient } from "@/lib/supabase/server";

export default async function Dashboard() {
  const supabase = await createClient();

  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <main className="p-10">
      <h1 className="text-4xl font-bold">
        FlowBoard 🚀
      </h1>

      <p className="text-gray-500 mt-2">
        Your projects
      </p>

      <div className="grid md:grid-cols-3 gap-4 mt-8">
        {projects?.map((project) => (
          <div
            key={project.id}
            className="border rounded-xl p-5"
          >
            <h2 className="font-bold">
              {project.name}
            </h2>
          </div>
        ))}
      </div>
    </main>
  );
}