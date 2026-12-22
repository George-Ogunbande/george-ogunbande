import { assessment } from "@/lib/client-engine/server";

export const POST = (req: Request) => assessment(req);
