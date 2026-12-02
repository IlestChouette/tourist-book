import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { cleanRooms } from "@/lib/inventory";

// Inventaire d'un logement, côté hôte. Plan Premium uniquement.
async function ownedPremium(propertyId) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: NextResponse.json({ error: "Non authentifié" }, { status: 401 }) };
  if (!propertyId) return { error: NextResponse.json({ error: "Données invalides" }, { status: 400 }) };

  const admin = createAdminClient();
  const { data: property } = await admin.from("properties").select("id, host_id, plan, inventory_enabled, inventory").eq("id", propertyId).single();
  if (!property || property.host_id !== user.id) return { error: NextResponse.json({ error: "Logement introuvable" }, { status: 404 }) };
  if (property.plan !== "premium") return { error: NextResponse.json({ error: "L'inventaire est disponible avec le plan Premium." }, { status: 403 }) };
  return { admin, property };
}

export async function GET(request) {
  const r = await ownedPremium(new URL(request.url).searchParams.get("propertyId"));
  if (r.error) return r.error;
  return NextResponse.json({ enabled: Boolean(r.property.inventory_enabled), rooms: r.property.inventory ?? [] });
}

export async function PUT(request) {
  const { propertyId, enabled, rooms } = await request.json();
  const r = await ownedPremium(propertyId);
  if (r.error) return r.error;
  const clean = cleanRooms(rooms);
  if (!clean) return NextResponse.json({ error: "Données invalides" }, { status: 400 });
  if (enabled && clean.length === 0) return NextResponse.json({ error: "Ajoutez au moins une pièce avec un objet avant d'activer l'inventaire." }, { status: 400 });

  const { error } = await r.admin.from("properties").update({ inventory_enabled: Boolean(enabled), inventory: clean }).eq("id", propertyId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ enabled: Boolean(enabled), rooms: clean });
}
