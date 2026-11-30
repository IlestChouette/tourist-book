"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { addDays, formatDayLong } from "@/lib/hotelTime";
import { Icon } from "./CahierIcons";
import NewConsigne from "./NewConsigne";
import EditConsigne from "./EditConsigne";
import EditHistory from "./EditHistory";
import PinPad from "./PinPad";
import SearchPanel from "./SearchPanel";
import { TONES, typeOf } from "@/lib/hotelTheme";

const focus = "focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-aqua-deep";
const bigBtn = `flex min-h-11 items-center justify-center gap-3 rounded-2xl px-4 text-base font-bold transition active:scale-[0.98] ${focus}`;
const timeFmt = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
const dayShortFmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" });
// « 28 oct. à 14:32 » : la date compte autant que l'heure pour une consigne qui passe d'un jour à l'autre.
const stamp = (v) => `${dayShortFmt.format(new Date(v))} à ${timeFmt.format(new Date(v))}`;

async function patch(id, body) {
  const res = await fetch(`/api/hotel/consignes/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (res.ok) return { ok: true, ...data };
  // « PIN incorrect » : message simple ; les autres refus gardent leur explication.
  return { error: res.status === 403 && data.error === "PIN incorrect." ? "Ce code n'est pas bon. Essayez encore." : data.error || "Une erreur est survenue. Réessayez." };
}

// Un écran, une action principale : écrire. Le reste se lit de haut en bas :
// d'abord ce qui est important pour tous, puis ce qu'il reste à faire.
export default function CahierClient({ showNames = false, hotelName, mode, today, initialItems, initialSent = [], managerHasPin = false, tags, places, customTypes, types, service = null, deviceServices = [], allServices = [] }) {
  const isManager = mode === "manager";
  const [day, setDay] = useState(today);
  const [items, setItems] = useState(initialItems);
  const [creating, setCreating] = useState(false);
  const [suiteOf, setSuiteOf] = useState(null); // la consigne à laquelle on ajoute une suite
  const [editing, setEditing] = useState(null); // la consigne en cours de modification
  const [sheet, setSheet] = useState(null); // { id, action, until? }
  const [sheetError, setSheetError] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [showDate, setShowDate] = useState(false);
  const [team, setTeam] = useState("");
  const [notice, setNotice] = useState("");
  const [searching, setSearching] = useState(false);
  const [sent, setSent] = useState(initialSent);
  const [filterService, setFilterService] = useState(""); // manager : filtrer par service
  const tagName = useMemo(() => Object.fromEntries(tags.map((t) => [t.id, t.name])), [tags]);
  const shifts = tags.filter((t) => t.kind === "shift");

  const load = useCallback(async (d) => {
    const res = await fetch(`/api/hotel/cahier?day=${d}${filterService ? `&service=${filterService}` : ""}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setItems(data.items);
      setSent(data.sent ?? []);
    }
  }, [filterService]);

  useEffect(() => {
    if (day === today && !filterService) return;
    load(day);
  }, [day, today, filterService, load]);

  async function switchService(id) {
    // Service d'un autre hôtel du même poste : on passe par l'adresse de cet hôtel.
    const target = deviceServices.find((s) => s.id === id);
    if (target?.hotelSlug && target.hotelId !== deviceServices.find((s) => s.id === service?.id)?.hotelId) {
      window.location.assign(`/api/hotel/service?serviceId=${id}&next=${encodeURIComponent(`/hotel/${target.hotelSlug}/cahier`)}`);
      return;
    }
    await fetch("/api/hotel/service", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ serviceId: id }) });
    window.location.reload();
  }
  const serviceName = Object.fromEntries(allServices.map((s) => [s.id, s.name]));

  // Le poste de réception reste ouvert toute la journée : la page se met à jour
  // toute seule pour que les messages des autres équipes apparaissent.
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load(day);
    }, 60000);
    return () => clearInterval(timer);
  }, [day, load]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(t);
  }, [notice]);

  const scoped = team ? items.filter((i) => i.tagIds.some((id) => tagName[id] === team)) : items;
  // Les suites s'affichent dans la carte de la consigne d'origine (si elle est sur la page).
  const scopedIds = new Set(scoped.map((i) => i.id));
  const kidsOf = new Map();
  for (const i of scoped) if (i.parentId && scopedIds.has(i.parentId)) kidsOf.set(i.parentId, [...(kidsOf.get(i.parentId) ?? []), i]);
  const top = scoped.filter((i) => !(i.parentId && scopedIds.has(i.parentId)));
  // Une consigne importante déjà terminée n'a plus à rester en haut de page.
  const pinned = top.filter((i) => i.pinned && !i.done);
  const rest = top.filter((i) => !(i.pinned && !i.done));
  const urgent = (i) => i.priority || i.carried;
  const pending = rest.filter((i) => !i.done).sort((a, b) => Number(urgent(b)) - Number(urgent(a)) || a.createdAt.localeCompare(b.createdAt));
  const done = rest.filter((i) => i.done);
  const todoCount = scoped.filter((i) => !i.done).length;

  async function run(id, body) {
    setBusy(true);
    setSheetError("");
    const result = await patch(id, body);
    setBusy(false);
    if (result.error) {
      setSheetError(result.error);
      return false;
    }
    await load(day);
    return result;
  }

  // Le manager est identifié d'office ; sur le poste de réception, on demande
  // le code à 4 chiffres, une fois par action.
  async function request(id, action, extra = {}) {
    // Le code personnel est demandé à tous, manager compris (sauf épingler / désépingler).
    const skipPin = isManager && (!managerHasPin || action === "pin" || action === "unpin");
    if (skipPin && !(action === "pin" && !extra.until)) {
      const ok = await run(id, { action, ...extra });
      if (ok) setNotice(action === "close" ? "C'est noté, merci !" : "C'est fait.");
      return;
    }
    setSheetError("");
    setComment("");
    setSheet({ id, action, ...extra });
  }

  async function confirmWithPin(pin) {
    const result = await run(sheet.id, { action: sheet.action, until: sheet.until, pin, ...(comment.trim() && (sheet.action === "close" || sheet.action === "ack") ? { comment: comment.trim() } : {}) });
    if (result) {
      if (sheet.action === "ack") {
        setNotice(result.already ? "Vous aviez déjà validé cette consigne." : result.complete ? "Merci ! Tout le service a validé." : "Merci, votre validation est enregistrée.");
      } else {
        setNotice(sheet.action === "close" ? "C'est noté, merci !" : "C'est fait.");
      }
      setSheet(null);
    }
  }

  const dayLabel = day === today ? "Aujourd'hui" : day === addDays(today, -1) ? "Hier" : day === addDays(today, 1) ? "Demain" : null;

  const card = (c) => (
    <li key={c.id} className={`rounded-2xl border-2 bg-sand p-4 print:break-inside-avoid ${c.done ? "border-sand-dim" : urgent(c) ? "border-terracotta-deep" : "border-sand-dim"}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="rounded-xl bg-ink px-3 py-1 text-lg font-bold tabular-nums text-sand">{c.placeName}</span>
        {(() => {
          const t = typeOf(customTypes, c.kind, c.typeId);
          return (
            <span className={`inline-flex items-center gap-2 rounded-xl px-3 py-1 text-sm font-bold ${TONES[t.tone] ?? TONES.neutre}`}>
              <Icon name={t.icon} className="h-5 w-5" /> {t.short}
            </span>
          );
        })()}
        {urgent(c) && !c.done && (
          <span className="rounded-xl bg-terracotta-deep px-3 py-1 text-sm font-bold text-sand-card">
            {c.carried ? `Pas fait depuis ${c.daysOpen} jour${c.daysOpen > 1 ? "s" : ""}` : "Urgent"}
          </span>
        )}
        {c.editedAt && <span className="rounded-xl bg-ink/[0.08] px-3 py-1 text-sm font-bold text-ink/70">Modifiée le {stamp(c.editedAt)}</span>}
        <span className="ml-auto text-sm tabular-nums text-ink/60">Écrite le {stamp(c.createdAt)}</span>
      </div>
      {c.parentBody && <p className="mt-3 rounded-xl bg-ink/[0.06] px-3 py-2 text-base text-ink/70">↪ Suite de : {c.parentBody}</p>}
      <p className="mt-3 whitespace-pre-wrap break-words text-lg leading-snug text-ink">{c.body}</p>
      {(kidsOf.get(c.id)?.length ?? 0) > 0 && (
        <ul className="mt-3 grid gap-2 border-l-4 border-aqua-deep pl-3">
          {kidsOf.get(c.id).map((k) => (
            <li key={k.id} className="rounded-xl bg-ink/[0.06] p-3">
              <p className="text-sm tabular-nums text-ink/60">Suite · écrite le {stamp(k.createdAt)}{showNames && k.createdByName ? ` par ${k.createdByName}` : ""}</p>
              <p className="mt-1 whitespace-pre-wrap break-words text-base leading-snug text-ink">{k.body}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 print:hidden">
                {k.done ? (
                  <span className="flex items-center gap-2 text-base font-bold text-aqua-deep"><Icon name="check" className="h-5 w-5" /> Terminé{k.closedAt ? ` le ${stamp(k.closedAt)}` : ""}</span>
                ) : (
                  <button type="button" onClick={() => request(k.id, k.requireAll && !isManager ? "ack" : "close")} className={`${bigBtn} bg-aqua-deep text-sand-card hover:bg-aqua-deep/90`}><Icon name="check" className="h-5 w-5" /> C'est fait</button>
                )}
                {(!k.done || isManager) && <button type="button" onClick={() => setEditing(k)} className={`${bigBtn} border-2 border-sand-dim text-ink/70`}>Modifier</button>}
              </div>
            </li>
          ))}
        </ul>
      )}
      {c.suitesCount > (kidsOf.get(c.id)?.length ?? 0) && <p className="mt-2 text-base text-ink/60">{c.suitesCount - (kidsOf.get(c.id)?.length ?? 0)} autre{c.suitesCount - (kidsOf.get(c.id)?.length ?? 0) > 1 ? "s" : ""} suite{c.suitesCount - (kidsOf.get(c.id)?.length ?? 0) > 1 ? "s" : ""} sur d'autres jours</p>}
      {showNames && c.editedAt && <EditHistory id={c.id} tags={tags} />}
      {c.tagIds.length > 0 && (
        <p className="mt-2 text-sm text-ink/60">Pour : {c.tagIds.map((id) => tagName[id]).filter(Boolean).join(", ")}</p>
      )}
      {showNames && (c.createdByName || c.closedByName) && (
        <p className="mt-1 text-base text-ink/50">
          Écrit par {c.createdByName}
          {c.closedByName ? ` · terminé par ${c.closedByName}` : ""}
        </p>
      )}
      {c.closedComment && (
        <p className="mt-2 rounded-xl bg-ink/[0.06] px-4 py-2 text-base text-ink">
          <span className="font-bold">Précision{showNames && c.closedByName ? ` de ${c.closedByName}` : ""} :</span> {c.closedComment}
        </p>
      )}
      {c.requireAll && c.ack && (
        <div className="mt-3 rounded-xl bg-ink/[0.06] px-4 py-3 text-base text-ink">
          <p className="font-bold">À valider par chaque personne · {c.ack.acked} sur {c.ack.expected} ont validé</p>
          {showNames && c.ack.missingNames?.length > 0 && <p className="mt-1 text-ink/70">Il manque : {c.ack.missingNames.join(", ")}</p>}
          {c.ack.comments?.length > 0 && (
            <ul className="mt-2 grid gap-1 text-ink/80">
              {c.ack.comments.map((x, i) => (
                <li key={i}><span className="font-bold">Précision{x.name ? ` de ${x.name}` : ""} :</span> {x.comment}</li>
              ))}
            </ul>
          )}
          {showNames && c.ack.ackNames?.length > 0 && <p className="mt-1 text-ink/70">Ont validé : {c.ack.ackNames.join(", ")}</p>}
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-3 print:hidden">
        {!c.done && c.requireAll && !isManager ? (
          <button type="button" onClick={() => request(c.id, "ack")} className={`${bigBtn} w-full bg-aqua-deep text-sand-card hover:bg-aqua-deep/90 sm:w-auto`}>
            <Icon name="check" className="h-5 w-5" /> Je valide (avec mon code)
          </button>
        ) : !c.done ? (
          <button type="button" onClick={() => request(c.id, "close")} className={`${bigBtn} w-full bg-aqua-deep text-sand-card hover:bg-aqua-deep/90 sm:w-auto`}>
            <Icon name="check" className="h-5 w-5" /> C'est fait
          </button>
        ) : (
          <span className="flex items-center gap-2 text-base font-bold text-aqua-deep">
            <Icon name="check" className="h-5 w-5" /> Terminé{c.closedAt ? ` le ${stamp(c.closedAt)}` : ""}
          </span>
        )}
        {c.done && isManager && (
          <button type="button" onClick={() => request(c.id, "reopen")} className={`${bigBtn} border-2 border-sand-dim text-ink/70`}>Remettre à faire</button>
        )}
        {!c.parentId && (
          <button type="button" onClick={() => setSuiteOf(c)} className={`${bigBtn} border-2 border-sand-dim text-ink/70`}>Ajouter une suite</button>
        )}
        {(!c.done || isManager) && (
          <button type="button" onClick={() => setEditing(c)} className={`${bigBtn} border-2 border-sand-dim text-ink/70`}>Modifier</button>
        )}
        {c.pinned ? (
          <button type="button" onClick={() => request(c.id, "unpin")} className={`${bigBtn} border-2 border-sand-dim text-ink/70`}>Ne plus garder en haut</button>
        ) : (
          !c.done && (
            <button type="button" onClick={() => request(c.id, "pin")} className={`${bigBtn} border-2 border-sand-dim text-ink/70`}>
              <Icon name="pin" className="h-6 w-6" /> Garder en haut
            </button>
          )
        )}
      </div>
    </li>
  );

  return (
    <div>
      {notice && (
        <div role="status" className="fixed inset-x-0 top-4 z-50 mx-auto w-fit max-w-[90vw] rounded-2xl bg-ink px-6 py-4 text-base font-bold text-sand shadow-xl print:hidden">
          <span className="flex items-center gap-3"><Icon name="check" className="h-5 w-5" /> {notice}</span>
        </div>
      )}

      {service && (
        <div className="mb-5 print:hidden">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-ink px-5 py-3 text-sand">
            <span className="text-sm font-bold uppercase tracking-widest text-sand/70">Cahier de</span>
            <span className="text-2xl font-bold">{service.name}</span>
          </div>
          {deviceServices.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Services de cet appareil">
              {deviceServices.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={s.id === service.id}
                  onClick={() => s.id !== service.id && switchService(s.id)}
                  className={`${bigBtn} border-2 ${s.id === service.id ? "border-ink bg-ink text-sand" : "border-sand-dim bg-sand text-ink hover:border-ink"}`}
                >
                  {s.name}
                  {new Set(deviceServices.map((d) => d.hotelId)).size > 1 && <span className="ml-2 text-sm font-normal opacity-70">· {s.hotelName}</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {isManager && allServices.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2 print:hidden" aria-label="Filtrer par service">
          <button type="button" aria-pressed={filterService === ""} onClick={() => setFilterService("")} className={`${bigBtn} border-2 ${filterService === "" ? "border-ink bg-ink text-sand" : "border-sand-dim bg-sand text-ink"}`}>Tous les services</button>
          {allServices.map((s) => (
            <button key={s.id} type="button" aria-pressed={filterService === s.id} onClick={() => setFilterService(s.id)} className={`${bigBtn} border-2 ${filterService === s.id ? "border-ink bg-ink text-sand" : "border-sand-dim bg-sand text-ink"}`}>{s.name}</button>
          ))}
        </div>
      )}
      <h1 className="text-2xl font-bold text-ink">{dayLabel ?? formatDayLong(day)}</h1>
      {dayLabel && <p className="mt-1 text-lg capitalize text-ink/70">{formatDayLong(day)}</p>}
      <p className="mt-3 text-lg font-bold text-ink">
        {todoCount === 0 ? (
          <span className="text-aqua-deep">Tout est à jour. Merci !</span>
        ) : (
          <>Il reste {todoCount} chose{todoCount > 1 ? "s" : ""} à faire.</>
        )}
      </p>

      <button type="button" onClick={() => setCreating(true)} className={`mt-6 flex h-14 w-full items-center justify-center gap-4 rounded-2xl bg-[var(--cahier-accent,#d9763a)] text-xl font-bold text-[var(--cahier-accent-text,#223339)] shadow-[0_8px_20px_-10px_rgba(120,60,20,0.6)] transition hover:brightness-95 active:scale-[0.99] print:hidden ${focus}`}>
        <Icon name="plus" className="h-6 w-6" /> Écrire une consigne
      </button>

      <SearchPanel customTypes={customTypes} tagName={tagName} onActive={setSearching} />

      <div className={searching ? "hidden" : undefined}>
      <div className="mt-4 flex flex-wrap gap-3 print:hidden">
        <button type="button" onClick={() => setDay(addDays(day, -1))} className={`${bigBtn} border-2 border-sand-dim bg-sand text-ink`}><Icon name="back" className="h-6 w-6" /> Hier</button>
        {day !== today && <button type="button" onClick={() => setDay(today)} className={`${bigBtn} border-2 border-aqua-deep bg-sand text-aqua-deep`}>Aujourd'hui</button>}
        <button type="button" onClick={() => setDay(addDays(day, 1))} className={`${bigBtn} border-2 border-sand-dim bg-sand text-ink`}>Demain <Icon name="next" className="h-6 w-6" /></button>
        <button type="button" onClick={() => setShowDate((v) => !v)} className={`${bigBtn} text-ink/70 underline underline-offset-4`}>Choisir un autre jour</button>
      </div>
      {showDate && (
        <input type="date" value={day} onChange={(e) => e.target.value && (setDay(e.target.value), setShowDate(false))} aria-label="Choisir un jour" className="mt-3 h-12 w-auto rounded-2xl border-2 border-sand-dim bg-sand px-5 text-base text-ink print:hidden" />
      )}

      {pinned.length > 0 && (
        <section className="mt-10">
          <h2 className="flex items-center gap-3 text-xl font-bold text-ink"><Icon name="pin" className="h-6 w-6 text-terracotta-deep" /> Important pour tout le monde</h2>
          <ul className="mt-3 grid gap-3 lg:grid-cols-2 lg:items-start">{pinned.map(card)}</ul>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-bold text-ink">À faire <span className="text-ink/50">({pending.length})</span></h2>
        {pending.length === 0 ? (
          <p className="mt-4 rounded-2xl border-2 border-dashed border-sand-dim bg-sand p-8 text-center text-lg text-ink/70">Rien à faire pour le moment.</p>
        ) : (
          <ul className="mt-3 grid gap-3 lg:grid-cols-2 lg:items-start">{pending.map(card)}</ul>
        )}
      </section>

      {done.length > 0 && (
        <section className="mt-10">
          <button type="button" onClick={() => setShowDone((v) => !v)} aria-expanded={showDone} className={`flex w-full items-center justify-between rounded-2xl border-2 border-sand-dim bg-sand px-5 py-4 text-left text-lg font-bold text-ink print:hidden ${focus}`}>
            <span>Déjà fait ({done.length})</span>
            <span className="text-sm text-aqua-deep">{showDone ? "Cacher" : "Voir"}</span>
          </button>
          <ul className={`mt-3 grid gap-3 lg:grid-cols-2 lg:items-start ${showDone ? "" : "hidden print:grid"}`}>{done.map(card)}</ul>
        </section>
      )}

      </div>

      {sent.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-ink">Envoyées à d'autres services <span className="text-ink/50">({sent.length})</span></h2>
          <ul className="mt-3 grid gap-3 lg:grid-cols-2 lg:items-start">
            {sent.map((c) => (
              <li key={c.id} className="rounded-2xl border-2 border-sand-dim bg-sand p-4 print:break-inside-avoid">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="rounded-xl bg-ink px-3 py-1 text-lg font-bold tabular-nums text-sand">{c.placeName}</span>
                  <span className="rounded-xl bg-aqua-deep/10 px-3 py-1 text-sm font-bold text-aqua-deep">→ {c.toServiceName}</span>
                  <span className={`rounded-xl px-3 py-1 text-sm font-bold ${c.done ? "bg-aqua-deep text-sand-card" : "bg-terracotta/30 text-terracotta-deep"}`}>
                    {c.done ? `Fait${c.closedAt ? ` le ${stamp(c.closedAt)}` : ""}` : "Pas encore fait"}
                  </span>
                </div>
                <p className="mt-3 whitespace-pre-wrap break-words text-lg leading-snug text-ink">{c.body}</p>
                {c.requireAll && c.ack && <p className="mt-1 text-sm text-ink/60">{c.ack.acked} sur {c.ack.expected} ont validé</p>}
                {c.done && c.closedByName && <p className="mt-1 text-sm text-ink/60">Clôturé par {c.closedByName}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12 print:hidden">
        <button type="button" onClick={() => setShowTools((v) => !v)} aria-expanded={showTools} className={`${bigBtn} border-2 border-sand-dim bg-sand text-ink`}>
          <Icon name="print" className="h-6 w-6" /> Imprimer ou télécharger
        </button>
        {showTools && (
          <div className="mt-4 grid gap-3 rounded-2xl border-2 border-sand-dim bg-sand p-5">
            <button type="button" onClick={() => window.print()} className={`${bigBtn} justify-start border-2 border-sand-dim bg-sand text-ink`}><Icon name="print" className="h-5 w-5" /> Imprimer cette journée</button>
            <a href={`/api/hotel/pdf?day=${day}`} className={`${bigBtn} justify-start border-2 border-sand-dim bg-sand text-ink`}><Icon name="download" className="h-5 w-5" /> Télécharger en PDF</a>
            <a href={`/api/hotel/cahier-csv?day=${day}`} className={`${bigBtn} justify-start border-2 border-sand-dim bg-sand text-ink`}><Icon name="download" className="h-5 w-5" /> Télécharger pour Excel</a>
            {shifts.length > 0 && (
              <div className="mt-2">
                <p className="text-base font-bold text-ink">Voir seulement une équipe :</p>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <button type="button" aria-pressed={team === ""} onClick={() => setTeam("")} className={`${bigBtn} border-2 ${team === "" ? "border-aqua-deep bg-aqua-deep text-sand-card" : "border-sand-dim bg-sand text-ink"}`}>Tout le monde</button>
                  {shifts.map((s) => (
                    <button key={s.id} type="button" aria-pressed={team === s.name} onClick={() => setTeam(s.name)} className={`${bigBtn} border-2 ${team === s.name ? "border-aqua-deep bg-aqua-deep text-sand-card" : "border-sand-dim bg-sand text-ink"}`}>{s.name[0].toUpperCase() + s.name.slice(1)}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {(creating || suiteOf) && (
        <NewConsigne
          parent={suiteOf}
          isManager={isManager}
          managerHasPin={managerHasPin}
          today={today}
          defaultDay={day < today ? today : day}
          tags={tags}
          places={places}
          types={types}
          services={allServices}
          defaultServiceIds={service ? [service.id] : []}
          onClose={() => { setCreating(false); setSuiteOf(null); }}
          onCreated={() => { setCreating(false); setSuiteOf(null); setNotice("C'est enregistré !"); load(day); }}
        />
      )}

      {editing && (
        <EditConsigne
          c={editing}
          tags={tags}
          places={places}
          types={types}
          isManager={isManager}
          managerHasPin={managerHasPin}
          onClose={() => setEditing(null)}
          onSaved={(r) => { setEditing(null); setNotice(r?.unchanged ? "Rien n'a changé." : "Modification enregistrée."); load(day); }}
        />
      )}

      {sheet && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-[#12202a]/60 sm:items-center print:hidden" role="dialog" aria-modal="true">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-sand-card p-6 sm:rounded-2xl">
            {sheet.action === "pin" && !sheet.until ? (
              <>
                <h2 className="text-xl font-bold text-ink">Garder en haut combien de temps ?</h2>
                <div className="mt-5 grid gap-3">
                  {[[1, "1 jour"], [7, "1 semaine"], [30, "1 mois"]].map(([n, text]) => (
                    <button key={n} type="button" onClick={() => (isManager ? (setSheet(null), run(sheet.id, { action: "pin", until: addDays(today, n) }).then((ok) => ok && setNotice("C'est fait."))) : setSheet({ ...sheet, until: addDays(today, n) }))} className={`${bigBtn} border-2 border-sand-dim bg-sand text-ink hover:border-aqua-deep`}>{text}</button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2 className="text-center text-xl font-bold text-ink">
                  {sheet.action === "close" ? "Qui a fait ça ?" : sheet.action === "ack" ? "Qui valide ?" : "Votre code personnel"}
                </h2>
                <p className="mt-2 text-center text-base text-ink/70">Essayez avec votre code de badgeuse ou de contrôle d'accès : celui de votre arrivée et de votre départ.</p>
                <p className="mb-5 mt-1 text-center text-sm text-ink/60">4 chiffres.</p>
                {(sheet.action === "close" || sheet.action === "ack") && (
                  <label className="mb-5 grid gap-2">
                    <span className="text-base font-bold text-ink">Une précision à ajouter ? <span className="font-normal text-ink/60">(facultatif)</span></span>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      maxLength={500}
                      rows={3}
                      placeholder="Ex. : fuite réparée, à surveiller demain ; client prévenu."
                      className="w-full rounded-xl border-2 border-sand-dim bg-sand p-3 text-lg text-ink"
                    />
                  </label>
                )}
                <PinPad busy={busy} message={sheetError} onComplete={confirmWithPin} />
              </>
            )}
            <button type="button" onClick={() => setSheet(null)} className={`${bigBtn} mt-6 w-full text-ink/70 underline underline-offset-4`}>Annuler</button>
          </div>
        </div>
      )}
    </div>
  );
}
