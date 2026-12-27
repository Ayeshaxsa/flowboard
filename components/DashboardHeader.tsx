
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  LogOut,
} from "lucide-react";
import LogoutButton from "./LogoutButton";
import Notifications from "./Notifications";

export default function DashboardHeader() {
  const pathname = usePathname();

  const links = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "Projects", href: "/dashboard", icon: FolderKanban },
  ];

  return (
    <header className="border-b border-gray-800 bg-gray-950">
        <Notifications />
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <Link href="/dashboard" className="text-2xl font-bold text-white">
          FlowBoard<span className="text-blue-500">.</span>
        </Link>

        <nav className="flex items-center gap-5">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-2 text-sm ${
                  pathname === link.href
                    ? "text-blue-400"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Icon size={17} />
                {link.name}
              </Link>
            );
          })}
          <LogoutButton />
        </nav>
      </div>
    </header>
  );
}
