// Appel et WhatsApp sur les pages commerciales seulement : jamais sur les livrets voyageurs ni le cahier.
const NUMBER = "+33695427312";

const T = {
  fr: { call: "Appelez-nous", livret: "Bonjour, j'ai une question sur le livret d'accueil Tourist Book.", hotel: "Bonjour, je voudrais une démo du cahier de consignes Tourist Book." },
  en: { call: "Call us", livret: "Hello, I have a question about the Tourist Book welcome book." },
  es: { call: "Llámanos", livret: "Hola, tengo una pregunta sobre el libro de bienvenida Tourist Book." },
};

export default function PhoneLinks({ locale = "fr", topic = "livret", className = "" }) {
  const t = T[locale] ?? T.fr;
  const link = "inline-block py-2 font-bold underline underline-offset-4";
  return (
    <p className={`text-sm ${className}`}>
      {t.call} : <a href={`tel:${NUMBER}`} className={`${link} whitespace-nowrap`}>06 95 42 73 12</a>
      {" · "}
      <a href={`https://wa.me/${NUMBER.slice(1)}?text=${encodeURIComponent(t[topic] ?? T.fr[topic])}`} target="_blank" rel="noopener noreferrer" className={link}>WhatsApp</a>
    </p>
  );
}
