import { speakingHtml } from "@/lib/speaking/page";

export async function GET() {
  return new Response(await speakingHtml(), {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
      "x-content-type-options": "nosniff",
    },
  });
}
