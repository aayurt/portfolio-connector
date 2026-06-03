import { getProjects, createProject } from "@/lib/payload";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tenantSlug = searchParams.get("tenant") || undefined;
  const projects = await getProjects(tenantSlug);
  return Response.json({ docs: projects });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { searchParams } = new URL(request.url);
  const tenantSlug = searchParams.get("tenant") || undefined;
  const project = await createProject(body, tenantSlug);
  if (!project) {
    return Response.json({ error: "Failed to create project" }, { status: 500 });
  }
  return Response.json(project);
}
