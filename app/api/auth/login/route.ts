import { login } from "@/lib/payload";

export async function POST(request: Request) {
  const { email, password, tenantSlug } = await request.json();

  const result = await login(email, password, tenantSlug);
  if (!result) {
    return Response.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const response = Response.json({ user: result.user });
  response.headers.set(
    "Set-Cookie",
    `payload_token=${result.token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`
  );

  return response;
}
