"use client";
import { useState } from "react";
import { Rich } from "@/components/Rich";

type T = { banner: string; vipTitle: string; vipLead: string; vipItems: { title: string; text: string }[]; price: string; priceNote: string; buy: string; skip: string; fine: string; skippedTitle: string; skippedText: string };

// The one-time VIP Pass offer. "Yes" goes to the Stripe payment link from Admin > Workshop; "No thanks" just closes it.
export function VipOffer({ t, vipUrl }: { t: T; vipUrl: string }) {
  const [skipped, setSkipped] = useState(false);
  return (
    <div className="ty-offer">
      <div className="ty-banner">{t.banner}</div>
      {skipped ? (
        <div className="ty-done" role="status">
          <h2>{t.skippedTitle}</h2>
          <p>{t.skippedText}</p>
          <button type="button" className="ty-no" onClick={() => setSkipped(false)}>
            Changed your mind? See the VIP Pass again
          </button>
        </div>
      ) : (
        <div className="ty-body">
          <div className="ty-head">
            <h2>
              <Rich text={t.vipTitle} />
            </h2>
            <p>{t.vipLead}</p>
          </div>
          <div className="ty-items">
            {t.vipItems.map((i) => (
              <div key={i.title}>
                <b>{i.title}</b>
                <span>{i.text}</span>
              </div>
            ))}
          </div>
          <div className="ty-buy">
            <div className="ty-price">
              <b>{t.price}</b>
              <span>{t.priceNote}</span>
            </div>
            <a href={vipUrl} className="ty-yes">
              {t.buy}
            </a>
            <button type="button" className="ty-no" onClick={() => setSkipped(true)}>
              {t.skip}
            </button>
            <span className="ty-fine">{t.fine}</span>
          </div>
        </div>
      )}
    </div>
  );
}
