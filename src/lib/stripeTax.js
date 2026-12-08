import { stripe } from "@/lib/stripe";

// TVA française 20 % ajoutée au prix HT : Stripe affiche HT, TVA et TTC au paiement et sur la facture.
// ponytail: taux unique FR ; passer à Stripe Tax si un client hors de France s'abonne.
export async function tvaRateId() {
  const { data } = await stripe.taxRates.list({ active: true, inclusive: false, limit: 100 });
  const found = data.find((r) => r.metadata?.kind === "tva_fr_20");
  if (found) return found.id;
  const rate = await stripe.taxRates.create({ display_name: "TVA", percentage: 20, inclusive: false, country: "FR", metadata: { kind: "tva_fr_20" } });
  return rate.id;
}
