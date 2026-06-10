import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  // Protect /saved page and any subroutes under it
  matcher: ["/saved/:path*"],
};
