import { config, reply } from "@/lib/client-engine/server";

export const GET = () => reply({ pixel: config().pixel });
