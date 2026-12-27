import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
      <div className="text-center space-y-6">
        <h1 className="text-5xl font-bold">FlowBoard</h1>

        <p className="text-gray-400">
          Manage your projects. Get things done.
        </p>

        <div className="flex gap-4 justify-center">
          <Link
            href="/api/signup"
            className="bg-blue-600 px-6 py-3 rounded-lg"
          >
            Get Started
          </Link>

          <Link
            href="/api/login"
            className="border border-gray-600 px-6 py-3 rounded-lg"
          >
            Login
          </Link>
        </div>
      </div>
    </main>
  );
}