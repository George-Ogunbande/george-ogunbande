import "server-only";

// Brevo settings. All of them are server-only environment variables (docs/SETUP.md, stage 4).
//   BREVO_KEY        API key. BREVO_API_KEY is read too, since that name was used first.
//   EMAIL_DELIVERY   "on" to deliver. Anything else, or missing, keeps every email and contact sync on hold.
//   EMAIL_FROM       Sending address, on a domain authenticated in Brevo.
//   ALERT_RECIPIENT  Where the private application alerts go.
//   PUBLIC_ORIGIN    Public site address used in emailed links.
//   BREVO_API_URL    Test runs only: sends every call to a local stand-in for Brevo.
const env = (k: string) => (process.env[k] ?? "").trim();

export const brevoKey = () => env("BREVO_KEY") || env("BREVO_API_KEY");
export const deliveryOn = () => env("EMAIL_DELIVERY") === "on";
export const brevoApi = () => env("BREVO_API_URL") || "https://api.brevo.com/v3";
export const publicOrigin = () => (/^https?:\/\/[a-z0-9.:-]+$/i.test(env("PUBLIC_ORIGIN")) ? env("PUBLIC_ORIGIN") : "https://georgeogunbande.com");

const address = (v: string) => {
  const a = v.replace(/^.*<([^>]+)>.*$/, "$1").trim();
  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(a) ? a : "";
};
export const senderAddress = () => address(env("EMAIL_FROM")) || "george@georgeogunbande.com";
export const alertRecipient = () => address(env("ALERT_RECIPIENT")) || "george@georgeogunbande.com";

// Why nothing is being delivered, or null when it is.
export const holdReason = () => (!brevoKey() ? "BREVO_KEY is not set" : !deliveryOn() ? "Email delivery is switched off (EMAIL_DELIVERY)" : null);
