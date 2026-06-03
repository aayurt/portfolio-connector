import { deleteMedia } from "@/lib/payload";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ok = await deleteMedia(Number(id));
  if (!ok) {
    return Response.json({ error: "Failed to delete" }, { status: 500 });
  }
  return Response.json({ success: true });
}
