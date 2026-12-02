import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPropertyBySlug, hasActiveSubscription } from "@/lib/properties";
import { cleanNotes, windowOpen } from "@/lib/inventory";
import { sendInventorySignedNotification } from "@/lib/email";

// Inventaire côté voyageur. Il faut : plan Premium, abonnement actif, inventaire activé par l'hôte,
// et une réservation reconnue par le cookie posé au check-in (guest_<slug>).
async function load(slug) {
  const property = slug ? await getPropertyBySlug(slug) : null;
  const rooms = property?.inventory ?? [];
  if (!property || property.plan !== "premium" || !hasActiveSubscription(property) || !property.inventory_enabled || rooms.length === 0) {
    return { error: NextResponse.json({ error: "Inventaire indisponible" }, { status: 404 }) };
  }
  const reservationId = (await cookies()).get(`guest_${slug}`)?.value;
  const admin = createAdminClient();
  const { data: reservation } = reservationId
    ? await admin.from("reservations").select("id, guest_name, property_id").eq("id", reservationId).eq("property_id", property.id).maybeSingle()
    : { data: null };
  if (!reservation) return { error: NextResponse.json({ error: "Faites d'abord votre check-in." }, { status: 403 }) };
  return { admin, property, reservation, rooms };
}

const view = (record) => (record ? { notes: record.notes, signedAt: record.signed_at, open: windowOpen(record.signed_at) } : null);

export async function GET(request) {
  const r = await load(new URL(request.url).searchParams.get("slug"));
  if (r.error) return r.error;
  const { data: record } = await r.admin.from("reservation_inventory").select("snapshot, notes, signed_at").eq("reservation_id", r.reservation.id).maybeSingle();
  return NextResponse.json({ rooms: record?.snapshot ?? r.rooms, record: view(record) });
}

export async function POST(request) {
  const body = await request.json();
  const r = await load(body.slug);
  if (r.error) return r.error;
  const { admin, property, reservation, rooms } = r;

  const { data: existing } = await admin.from("reservation_inventory").select("snapshot, notes, signed_at").eq("reservation_id", reservation.id).maybeSingle();

  // Remarque après signature : seulement pendant la fenêtre de 4 h.
  if (body.action === "note") {
    if (!existing) return NextResponse.json({ error: "Inventaire non signé" }, { status: 400 });
    if (!windowOpen(existing.signed_at)) return NextResponse.json({ error: "Le délai pour signaler une différence est terminé." }, { status: 403 });
    const added = cleanNotes([{ room: body.room, text: body.text }], existing.snapshot);
    if (!added.length) return NextResponse.json({ error: "Données invalides" }, { status: 400 });
    const notes = [...existing.notes, ...added].slice(-30);
    await admin.from("reservation_inventory").update({ notes }).eq("reservation_id", reservation.id);
    return NextResponse.json({ record: view({ ...existing, notes }) });
  }

  if (body.action !== "sign") return NextResponse.json({ error: "Données invalides" }, { status: 400 });
  if (existing) return NextResponse.json({ error: "Inventaire déjà signé" }, { status: 409 });

  const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(body.signature ?? "");
  const png = m && m[1].length < 400000 ? Buffer.from(m[1], "base64") : null;
  if (!png || png.subarray(1, 4).toString() !== "PNG") return NextResponse.json({ error: "Signature manquante" }, { status: 400 });

  const signaturePath = `${reservation.id}/inventaire-firma.png`;
  const { error: upError } = await admin.storage.from("identity").upload(signaturePath, png, { contentType: "image/png", upsert: true });
  if (upError) return NextResponse.json({ error: upError.message }, { status: 500 });

  const notes = cleanNotes(body.notes, rooms);
  const { data: record, error } = await admin
    .from("reservation_inventory")
    .insert({ reservation_id: reservation.id, property_id: property.id, snapshot: rooms, notes, signature_path: signaturePath })
    .select("notes, signed_at")
    .single();
  if (error) return NextResponse.json({ error: error.code === "23505" ? "Inventaire déjà signé" : error.message }, { status: error.code === "23505" ? 409 : 500 });

  try {
    const { data: host } = await admin.from("hosts").select("email").eq("id", property.host_id).maybeSingle();
    await sendInventorySignedNotification({ hostEmail: host?.email, propertyName: property.name, guestName: reservation.guest_name, notesCount: notes.length });
  } catch (err) {
    console.error("sendInventorySignedNotification failed:", err);
  }
  return NextResponse.json({ record: view(record) }, { status: 201 });
}
