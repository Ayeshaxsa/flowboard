import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";
import { connection } from "next/server";

export default async function DashboardContent() {
  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white p-10">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold">
            FlowBoard 🚀
          </h1>

          <LogoutButton />
        </div>

        <div className="mt-10 bg-gray-900 p-6 rounded-xl">
          <h2 className="text-2xl font-semibold">
            Welcome to your dashboard!
          </h2>

          <p className="text-gray-400 mt-3">
            User ID: {data.claims.sub}
          </p>
        </div>
      </div>
    </main>
  );
}