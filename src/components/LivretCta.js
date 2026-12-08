import Link from "next/link";
import PhoneLinks from "@/components/PhoneLinks";

// Appel à l'action des pages SEO (villes et blog) : créer le compte, voir un livret réel, prix.
export default function LivretCta({ className = "" }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-5 gap-y-3 ${className}`}>
      <Link href="/panel/registro" className="rounded bg-terracotta px-6 py-3.5 font-bold text-ink transition-colors hover:bg-terracotta-deep">
        Créer mon compte gratuit →
      </Link>
      <Link href="/logement/exemple/entrer?code=0000" prefetch={false} className="font-bold text-aqua-deep underline underline-offset-4">
        Voir un exemple de livret
      </Link>
      <p className="w-full text-sm text-ink/70">Dès 7 € HT par mois et par logement (8,40 € TTC), sans engagement.</p>
      <PhoneLinks className="w-full text-ink/80" />
    </div>
  );
}
