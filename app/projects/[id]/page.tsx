
import { Suspense } from "react";
import ProjectContent from "./ProjectContent";

async function ProjectLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ProjectContent projectId={id} />;
}

export default function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="p-10 text-white">Loading project...</p>
      }
    >
      <ProjectLoader params={params} />
    </Suspense>
  );
}
