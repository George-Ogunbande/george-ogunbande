import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { ActionForm, SubmitButton } from "@/components/dash/ActionForm";
import { PageHead } from "@/components/dash/ui";
import { requireAdmin } from "@/lib/admin";
import { getSessionTypes, type SessionType } from "@/lib/data/scheduling";
import { deleteSessionType, quickAddSession, saveSessionType } from "./actions";

export const metadata = { title: "Session types" };

export default function SessionTypesPage() {
  return (
    <div className="et-page">
      <PageHead title="Session types" sub="The kinds of call people can book. Turn one off to hide it without losing past bookings." />
      <Suspense fallback={<div className="et-skel" style={{ height: 420 }} />}>
        <Types />
      </Suspense>
    </div>
  );
}

function Fields({ t }: { t?: SessionType }) {
  const k = t?.id ?? "new";
  return (
    <>
      {t && <input type="hidden" name="id" value={t.id} />}
      <div className="et-form-grid">
        <div className="et-field">
          <label htmlFor={`t-title-${k}`}>Name</label>
          <input id={`t-title-${k}`} name="title" required minLength={2} maxLength={80} defaultValue={t?.title ?? ""} placeholder="30-minute intro call" />
        </div>
        <div className="et-field">
          <label htmlFor={`t-min-${k}`}>Length (minutes)</label>
          <input id={`t-min-${k}`} name="duration_minutes" type="number" min={10} max={240} required defaultValue={t?.duration_minutes ?? 30} />
        </div>
        <div className="et-field">
          <label htmlFor={`t-price-${k}`}>Price (CAD, 0 for free)</label>
          <input id={`t-price-${k}`} name="price" inputMode="decimal" defaultValue={t && t.price_minor > 0 ? String(t.price_minor / 100) : "0"} placeholder="0" />
        </div>
        <div className="et-field">
          <label htmlFor={`t-link-${k}`}>Meeting link</label>
          <input id={`t-link-${k}`} name="meeting_link" type="url" maxLength={500} defaultValue={t?.meeting_link ?? ""} placeholder="https://meet.google.com/..." />
        </div>
      </div>
      <details className="et-more">
        <summary>More options</summary>
        <div className="et-form-grid">
        <div className="et-field">
          <label htmlFor={`t-buf-${k}`}>Gap after each call (minutes)</label>
          <input id={`t-buf-${k}`} name="buffer_minutes" type="number" min={0} max={120} defaultValue={t?.buffer_minutes ?? 0} />
        </div>
        <div className="et-field">
          <label htmlFor={`t-pos-${k}`}>Order</label>
          <input id={`t-pos-${k}`} name="position" type="number" min={0} max={999} defaultValue={t?.position ?? 0} />
        </div>
        <div className="et-field et-field-wide">
          <label htmlFor={`t-desc-${k}`}>Description</label>
          <textarea id={`t-desc-${k}`} name="description" rows={2} maxLength={600} defaultValue={t?.description ?? ""} />
        </div>
        <div className="et-field">
          <label htmlFor={`t-note-${k}`}>Short note (optional)</label>
          <input id={`t-note-${k}`} name="location_note" maxLength={200} defaultValue={t?.location_note ?? ""} placeholder="Video call" />
        </div>
        </div>
      </details>
      <label className="et-check">
        <input type="checkbox" name="active" defaultChecked={t?.active ?? true} />
        Available to book
      </label>
    </>
  );
}

async function Types() {
  await requireAdmin("scheduling");
  const types = await getSessionTypes(false);
  return (
    <div className="et-consult-list">
      {!types.length && (
        <section className="et-card et-card-pad">
          <h2 style={{ margin: "0 0 4px" }}>Start with one click</h2>
          <p className="et-muted" style={{ margin: "0 0 12px" }}>Add a 30-minute call now. You can rename it and add your meeting link afterwards.</p>
          <form action={quickAddSession}>
            <button type="submit" className="et-btn et-btn-primary">
              Add a 30-minute call
            </button>
          </form>
        </section>
      )}
      {types.map((t) => (
        <section key={t.id} className="et-card">
          <div className="et-card-head">
            <h2>{t.title}</h2>
            {!t.active && <span className="et-status et-status-grey">off</span>}
          </div>
          <ActionForm action={saveSessionType} className="et-form et-card-pad">
            <Fields t={t} />
            <div className="et-inline" style={{ gap: 10 }}>
              <SubmitButton pendingLabel="Saving…">Save</SubmitButton>
            </div>
          </ActionForm>
          <form action={deleteSessionType} className="et-card-pad" style={{ paddingTop: 0 }}>
            <input type="hidden" name="id" value={t.id} />
            <button type="submit" className="et-btn et-btn-ghost et-btn-sm" data-tip="Deletes it, or switches it off if it has been booked">
              <Trash2 size={13} /> Delete
            </button>
          </form>
        </section>
      ))}
      <section className="et-card">
        <div className="et-card-head">
          <h2>Add a session type</h2>
        </div>
        <ActionForm action={saveSessionType} className="et-form et-card-pad">
          <Fields />
          <div>
            <SubmitButton pendingLabel="Adding…">Add session</SubmitButton>
          </div>
        </ActionForm>
      </section>
    </div>
  );
}
