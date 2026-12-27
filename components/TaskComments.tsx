
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function TaskComments({
  taskId,
  projectId,
  userId,
}: {
  taskId: string;
  projectId: string;
  userId: string;
}) {
  const [comments, setComments] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadComments() {
    const supabase = createClient();

    const { data } = await supabase
      .from("task_comments")
      .select("*")
      .eq("task_id", taskId)
      .order("created_at");

    setComments(data || []);
  }

  async function addComment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase.from("task_comments").insert({
      task_id: taskId,
      project_id: projectId,
      user_id: userId,
      content: content.trim(),
    });

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    setContent("");
    loadComments();
  }

  return (
    <div className="space-y-3 mt-3">
      <button onClick={loadComments} className="text-blue-400 text-sm">
        Load comments
      </button>

      {comments.map((comment) => (
        <p key={comment.id} className="text-sm text-gray-300">
          {comment.content}
        </p>
      ))}

      <form onSubmit={addComment} className="flex gap-2">
        <input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a comment..."
          className="min-w-0 flex-1 bg-gray-800 rounded-lg p-2"
          maxLength={2000}
        />
        <button disabled={loading} className="bg-blue-600 px-3 rounded-lg">
          Send
        </button>
      </form>
    </div>
  );
}
