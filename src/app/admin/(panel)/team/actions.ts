"use server";
import { refresh } from "next/cache";
import { after } from "next/server";
import { audit, requireAdmin } from "@/lib/admin";
import { render } from "@/lib/email/layout";
import { sendEmail } from "@/lib/email/send";
import { siteUrl } from "@/lib/email/site";
import { ROLE_LABELS, STAFF_ROLES, type AppRole } from "@/lib/roles";
import type { FormState } from "@/lib/form-state";
import { text } from "@/lib/validate";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Adds a staff role to an account that already exists. Roles are taken away on the Team page's role menu, which also
// refuses to leave a teacher's courses without an instructor.
export async function addStaff(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("team");
  const email = text(fd.get("email"), 200).toLowerCase();
  const role = STAFF_ROLES.find((r) => r === fd.get("role")) as AppRole | undefined;
  if (!role) return { error: "Pick a staff role." };
  if (!EMAIL.test(email)) return { error: "Enter a valid email address." };
  // The search matches part of an address, so ask for enough rows that the exact one is always among them.
  const { data: matches } = await db.rpc("admin_list_users", { p_search: email, p_limit: 50 });
  const user = (matches ?? []).find((u) => u.email.toLowerCase() === email);
  if (!user) return { error: "No account uses that email. They need to sign up first." };
  const { data: had } = await db.from("user_roles").select("role").eq("user_id", user.id).eq("role", role);
  if (had?.length) return { error: `${user.full_name || email} already has that role.` };
  const { error } = await db.from("user_roles").upsert({ user_id: user.id, role, granted_by: admin.id }, { onConflict: "user_id,role", ignoreDuplicates: true });
  if (error) return { error: "Could not add them to the team." };
  await audit(admin.id, "team.add", { type: "user", id: user.id }, { role });

  // Tell them, so nobody has to be messaged separately. Best effort: the role is already saved.
  const login = `${siteUrl()}/admin/login`;
  const mail = render({
    preheader: `You can now sign in to the admin as ${ROLE_LABELS[role]}.`,
    banner: "confirmation",
    heading: "You have been added to the team",
    greeting: (user.full_name || "there").split(" ")[0],
    blocks: [{ p: `You now have the ${ROLE_LABELS[role]} role. Sign in with the email and password you already use here, at ${login}.` }],
    reason: "You are receiving this because an administrator gave you access to the team area.",
  });
  after(() => sendEmail({ to: user.email, kind: "team_added", ref: user.id, subject: "You have been added to the team", ...mail }));

  refresh();
  return { ok: `${user.full_name || email} is now ${role === "accountant" ? "on accounts" : `a ${ROLE_LABELS[role].toLowerCase()}`}. They have been emailed.` };
}
