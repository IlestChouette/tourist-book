export const INVENTORY_WINDOW_HOURS = 4;
const MAX_ROOMS = 20;
const MAX_ITEMS = 60;
const MAX_NOTES = 30;

// Pièces : [{ name, items: string[] }]. Les pièces vides sont ignorées. Renvoie null si l'entrée n'est pas une liste.
export function cleanRooms(input) {
  if (!Array.isArray(input)) return null;
  return input
    .slice(0, MAX_ROOMS)
    .map((r) => ({
      name: String(r?.name ?? "").trim().slice(0, 60),
      items: (Array.isArray(r?.items) ? r.items : [])
        .map((s) => String(s).trim().slice(0, 120))
        .filter(Boolean)
        .slice(0, MAX_ITEMS),
    }))
    .filter((r) => r.name && r.items.length);
}

// Remarques du voyageur : seulement sur des pièces de la liste, texte court.
export function cleanNotes(input, rooms) {
  if (!Array.isArray(input)) return [];
  const names = new Set(rooms.map((r) => r.name));
  const at = new Date().toISOString();
  return input
    .map((n) => ({ room: String(n?.room ?? ""), text: String(n?.text ?? "").trim().slice(0, 500), at }))
    .filter((n) => names.has(n.room) && n.text)
    .slice(0, MAX_NOTES);
}

export const windowOpen = (signedAt) => Date.now() - new Date(signedAt).getTime() < INVENTORY_WINDOW_HOURS * 3600 * 1000;
