import { sql } from "@/lib/db";

export async function GET() {
  try {
    const [result] = await sql`SELECT 1::int AS connected`;
    if (result?.connected !== 1) {
      return Response.json({ status: "unavailable" }, { status: 503 });
    }
    return Response.json({ status: "ok", database: "connected" });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503 });
  }
}
