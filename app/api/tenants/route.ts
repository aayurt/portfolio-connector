import { getTenants } from "@/lib/payload";

export async function GET() {
  const tenants = await getTenants();
  return Response.json({ docs: tenants });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { PAYLOAD_API_URL } = await import("@/lib/config");
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const token = cookieStore.get("payload_token")?.value;

  if (!token) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  const res = await fetch(`${PAYLOAD_API_URL}/tenants`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    return Response.json({ error: "Failed to create tenant" }, { status: 500 });
  }
  return Response.json(await res.json());
}
