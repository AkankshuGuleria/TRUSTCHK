import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/options";

export async function getSession() {
  try {
    return await getServerSession(authOptions);
  } catch {
    return null;
  }
}

export function isStaff(role: string | undefined) {
  return role === "admin" || role === "moderator";
}
