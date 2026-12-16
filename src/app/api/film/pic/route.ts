import { verifyPic } from "@/lib/film-link";
import { picResponse } from "@/lib/film";

/** GET /api/film/pic?t=<signed>: a note picture for the Discord card in the staff channel (Discord fetches it without a login). */
export async function GET(request: Request) {
  const path = verifyPic(new URL(request.url).searchParams.get("t"));
  if (!path) return new Response("Not found.", { status: 404 });
  return picResponse(path, "public, max-age=31536000, immutable");
}
