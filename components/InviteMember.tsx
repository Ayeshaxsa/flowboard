
"use client";

import { useState } from "react";

export default function InviteMember({
  projectId,
}: {
  projectId: string;
}) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function invite(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/invite", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, projectId }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error);
      }

      setMessage("Invitation sent successfully!");
      setEmail("");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Invitation failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={invite}
      className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-3"
    >
      <h2 className="text-xl font-bold">Invite a teammate</h2>

      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="teammate@example.com"
        className="w-full bg-gray-800 p-3 rounded-lg text-white"
      />

      <button
        disabled={loading}
        className="bg-blue-600 px-5 py-3 rounded-lg disabled:opacity-50"
      >
        {loading ? "Sending..." : "Send Invitation"}
      </button>

      {message && (
        <p className="text-sm text-gray-300">{message}</p>
      )}
    </form>
  );
}
