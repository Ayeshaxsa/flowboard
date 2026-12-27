import { Suspense } from "react";
import ProjectContent from "./ProjectContent";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense fallback={<p className="p-10">Loading project...</p>}>
      <ProjectContent projectId={id} />
    </Suspense>
  );
}