export const API = (
  process.env.NEXT_PUBLIC_API || "http://localhost:3001"
).replace(/\/admin$/, "");
export const PAYLOAD_API_URL = API + "/admin/api";
