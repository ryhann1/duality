import "server-only";
import { redirect } from "next/navigation";
import { getSessionUser } from "./session";

/**
 * Use at the top of EVERY admin page layout and EVERY admin server action.
 * Guests go to /login, normal users go back to /home.
 */
export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin");
  if (String(user.role).toUpperCase() !== "ADMIN") redirect("/home");
  return user;
}
