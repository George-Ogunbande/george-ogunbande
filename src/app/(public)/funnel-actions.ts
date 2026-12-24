"use server";
import { notifyInbox } from "@/lib/email/notify-inbox";
import { sentRecently } from "@/lib/email/send";
import type { FormState } from "@/lib/form-state";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

// Speaking enquiry from /work-with-me. Emails George; the event call itself is booked through FlatPurse Flow.
export async function submitSpeakingEnquiry(_prev: FormState, fd: FormData): Promise<FormState> {
  if (clip(fd.get("website"), 50)) return { ok: "sent" };
  const name = clip(fd.get("name"), 100);
  const email = clip(fd.get("email"), 200).toLowerCase();
  const org = clip(fd.get("org"), 200);
  const date = clip(fd.get("date"), 20);
  const goals = clip(fd.get("goals"), 2000);
  if (name.length < 1) return { error: "Please tell us your name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address so George can reply." };
  if (org.length < 2) return { error: "Please add your organization." };
  if (goals.length < 5) return { error: "Please tell George about the audience and your goals." };
  if (await sentRecently("speaking_enquiry", email, 2)) return { ok: "sent" };
  const notified = await notifyInbox({
    kind: "speaking_enquiry",
    subject: `[Speaking enquiry] ${org}, ${name}`,
    replyTo: email,
    rows: [
      ["Name", name],
      ["Email", email],
      ["Organization", org],
      ["Event date", date || "Not set yet"],
    ],
    message: goals,
  });
  if (!notified) return { error: "Your enquiry couldn't be sent right now. Please email info@georgeogunbande.com instead." };
  return { ok: "sent" };
}
