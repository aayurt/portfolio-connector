import { PAYLOAD_API_URL } from "./config";
import type { CollectionResponse, Media, Post, Project, Tenant, User } from "./types";
import { cookies } from "next/headers";

function getHeaders(isFormData = false): Record<string, string> {
  const headers: Record<string, string> = {};
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}

async function authHeaders(): Promise<Record<string, string>> {
  const h = getHeaders(false);
  const cookieStore = await cookies();
  const token = cookieStore.get("payload_token")?.value;
  if (token) {
    h["Authorization"] = `Bearer ${token}`;
  }
  return h;
}

export async function login(
  email: string,
  password: string,
  tenantSlug?: string
): Promise<{ user: User; token: string } | null> {
  const endpoint = tenantSlug
    ? `${PAYLOAD_API_URL}/${tenantSlug}/users/login`
    : `${PAYLOAD_API_URL}/users/login`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) return null;
  return res.json();
}

export async function getMe(): Promise<User | null> {
  const res = await fetch(`${PAYLOAD_API_URL}/users/me`, {
    headers: await authHeaders(),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.user || null;
}

export async function getTenants(): Promise<Tenant[]> {
  const res = await fetch(`${PAYLOAD_API_URL}/tenants?limit=100`, {
    headers: await authHeaders(),
    cache: "no-store",
  });
  if (!res.ok) return [];
  const data: CollectionResponse<Tenant> = await res.json();
  return data.docs;
}

export async function getPosts(tenantSlug?: string): Promise<Post[]> {
  const params = new URLSearchParams({ limit: "100", sort: "-createdAt" });
  const url = tenantSlug
    ? `${PAYLOAD_API_URL}/${tenantSlug}/posts?${params}`
    : `${PAYLOAD_API_URL}/posts?${params}`;

  const res = await fetch(url, { headers: await authHeaders(), cache: "no-store" });
  if (!res.ok) return [];
  const data: CollectionResponse<Post> = await res.json();
  return data.docs;
}

export async function getPost(id: number, tenantSlug?: string): Promise<Post | null> {
  const url = tenantSlug
    ? `${PAYLOAD_API_URL}/${tenantSlug}/posts/${id}`
    : `${PAYLOAD_API_URL}/posts/${id}`;
  const res = await fetch(url, { headers: await authHeaders(), cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export async function createPost(
  data: Partial<Post>,
  tenantSlug?: string
): Promise<Post | null> {
  const url = tenantSlug
    ? `${PAYLOAD_API_URL}/${tenantSlug}/posts`
    : `${PAYLOAD_API_URL}/posts`;
  const res = await fetch(url, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) return null;
  return res.json();
}

export async function updatePost(
  id: number,
  data: Partial<Post>,
  tenantSlug?: string
): Promise<Post | null> {
  const url = tenantSlug
    ? `${PAYLOAD_API_URL}/${tenantSlug}/posts/${id}`
    : `${PAYLOAD_API_URL}/posts/${id}`;
  const res = await fetch(url, {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) return null;
  return res.json();
}

export async function deletePost(id: number, tenantSlug?: string): Promise<boolean> {
  const url = tenantSlug
    ? `${PAYLOAD_API_URL}/${tenantSlug}/posts/${id}`
    : `${PAYLOAD_API_URL}/posts/${id}`;
  const res = await fetch(url, {
    method: "DELETE",
    headers: await authHeaders(),
  });
  return res.ok;
}

export async function getProjects(tenantSlug?: string): Promise<Project[]> {
  const params = new URLSearchParams({ limit: "100", sort: "-createdAt" });
  const url = tenantSlug
    ? `${PAYLOAD_API_URL}/${tenantSlug}/projects?${params}`
    : `${PAYLOAD_API_URL}/projects?${params}`;

  const res = await fetch(url, { headers: await authHeaders(), cache: "no-store" });
  if (!res.ok) return [];
  const data: CollectionResponse<Project> = await res.json();
  return data.docs;
}

export async function getProject(id: number, tenantSlug?: string): Promise<Project | null> {
  const url = tenantSlug
    ? `${PAYLOAD_API_URL}/${tenantSlug}/projects/${id}`
    : `${PAYLOAD_API_URL}/projects/${id}`;
  const res = await fetch(url, { headers: await authHeaders(), cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export async function createProject(
  data: Partial<Project>,
  tenantSlug?: string
): Promise<Project | null> {
  const url = tenantSlug
    ? `${PAYLOAD_API_URL}/${tenantSlug}/projects`
    : `${PAYLOAD_API_URL}/projects`;
  const res = await fetch(url, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) return null;
  return res.json();
}

export async function updateProject(
  id: number,
  data: Partial<Project>,
  tenantSlug?: string
): Promise<Project | null> {
  const url = tenantSlug
    ? `${PAYLOAD_API_URL}/${tenantSlug}/projects/${id}`
    : `${PAYLOAD_API_URL}/projects/${id}`;
  const res = await fetch(url, {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) return null;
  return res.json();
}

export async function deleteProject(id: number, tenantSlug?: string): Promise<boolean> {
  const url = tenantSlug
    ? `${PAYLOAD_API_URL}/${tenantSlug}/projects/${id}`
    : `${PAYLOAD_API_URL}/projects/${id}`;
  const res = await fetch(url, {
    method: "DELETE",
    headers: await authHeaders(),
  });
  return res.ok;
}

export async function getMediaFiles(): Promise<Media[]> {
  const res = await fetch(`${PAYLOAD_API_URL}/media?limit=100&sort=-createdAt`, {
    headers: await authHeaders(),
    cache: "no-store",
  });
  if (!res.ok) return [];
  const data: CollectionResponse<Media> = await res.json();
  return data.docs;
}

export async function uploadMedia(
  formData: FormData
): Promise<Media | null> {
  const headers = await authHeaders();
  const res = await fetch(`${PAYLOAD_API_URL}/media`, {
    method: "POST",
    headers: { ...headers, ...(formData ? {} : {}) },
    body: formData,
  });
  if (!res.ok) return null;
  return res.json();
}

export async function deleteMedia(id: number): Promise<boolean> {
  const res = await fetch(`${PAYLOAD_API_URL}/media/${id}`, {
    method: "DELETE",
    headers: await authHeaders(),
  });
  return res.ok;
}
