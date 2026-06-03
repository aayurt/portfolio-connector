import { getMediaFiles, uploadMedia } from "@/lib/payload";

export async function GET(_request: Request) {
  const media = await getMediaFiles();
  return Response.json({ docs: media });
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const media = await uploadMedia(formData);
  if (!media) {
    return Response.json({ error: "Failed to upload" }, { status: 500 });
  }
  return Response.json(media);
}
