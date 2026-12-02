-- Inventaire du logement (plan Premium) : optionnel, désactivé par défaut.
-- Le voyageur le confirme et le signe à son arrivée ; il peut signaler une différence pendant 4 h.

alter table properties add column if not exists inventory_enabled boolean not null default false;
-- [{ "name": "Salon", "items": ["Canapé", "2 verres à vin"] }, ...]
alter table properties add column if not exists inventory jsonb not null default '[]'::jsonb;

create table if not exists reservation_inventory (
  id uuid primary key default gen_random_uuid(),
  reservation_id uuid not null unique references reservations(id) on delete cascade,
  property_id uuid not null references properties(id) on delete cascade,
  -- La liste telle qu'elle était au moment de la signature (elle peut changer ensuite).
  snapshot jsonb not null,
  -- [{ "room": "Salon", "text": "...", "at": "2026-12-02T10:00:00Z" }]
  notes jsonb not null default '[]'::jsonb,
  -- Chemin de la signature dans le bucket privé "identity".
  signature_path text,
  signed_at timestamptz not null default now()
);

-- RLS activée sans aucune règle : seul le serveur (service_role) y accède, comme pour l'identité.
alter table reservation_inventory enable row level security;
