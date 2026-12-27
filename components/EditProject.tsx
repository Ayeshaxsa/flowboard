
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function EditProject({
  project,
}: {
  project: {
    id: string;
    name: string;
    description: string | null;
  };
}) {
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(
    project.description || ""
  );
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const router = useRouter();

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const supabase = createClient();

    const { error } = await supabase
      .from("projects")
      .update({
        name: name.trim(),
        description: description.trim() || null,
      })
      .eq("id", project.id);

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    setOpen(false);
    router.refresh();
  }

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="bg-gray-800 px-4 py-2 rounded-lg text-white"
      >
        {open ? "Cancel" : "Edit Project"}
      </button>

      {open && (
        <form
          onSubmit={handleUpdate}
          className="mt-4 p-5 bg-gray-900 rounded-xl space-y-3"
        >
          <input
            className="w-full bg-gray-800 p-3 rounded-lg"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={100}
          />

          <textarea
            className="w-full bg-gray-800 p-3 rounded-lg"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={2000}
          />

          <button
            disabled={loading}
            className="bg-blue-600 px-5 py-2 rounded-lg"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      )}
    </div>
  );
}
