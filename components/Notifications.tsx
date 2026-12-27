
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Notification = {
  id: string;
  message: string;
  read: boolean;
  created_at: string;
};

export default function Notifications() {
  const [items, setItems] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);

  async function load() {
    const supabase = createClient();

    const { data } = await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);

    setItems(data || []);
  }

  useEffect(() => {
    load();

    const supabase = createClient();

    const channel = supabase
      .channel("user-notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
        },
        () => load()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function markRead(id: string) {
    const supabase = createClient();

    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", id);

    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  }

  const unread = items.filter((item) => !item.read).length;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="text-white bg-gray-800 px-4 py-2 rounded-lg"
      >
        🔔 {unread > 0 && unread}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-80 max-h-96 overflow-y-auto bg-gray-900 border border-gray-700 rounded-xl p-4 shadow-xl">
          <h3 className="font-bold mb-3">Notifications</h3>

          {items.length === 0 && (
            <p className="text-gray-400 text-sm">
              No notifications yet.
            </p>
          )}

          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => markRead(item.id)}
              className={`w-full text-left p-3 rounded-lg mb-2 ${
                item.read ? "bg-gray-800" : "bg-blue-950"
              }`}
            >
              <p className="text-sm">{item.message}</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(item.created_at).toLocaleString()}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
