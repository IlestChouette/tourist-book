"use client";

import { use, useEffect, useState } from "react";
import Hero from "@/components/Hero";
import { useClientLocale } from "@/lib/i18n/clientLocale";

const content = {
  fr: {
    eyebrow: "Panel hôtelier",
    back: "Logement",
    title: "Inventaire du logement",
    loading: "Chargement…",
    premiumOnly: "L'inventaire est disponible avec le plan Premium.",
    intro: "Listez ce qui se trouve dans le logement, pièce par pièce. Le voyageur le vérifie et le signe à son arrivée, et peut signaler une différence pendant 4 heures. Pour pouvoir signer, le voyageur doit d'abord avoir fait son check-in : la signature est liée à la personne identifiée.",
    enable: "Proposer l'inventaire dans le livret",
    room: "Pièce",
    roomPlaceholder: "Ex : Salon",
    items: "Objets (un par ligne)",
    itemsPlaceholder: "Canapé\n2 verres à vin\nTélécommande",
    add: "Ajouter une pièce",
    remove: "Supprimer cette pièce",
    save: "Enregistrer",
    saving: "Enregistrement…",
    saved: "Enregistré.",
    error: "Une erreur est survenue, réessayez.",
  },
  en: {
    eyebrow: "Host panel",
    back: "Property",
    title: "Property inventory",
    loading: "Loading…",
    premiumOnly: "The inventory is available with the Premium plan.",
    intro: "List what is in the property, room by room. The guest checks and signs it on arrival, and can report a difference for 4 hours. To sign, the guest must have completed check-in first: the signature is tied to the identified person.",
    enable: "Offer the inventory in the welcome book",
    room: "Room",
    roomPlaceholder: "E.g. Living room",
    items: "Items (one per line)",
    itemsPlaceholder: "Sofa\n2 wine glasses\nRemote control",
    add: "Add a room",
    remove: "Remove this room",
    save: "Save",
    saving: "Saving…",
    saved: "Saved.",
    error: "Something went wrong, try again.",
  },
  es: {
    eyebrow: "Panel del anfitrión",
    back: "Alojamiento",
    title: "Inventario del alojamiento",
    loading: "Cargando…",
    premiumOnly: "El inventario está disponible con el plan Premium.",
    intro: "Enumera lo que hay en el alojamiento, estancia por estancia. El viajero lo comprueba y lo firma al llegar, y puede señalar una diferencia durante 4 horas. Para poder firmar, el viajero debe haber hecho antes el check-in: la firma queda ligada a la persona identificada.",
    enable: "Ofrecer el inventario en el livret",
    room: "Estancia",
    roomPlaceholder: "Ej.: Salón",
    items: "Objetos (uno por línea)",
    itemsPlaceholder: "Sofá\n2 copas de vino\nMando a distancia",
    add: "Añadir una estancia",
    remove: "Eliminar esta estancia",
    save: "Guardar",
    saving: "Guardando…",
    saved: "Guardado.",
    error: "Ha ocurrido un error, inténtalo de nuevo.",
  },
};

const FIELD = "w-full rounded border border-sand-dim bg-sand-card p-3 text-ink";

export default function InventoryPage({ params }) {
  const { id } = use(params);
  const locale = useClientLocale();
  const t = content[locale] ?? content.fr;
  const [state, setState] = useState("loading"); // loading | premium | ready
  const [enabled, setEnabled] = useState(false);
  const [rooms, setRooms] = useState([{ name: "", text: "" }]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/inventory?propertyId=${id}`)
      .then(async (res) => {
        if (res.status === 403) return setState("premium");
        const data = await res.json();
        if (!res.ok) return setState("premium");
        setEnabled(data.enabled);
        if (data.rooms.length) setRooms(data.rooms.map((r) => ({ name: r.name, text: r.items.join("\n") })));
        setState("ready");
      })
      .catch(() => setState("premium"));
  }, [id]);

  const edit = (i, patch) => setRooms((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/inventory", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId: id, enabled, rooms: rooms.map((r) => ({ name: r.name, items: r.text.split("\n") })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? t.error);
      setRooms(data.rooms.length ? data.rooms.map((r) => ({ name: r.name, text: r.items.join("\n") })) : [{ name: "", text: "" }]);
      setMessage(t.saved);
    } catch (err) {
      setMessage(err.message || t.error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="flex-1">
      <Hero backHref={`/panel/alojamientos/${id}`} backLabel={t.back} eyebrow={t.eyebrow} title={t.title} />
      <section className="mx-auto max-w-2xl px-6 py-10">
        {state === "loading" && <p className="text-ink/70">{t.loading}</p>}
        {state === "premium" && <p className="text-ink/70">{t.premiumOnly}</p>}
        {state === "ready" && (
          <div className="grid gap-5">
            <p className="text-ink/80">{t.intro}</p>
            <label className="flex items-center gap-3 font-bold text-ink">
              <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="h-5 w-5" />
              {t.enable}
            </label>
            {rooms.map((r, i) => (
              <div key={i} className="grid gap-2 rounded border border-sand-dim bg-sand-card p-4">
                <label className="grid gap-1 text-sm font-bold text-ink">
                  {t.room}
                  <input value={r.name} onChange={(e) => edit(i, { name: e.target.value })} maxLength={60} placeholder={t.roomPlaceholder} className={FIELD} />
                </label>
                <label className="grid gap-1 text-sm font-bold text-ink">
                  {t.items}
                  <textarea value={r.text} onChange={(e) => edit(i, { text: e.target.value })} rows={5} placeholder={t.itemsPlaceholder} className={`${FIELD} font-normal`} />
                </label>
                {rooms.length > 1 && (
                  <button type="button" onClick={() => setRooms((rs) => rs.filter((_, j) => j !== i))} className="justify-self-start text-sm font-bold text-terracotta-deep underline underline-offset-2">{t.remove}</button>
                )}
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => setRooms((rs) => [...rs, { name: "", text: "" }])} className="rounded border border-aqua-deep px-5 py-3 font-bold text-aqua-deep transition-colors hover:bg-aqua-deep hover:text-sand-card">{t.add}</button>
              <button type="button" onClick={save} disabled={saving} className="rounded bg-terracotta px-5 py-3 font-bold text-ink transition-colors hover:bg-terracotta-deep disabled:opacity-50">{saving ? t.saving : t.save}</button>
              {message && <span className="text-sm text-ink/80" role="status">{message}</span>}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
