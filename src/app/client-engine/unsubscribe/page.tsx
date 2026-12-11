import type { Metadata } from "next";
import { Suspense } from "react";
import { isUuid } from "@/lib/validate";
import { CeFoot, CeMark } from "../CeParts";
import { UnsubscribeForm } from "./UnsubscribeForm";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false, follow: false } };

export default function UnsubscribePage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  return (
    <div className="ce-wrap" style={{ padding: "48px 24px", display: "grid", gap: 24, maxWidth: 560 }}>
      <Suspense fallback={null}>
        <CeMark />
      </Suspense>
      <Suspense fallback={null}>
        <Body searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={null}>
        <CeFoot />
      </Suspense>
    </div>
  );
}

async function Body({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  if (!isUuid(c)) return <p>This unsubscribe link isn't valid.</p>;
  return (
    <>
      <h1>Unsubscribe from workshop emails?</h1>
      <p>You'll stop getting the Client Engine workshop reminders and offers.</p>
      <UnsubscribeForm id={c} />
    </>
  );
}
