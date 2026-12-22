import { redirect } from "next/navigation";

// The old Client Engine Install application. The offer is now the Client Engine Accelerator.
export default function Page() {
  redirect("/accelerator");
}
