import { ActionForm, SubmitButton } from "@/components/dash/ActionForm";
import { requireAdmin } from "@/lib/admin";
import { saveAnnouncement, savePlatformSettings } from "../actions";

export const metadata = { title: "Platform settings" };

const SOCIALS = [
  { key: "social_x", label: "X (Twitter)", placeholder: "x.com/yourschool" },
  { key: "social_instagram", label: "Instagram", placeholder: "instagram.com/yourschool" },
  { key: "social_linkedin", label: "LinkedIn", placeholder: "linkedin.com/company/yourschool" },
  { key: "social_youtube", label: "YouTube", placeholder: "youtube.com/@yourschool" },
  { key: "social_tiktok", label: "TikTok", placeholder: "tiktok.com/@yourschool" },
] as const;

export default async function PlatformSettings() {
  const { admin, db } = await requireAdmin("settings");
  const { data: s } = await db.from("platform_settings").select("*").single();
  const settings = s;

  if (!admin.isSuper)
    return (
      <section className="et-card">
        <div className="et-card-head">
          <h2>Platform</h2>
        </div>
        <dl className="et-kv et-card-pad">
          <dt>Support email</dt>
          <dd>{s?.support_email || "Not set"}</dd>
          <dt>WhatsApp</dt>
          <dd>{s?.support_whatsapp || "Not set"}</dd>
        </dl>
      </section>
    );

  return (
    <>
    <ActionForm action={savePlatformSettings} toast className="et-page">
      <section className="et-card">
        <div className="et-card-head">
          <h2>Support contact</h2>
          <span className="et-muted" style={{ fontSize: 12.5 }}>
            Shown to customers who need help
          </span>
        </div>
        <div className="et-card-pad et-form-grid">
          <div className="et-field">
            <label htmlFor="support_email">Support email</label>
            <input id="support_email" name="support_email" type="email" defaultValue={s?.support_email ?? ""} placeholder="support@yourschool.com" />
          </div>
          <div className="et-field">
            <label htmlFor="support_whatsapp">WhatsApp number</label>
            <input id="support_whatsapp" name="support_whatsapp" defaultValue={s?.support_whatsapp ?? ""} placeholder="+234 801 234 5678" inputMode="tel" />
            <small>Adds a &quot;Chat on WhatsApp&quot; link to the site footer.</small>
          </div>
        </div>
      </section>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Social links</h2>
          <span className="et-muted" style={{ fontSize: 12.5 }}>
            Shown in the footer of public pages. Leave empty to hide.
          </span>
        </div>
        <div className="et-card-pad et-form-grid">
          {SOCIALS.map((x) => (
            <div key={x.key} className="et-field">
              <label htmlFor={x.key}>{x.label}</label>
              <input id={x.key} name={x.key} defaultValue={s?.[x.key] ?? ""} placeholder={x.placeholder} inputMode="url" />
            </div>
          ))}
        </div>
      </section>

      <div className="et-form-foot">
        <SubmitButton>Save platform settings</SubmitButton>
      </div>
    </ActionForm>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Announcement bar</h2>
          <span className="et-muted" style={{ fontSize: 12.5 }}>
            A short message at the top of the signed-in area, such as a delivery delay
          </span>
        </div>
        <ActionForm action={saveAnnouncement} toast className="et-card-pad et-form">
          <div className="et-form-grid">
            <div className="et-field et-field-wide">
              <label htmlFor="announcement_text">Message</label>
              <input
                id="announcement_text"
                name="announcement_text"
                defaultValue={settings?.announcement_text ?? ""}
                maxLength={200}
                placeholder="Printed copies ship again from Monday."
              />
            </div>
            <div className="et-field">
              <label htmlFor="announcement_link">
                Link <span className="et-muted">(optional)</span>
              </label>
              <input
                id="announcement_link"
                name="announcement_link"
                defaultValue={settings?.announcement_link ?? ""}
                placeholder="/library/browse or https://…"
              />
            </div>
            <label className="et-set-box et-set-box-row" style={{ cursor: "pointer", alignSelf: "end" }}>
              <span>
                <b>Show the bar</b>
                <small>Turn off to hide it without deleting.</small>
              </span>
              <input type="checkbox" role="switch" className="et-toggle" name="announcement_active" defaultChecked={settings?.announcement_active ?? false} />
            </label>
          </div>
          <div className="et-form-foot">
            <SubmitButton>Save announcement</SubmitButton>
          </div>
        </ActionForm>
      </section>
    </>
  );
}
