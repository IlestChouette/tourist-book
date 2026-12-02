import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Inventaire signé d'une réservation, vu par l'hôte propriétaire du logement.
export async function GET(_request, { params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const admin = createAdminClient();
  const { data: reservation } = await admin.from("reservations").select("id, properties(host_id)").eq("id", id).single();
  if (!reservation || reservation.properties?.host_id !== user.id) return NextResponse.json({ error: "Réservation introuvable" }, { status: 404 });

  const { data: record } = await admin.from("reservation_inventory").select("snapshot, notes, signature_path, signed_at").eq("reservation_id", id).maybeSingle();
  if (!record) return NextResponse.json({ record: null });

  let signatureUrl = null;
  if (record.signature_path) {
    const { data } = await admin.storage.from("identity").createSignedUrl(record.signature_path, 600);
    signatureUrl = data?.signedUrl ?? null;
  }
  return NextResponse.json({ record: { snapshot: record.snapshot, notes: record.notes, signedAt: record.signed_at, signatureUrl } });
}
