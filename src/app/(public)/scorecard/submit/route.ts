import { submit } from "@/lib/client-engine/server";

export const POST = (req: Request) => submit(req);
