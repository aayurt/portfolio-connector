import { getPosts, createPost } from "@/lib/payload";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tenantSlug = searchParams.get("tenant") || undefined;
  const posts = await getPosts(tenantSlug);
  return Response.json({ docs: posts });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { searchParams } = new URL(request.url);
  const tenantSlug = searchParams.get("tenant") || undefined;
  const post = await createPost(body, tenantSlug);
  if (!post) {
    return Response.json({ error: "Failed to create post" }, { status: 500 });
  }
  return Response.json(post);
}
