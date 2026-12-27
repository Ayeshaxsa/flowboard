import { Suspense } from "react";
import DashboardContent from "./DashboardContent";

export default function Dashboard() {
  return (
    <Suspense fallback={<p className="p-10">Loading dashboard...</p>}>
      <DashboardContent />
    </Suspense>
  );
}