
"use client";

import { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: "todo" | "in_progress" | "done";
  priority: "low" | "medium" | "high";
  due_date: string | null;
};

const columns = [
  { id: "todo", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "done", title: "Done" },
] as const;

function TaskCard({
  task,
  onEdit,
  onDelete,
}: {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform } =
    useDraggable({ id: task.id });

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-gray-800 rounded-xl p-4 mb-3 border border-gray-700"
    >
      <div className="flex justify-between gap-2">
        <div {...listeners} {...attributes} className="cursor-grab flex-1">
          <h3 className="font-semibold">{task.title}</h3>

          <p className="text-gray-400 text-sm mt-2">
            {task.description}
          </p>

          <span className="text-xs text-blue-400 mt-3 block">
            {task.priority.toUpperCase()}
          </span>

          {task.due_date && (
            <p className="text-xs text-yellow-400 mt-3">
              📅 Due: {task.due_date}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <button onClick={() => onEdit(task)} aria-label="Edit task">
            ✏️
          </button>
          <button onClick={() => onDelete(task.id)} aria-label="Delete task">
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
}

function Column({
  id,
  title,
  tasks,
  onEdit,
  onDelete,
}: {
  id: string;
  title: string;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-xl p-4 min-h-80 ${
        isOver ? "bg-blue-950" : "bg-gray-900"
      }`}
    >
      <h2 className="font-bold mb-5">
        {title} ({tasks.length})
      </h2>

      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export default function TaskBoard({
  projectId,
  initialTasks,
  userId,
}: {
  projectId: string;
  initialTasks: Task[];
  userId: string;
}) {
  const [tasks, setTasks] = useState(initialTasks);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("medium");
  const [dueDate, setDueDate] = useState("");
  const [editing, setEditing] = useState<Task | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const router = useRouter();

  function notifyError(message: string) {
    alert(message);
  }

  async function saveTask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);

    const supabase = createClient();

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      priority,
      due_date: dueDate || null,
    };

    const result = editing
      ? await supabase
          .from("tasks")
          .update(payload)
          .eq("id", editing.id)
          .eq("project_id", projectId)
          .select()
          .single()
      : await supabase
          .from("tasks")
          .insert({
            ...payload,
            project_id: projectId,
            user_id: userId,
            status: "todo",
          })
          .select()
          .single();

    setSaving(false);

    if (result.error) {
      notifyError(result.error.message);
      return;
    }

    setTasks((prev) =>
      editing
        ? prev.map((task) =>
            task.id === editing.id ? result.data as Task : task
          )
        : [...prev, result.data as Task]
    );

    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
    setEditing(null);
  }

  async function deleteTask(id: string) {
    if (!confirm("Delete this task?")) return;

    const supabase = createClient();

    const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", id)
      .eq("project_id", projectId);

    if (error) {
      notifyError(error.message);
      return;
    }

    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  function editTask(task: Task) {
    setEditing(task);
    setTitle(task.title);
    setDescription(task.description || "");
    setPriority(task.priority);
    setDueDate(task.due_date || "");
  }

  function getStatus(overId: string): Task["status"] | null {
    if (columns.some((column) => column.id === overId)) {
      return overId as Task["status"];
    }

    const targetTask = tasks.find((task) => task.id === overId);
    return targetTask?.status ?? null;
  }

  function handleDragStart(event: { active: { id: string | number } }) {
    const task = tasks.find((item) => item.id === String(event.active.id));
    setActiveTask(task ?? null);
  }

  function handleDragOver(_event: DragOverEvent) {}

  async function handleDragEnd(event: DragEndEvent) {
    setActiveTask(null);

    const { active, over } = event;
    if (!over) return;

    const task = tasks.find((item) => item.id === String(active.id));
    const newStatus = getStatus(String(over.id));

    if (!task || !newStatus || task.status === newStatus) return;

    const oldStatus = task.status;

    setTasks((prev) =>
      prev.map((item) =>
        item.id === task.id ? { ...item, status: newStatus } : item
      )
    );

    const supabase = createClient();

    const { error } = await supabase
      .from("tasks")
      .update({ status: newStatus })
      .eq("id", task.id)
      .eq("project_id", projectId);

    if (error) {
      setTasks((prev) =>
        prev.map((item) =>
          item.id === task.id ? { ...item, status: oldStatus } : item
        )
      );
      notifyError(error.message);
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={saveTask}
        className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-3"
      >
        <h2 className="text-xl font-bold">
          {editing ? "Edit Task" : "Create Task"}
        </h2>

        <input
          className="w-full bg-gray-800 p-3 rounded-lg"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={150}
        />

        <textarea
          className="w-full bg-gray-800 p-3 rounded-lg"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={2000}
        />

        <select
          className="bg-gray-800 p-3 rounded-lg"
          value={priority}
          onChange={(e) =>
            setPriority(e.target.value as Task["priority"])
          }
        >
          <option value="low">Low priority</option>
          <option value="medium">Medium priority</option>
          <option value="high">High priority</option>
        </select>

        <div>
          <label className="text-gray-400 text-sm block mb-2">
            Task due date
          </label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full bg-gray-800 p-3 rounded-lg text-white"
          />
        </div>

        <div className="flex gap-3">
          <button
            disabled={saving}
            className="bg-blue-600 px-5 py-3 rounded-lg disabled:opacity-50"
          >
            {saving ? "Saving..." : editing ? "Save Changes" : "Add Task"}
          </button>

          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setTitle("");
                setDescription("");
                setPriority("medium");
                setDueDate("");
              }}
              className="bg-gray-700 px-5 py-3 rounded-lg"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <DndContext
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="grid md:grid-cols-3 gap-5">
          {columns.map((column) => (
            <Column
              key={column.id}
              id={column.id}
              title={column.title}
              tasks={tasks.filter((task) => task.status === column.id)}
              onEdit={editTask}
              onDelete={deleteTask}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? (
            <div className="bg-gray-700 rounded-xl p-4 shadow-xl">
              {activeTask.title}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
