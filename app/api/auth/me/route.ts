import { getMe } from "@/lib/payload";

export async function GET() {
  const user = await getMe();
  if (!user) {
    return Response.json({ user: null }, { status: 401 });
  }
  return Response.json({ user });
}
