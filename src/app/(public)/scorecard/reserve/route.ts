import { reserve } from "@/lib/client-engine/server";

export const POST = (req: Request) => reserve(req);
