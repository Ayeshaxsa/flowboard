import Link from "next/link";

type Project = {
  id: string;
  name: string;
  description: string | null;
};

export default function ProjectList({
  projects,
}: {
  projects: Project[];
}) {
  if (!projects.length) {
    return <p className="text-gray-400">No projects yet. Create one!</p>;
  }

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {projects.map((project) => (
        <Link
          key={project.id}
          href={`/projects/${project.id}`}
          className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-blue-500"
        >
          <h2 className="font-bold text-xl">{project.name}</h2>
          <p className="text-gray-400 mt-2">
            {project.description || "No description"}
          </p>
        </Link>
      ))}
    </div>
  );
}