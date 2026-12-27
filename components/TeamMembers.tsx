
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type Member = {
  id: string;
  user_id: string;
  role: string;
};

export default function TeamMembers({
  members,
  projectId,
  isOwner,
}: {
  members: Member[];
  projectId: string;
  isOwner: boolean;
}) {
  const [loading, setLoading] = useState<string | null>(null);
  const router = useRouter();

  async function removeMember(memberId: string) {
    if (!confirm("Remove this member from the project?")) return;

    setLoading(memberId);

    const supabase = createClient();

    const { error } = await supabase
      .from("project_members")
      .delete()
      .eq("id", memberId);

    setLoading(null);

    if (error) {
      alert(error.message);
      return;
    }

    router.refresh();
  }

  return (
    <section className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
      <h2 className="text-xl font-bold">
        Team Members ({members.length})
      </h2>

      {members.map((member) => (
        <div
          key={member.id}
          className="flex justify-between items-center border-b border-gray-800 pb-3"
        >
          <div>
            <p className="text-sm text-white">
              {member.user_id}
            </p>
            <span className="text-xs text-blue-400 uppercase">
              {member.role}
            </span>
          </div>

          {isOwner && member.role !== "owner" && (
            <button
              disabled={loading === member.id}
              onClick={() => removeMember(member.id)}
              className="text-red-400 text-sm disabled:opacity-50"
            >
              {loading === member.id ? "Removing..." : "Remove"}
            </button>
          )}
        </div>
      ))}
    </section>
  );
}
