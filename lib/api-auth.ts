import { getSession } from "./session";

export async function requireAuth(): Promise<Response | null> {
  const session = await getSession();
  if (!session?.userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
