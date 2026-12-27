"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function CreateProject() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function createProject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const supabase = createClient();

    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError || !user) {
      alert("Please login again");
      setLoading(false);
      router.replace("/login");
      return;
    }

    const { error } = await supabase.from("projects").insert({
      name,
      description,
      user_id: user.id,
    });

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    setName("");
    setDescription("");
    router.refresh();
  }

  return (
    <form onSubmit={createProject} className="space-y-3">
      <input
        className="w-full p-3 rounded-lg bg-gray-800"
        placeholder="Project name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <input
        className="w-full p-3 rounded-lg bg-gray-800"
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <button
        disabled={loading}
        className="bg-blue-600 px-5 py-3 rounded-lg"
      >
        {loading ? "Creating..." : "Create Project +"}
      </button>
    </form>
  );
}