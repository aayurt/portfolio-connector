import { getProject, updateProject, deleteProject } from "@/lib/payload";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const searchParams = new URL(_request.url).searchParams;
  const tenantSlug = searchParams.get("tenant") || undefined;
  const project = await getProject(Number(id), tenantSlug);
  if (!project) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  return Response.json(project);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const searchParams = new URL(request.url).searchParams;
  const tenantSlug = searchParams.get("tenant") || undefined;
  const project = await updateProject(Number(id), body, tenantSlug);
  if (!project) {
    return Response.json({ error: "Failed to update" }, { status: 500 });
  }
  return Response.json(project);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const searchParams = new URL(_request.url).searchParams;
  const tenantSlug = searchParams.get("tenant") || undefined;
  const ok = await deleteProject(Number(id), tenantSlug);
  if (!ok) {
    return Response.json({ error: "Failed to delete" }, { status: 500 });
  }
  return Response.json({ success: true });
}
