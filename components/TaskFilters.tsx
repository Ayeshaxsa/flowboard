
"use client";

import { useMemo, useState } from "react";
import TaskBoard from "./TaskBoard";
import { Search } from "lucide-react";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: "todo" | "in_progress" | "done";
  priority: "low" | "medium" | "high";
  due_date: string | null;
};

export default function TaskFilters({
  tasks,
  projectId,
  userId,
}: {
  tasks: Task[];
  projectId: string;
  userId: string;
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      return (
        task.title.toLowerCase().includes(search.toLowerCase()) &&
        (status === "all" || task.status === status) &&
        (priority === "all" || task.priority === priority)
      );
    });
  }, [tasks, search, status, priority]);

  return (
    <div className="space-y-5">
      <div className="grid md:grid-cols-3 gap-3">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-3 text-gray-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full bg-gray-900 border border-gray-800 rounded-lg py-3 pl-10 pr-3 text-white"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-gray-900 border border-gray-800 rounded-lg p-3 text-white"
        >
          <option value="all">All statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="bg-gray-900 border border-gray-800 rounded-lg p-3 text-white"
        >
          <option value="all">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <p className="text-sm text-gray-400">
        Showing {filteredTasks.length} of {tasks.length} tasks
      </p>

      <TaskBoard
        key={`${projectId}-${status}-${priority}-${search}`}
        projectId={projectId}
        initialTasks={filteredTasks}
        userId={userId}
      />
    </div>
  );
}
