import { handlers } from "@/../auth";
export const { GET, POST } = handlers;
export const runtime = "nodejs"; // Prisma v7 with pg requires nodejs runtime, not edge
