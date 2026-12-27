
"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import DeleteProjectButton from "./DeleteProjectButton";
import Link from "next/link";

type Project = {
  id: string;
  name: string;
  description: string | null;
};

export default function ProjectFilters({
  projects,
}: {
  projects: Project[];
}) {
  const [search, setSearch] = useState("");

  const filtered = projects.filter((project) =>
    project.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="relative max-w-md">
        <Search
          className="absolute left-3 top-3 text-gray-500"
          size={18}
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects..."
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-900 border border-gray-800 text-white"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-gray-500">No matching projects found.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((project) => (
            <div
              key={project.id}
              className="bg-gray-900 border border-gray-800 p-5 rounded-xl hover:border-blue-500 transition"
            >
              <div className="flex justify-between items-start">
                <Link
                  href={`/projects/${project.id}`}
                  className="min-w-0 flex-1"
                >
                  <h3 className="text-lg font-bold text-white">
                    {project.name}
                  </h3>
                  <p className="text-sm text-gray-400 mt-2">
                    {project.description || "No description"}
                  </p>
                </Link>

                <DeleteProjectButton projectId={project.id} />
              </div>

              <Link
                href={`/projects/${project.id}`}
                className="text-blue-400 text-sm mt-5 inline-block"
              >
                Open project →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
