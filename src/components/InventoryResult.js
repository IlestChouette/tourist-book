"use client";

import { useEffect, useState } from "react";

const content = {
  fr: { title: "Inventaire", signedOn: "Signé le", notes: "Différences signalées", none: "Aucune différence signalée.", signature: "Signature" },
  en: { title: "Inventory", signedOn: "Signed on", notes: "Reported differences", none: "No difference reported.", signature: "Signature" },
  es: { title: "Inventario", signedOn: "Firmado el", notes: "Diferencias señaladas", none: "Ninguna diferencia señalada.", signature: "Firma" },
};

// Inventaire signé d'une réservation, côté hôte. N'affiche rien s'il n'a pas été signé.
export default function InventoryResult({ reservationId, locale = "fr" }) {
  const t = content[locale] ?? content.fr;
  const [record, setRecord] = useState(null);

  useEffect(() => {
    fetch(`/api/inventory/reservation/${reservationId}`)
      .then((res) => (res.ok ? res.json() : { record: null }))
      .then((data) => setRecord(data.record))
      .catch(() => setRecord(null));
  }, [reservationId]);

  if (!record) return null;
  const when = new Date(record.signedAt).toLocaleString(locale === "fr" ? "fr-FR" : locale === "es" ? "es-ES" : "en-GB", { dateStyle: "long", timeStyle: "short" });

  return (
    <div className="mt-8 rounded border border-sand-dim bg-sand-card p-5">
      <h2 className="font-bold text-ink">{t.title}</h2>
      <p className="mt-1 text-sm text-ink/70">{t.signedOn} {when}</p>
      <p className="mt-4 text-xs font-bold uppercase tracking-wider text-ink/60">{t.notes}</p>
      {record.notes.length === 0 ? (
        <p className="mt-1 text-sm text-ink/70">{t.none}</p>
      ) : (
        <ul className="mt-1 grid gap-1 text-sm text-ink">
          {record.notes.map((n, i) => <li key={i}><strong>{n.room}</strong> : {n.text}</li>)}
        </ul>
      )}
      {record.signatureUrl && (
        <>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-ink/60">{t.signature}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={record.signatureUrl} alt="" className="mt-2 w-full max-w-xs rounded border border-sand-dim bg-white" />
        </>
      )}
    </div>
  );
}
