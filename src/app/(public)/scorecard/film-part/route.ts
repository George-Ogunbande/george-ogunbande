import { originOf } from "@/lib/client-engine/server";

// Fallback for browsers whose video playback stalls: app.js fetches the film in 512 KB parts and plays it from a blob.
const PART = 524288;
export async function GET(req: Request) {
  const i = Number(new URL(req.url).searchParams.get("part"));
  if (!Number.isSafeInteger(i) || i < 0 || i > 100) return new Response(null, { status: 400 });
  const a = i * PART;
  const res = await fetch(originOf(req) + "/scorecard/scorecard.mp4", { headers: { Range: `bytes=${a}-${a + PART - 1}` } });
  if (res.status === 416) return new Response(new Uint8Array(0), { headers: { "Content-Type": "application/octet-stream" } });
  if (res.status !== 206 && res.status !== 200) return new Response(null, { status: 502 });
  let body = new Uint8Array(await res.arrayBuffer());
  if (res.status === 200) body = body.slice(a, a + PART);
  return new Response(body, { headers: { "Content-Type": "application/octet-stream", "Cache-Control": "public, max-age=86400" } });
}
