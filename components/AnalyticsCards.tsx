
import {
  FolderKanban,
  ListTodo,
  Clock,
  CheckCircle2,
} from "lucide-react";

export default function AnalyticsCards({
  projects,
  tasks,
}: {
  projects: number;
  tasks: {
    status: string;
  }[];
}) {
  const completed = tasks.filter(
    (task) => task.status === "done"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "in_progress"
  ).length;

  const stats = [
    {
      label: "Total Projects",
      value: projects,
      icon: FolderKanban,
      color: "text-blue-400",
    },
    {
      label: "Total Tasks",
      value: tasks.length,
      icon: ListTodo,
      color: "text-purple-400",
    },
    {
      label: "In Progress",
      value: inProgress,
      icon: Clock,
      color: "text-yellow-400",
    },
    {
      label: "Completed",
      value: completed,
      icon: CheckCircle2,
      color: "text-green-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="bg-gray-900 border border-gray-800 p-5 rounded-xl"
          >
            <Icon className={stat.color} size={23} />
            <p className="text-gray-400 text-sm mt-4">
              {stat.label}
            </p>
            <p className="text-3xl font-bold mt-1">
              {stat.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
