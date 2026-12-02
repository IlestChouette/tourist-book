"use client";

import { useEffect, useRef, useState } from "react";

const content = {
  fr: {
    loading: "Chargement…",
    intro: "Vérifiez que tout est là, puis signez. Après la signature, vous avez 4 heures pour signaler une différence.",
    report: "Signaler une différence",
    placeholder: "Ce qui manque, est abîmé ou différent…",
    signature: "Signature",
    hint: "Signez avec le doigt ou la souris.",
    clear: "Effacer",
    sign: "Je confirme et je signe",
    sending: "Envoi…",
    signedOn: (d) => `Inventaire signé le ${d}`,
    noNotes: "Aucune différence signalée.",
    notesTitle: "Différences signalées",
    addTitle: "Signaler une autre différence",
    room: "Pièce",
    send: "Envoyer",
    closed: "Le délai pour signaler une différence est terminé.",
    error: "Une erreur est survenue, réessayez.",
  },
  en: {
    loading: "Loading…",
    intro: "Check that everything is there, then sign. After signing, you have 4 hours to report a difference.",
    report: "Report a difference",
    placeholder: "What is missing, damaged or different…",
    signature: "Signature",
    hint: "Sign with your finger or mouse.",
    clear: "Clear",
    sign: "I confirm and sign",
    sending: "Sending…",
    signedOn: (d) => `Inventory signed on ${d}`,
    noNotes: "No difference reported.",
    notesTitle: "Reported differences",
    addTitle: "Report another difference",
    room: "Room",
    send: "Send",
    closed: "The time to report a difference is over.",
    error: "Something went wrong, try again.",
  },
  es: {
    loading: "Cargando…",
    intro: "Comprueba que todo está, y firma. Tras firmar tienes 4 horas para señalar una diferencia.",
    report: "Señalar una diferencia",
    placeholder: "Lo que falta, está dañado o es distinto…",
    signature: "Firma",
    hint: "Firma con el dedo o el ratón.",
    clear: "Borrar",
    sign: "Confirmo y firmo",
    sending: "Enviando…",
    signedOn: (d) => `Inventario firmado el ${d}`,
    noNotes: "Ninguna diferencia señalada.",
    notesTitle: "Diferencias señaladas",
    addTitle: "Señalar otra diferencia",
    room: "Estancia",
    send: "Enviar",
    closed: "El plazo para señalar una diferencia ha terminado.",
    error: "Ha ocurrido un error, inténtalo de nuevo.",
  },
};

const BTN = "rounded bg-terracotta px-5 py-3 font-bold text-ink transition-colors hover:bg-terracotta-deep disabled:opacity-50";
const FIELD = "w-full rounded border border-sand-dim bg-sand-card p-3 text-sm text-ink";

export default function InventoryGuest({ slug, locale = "fr" }) {
  const t = content[locale] ?? content.fr;
  const [state, setState] = useState({ status: "loading", rooms: [], record: null, message: "" });
  const [diffs, setDiffs] = useState({}); // pièce -> texte (null = champ fermé)
  const [hasSignature, setHasSignature] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [extra, setExtra] = useState({ room: "", text: "" });
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    fetch(`/api/inventory/guest?slug=${encodeURIComponent(slug)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) return setState({ status: "error", rooms: [], record: null, message: data.error ?? t.error });
        setState({ status: "ready", rooms: data.rooms, record: data.record, message: "" });
        setExtra({ room: data.rooms[0]?.name ?? "", text: "" });
      })
      .catch(() => setState({ status: "error", rooms: [], record: null, message: t.error }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const point = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return [(e.clientX - rect.left) * (canvasRef.current.width / rect.width), (e.clientY - rect.top) * (canvasRef.current.height / rect.height)];
  };
  function startDrawing(e) {
    const ctx = canvasRef.current.getContext("2d");
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(...point(e));
  }
  function draw(e) {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#141413";
    ctx.lineTo(...point(e));
    ctx.stroke();
    setHasSignature(true);
  }
  function clearSignature() {
    const c = canvasRef.current;
    c.getContext("2d").clearRect(0, 0, c.width, c.height);
    setHasSignature(false);
  }

  async function post(payload) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/inventory/guest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, ...payload }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? t.error);
      setState((s) => ({ ...s, record: data.record }));
      setExtra((x) => ({ ...x, text: "" }));
    } catch (err) {
      setError(err.message || t.error);
    } finally {
      setBusy(false);
    }
  }

  if (state.status === "loading") return <p className="text-ink/70">{t.loading}</p>;
  if (state.status === "error") return <p className="text-ink/70">{state.message}</p>;

  const { rooms, record } = state;
  const signedAt = record && new Date(record.signedAt).toLocaleString(locale === "fr" ? "fr-FR" : locale === "es" ? "es-ES" : "en-GB", { dateStyle: "long", timeStyle: "short" });

  if (record) {
    return (
      <div className="grid gap-4">
        <p className="font-bold text-sage">{t.signedOn(signedAt)}</p>
        <div className="rounded border border-sand-dim bg-sand-card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-ink/60">{t.notesTitle}</p>
          {record.notes.length === 0 ? (
            <p className="mt-2 text-sm text-ink/70">{t.noNotes}</p>
          ) : (
            <ul className="mt-2 grid gap-2 text-sm text-ink">
              {record.notes.map((n, i) => <li key={i}><strong>{n.room}</strong> : {n.text}</li>)}
            </ul>
          )}
        </div>
        {record.open ? (
          <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); post({ action: "note", room: extra.room, text: extra.text }); }}>
            <p className="text-sm font-bold text-ink">{t.addTitle}</p>
            <select value={extra.room} onChange={(e) => setExtra({ ...extra, room: e.target.value })} className={FIELD} aria-label={t.room}>
              {rooms.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
            </select>
            <textarea value={extra.text} onChange={(e) => setExtra({ ...extra, text: e.target.value })} maxLength={500} rows={3} placeholder={t.placeholder} className={FIELD} />
            {error && <p className="text-sm text-terracotta-deep">{error}</p>}
            <button type="submit" disabled={busy || !extra.text.trim()} className={BTN}>{busy ? t.sending : t.send}</button>
          </form>
        ) : (
          <p className="text-sm text-ink/70">{t.closed}</p>
        )}
      </div>
    );
  }

  const notes = Object.entries(diffs).filter(([, v]) => v && v.trim()).map(([room, text]) => ({ room, text }));
  return (
    <div className="grid gap-4">
      <p className="text-ink/80">{t.intro}</p>
      {rooms.map((r) => (
        <div key={r.name} className="rounded border border-sand-dim bg-sand-card p-4">
          <h3 className="font-bold text-ink">{r.name}</h3>
          <ul className="mt-2 grid list-disc gap-1 pl-5 text-sm text-ink/80">
            {r.items.map((it, i) => <li key={i}>{it}</li>)}
          </ul>
          {diffs[r.name] == null ? (
            <button type="button" onClick={() => setDiffs({ ...diffs, [r.name]: "" })} className="mt-3 text-sm font-bold text-aqua-deep underline underline-offset-2">{t.report}</button>
          ) : (
            <textarea value={diffs[r.name]} onChange={(e) => setDiffs({ ...diffs, [r.name]: e.target.value })} maxLength={500} rows={3} placeholder={t.placeholder} className={`${FIELD} mt-3`} />
          )}
        </div>
      ))}
      <div className="grid gap-1.5">
        <span className="text-xs font-bold uppercase tracking-wider text-ink/60">{t.signature}</span>
        <canvas ref={canvasRef} width={500} height={150} onPointerDown={startDrawing} onPointerMove={draw} onPointerUp={() => (drawingRef.current = false)} onPointerLeave={() => (drawingRef.current = false)} className="w-full touch-none rounded border border-sand-dim bg-sand-card" />
        <div className="flex items-center justify-between">
          <span className="text-xs text-ink/60">{t.hint}</span>
          <button type="button" onClick={clearSignature} className="text-xs font-bold text-aqua-deep underline underline-offset-2">{t.clear}</button>
        </div>
      </div>
      {error && <p className="text-sm text-terracotta-deep">{error}</p>}
      <button type="button" disabled={busy || !hasSignature} onClick={() => post({ action: "sign", signature: canvasRef.current.toDataURL("image/png"), notes })} className={BTN}>
        {busy ? t.sending : t.sign}
      </button>
    </div>
  );
}
