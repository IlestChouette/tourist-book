import Link from "next/link";
import Image from "next/image";
import ContactButton from "@/components/ContactButton";
import PhoneLinks from "@/components/PhoneLinks";
import { TabletMockup } from "@/app/hotel/Mockups";
import PricingCards from "@/components/PricingCards";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { getLocale } from "@/lib/i18n/locale";
import { WifiIcon, CompassIcon, CarIcon, ChatIcon, ShieldIcon, LogoIcon, BookIcon } from "@/components/icons";

const featureIcons = [<WifiIcon key="wifi" />, <CompassIcon key="compass" />, <CarIcon key="car" />, <BookIcon key="book" />, <ChatIcon key="chat" />, <LogoIcon key="logo" />];

function Check({ on }) {
  if (!on) return <span className="text-ink/25">—</span>;
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" className="text-sage">
      <path
        d="M4 10.5l3.5 3.5L16 5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const content = {
  fr: {
    metaTitle: "Tourist Book — Livret d'accueil numérique et check-in",
    metaDescription:
      "Livret d'accueil numérique et check-in électronique pour hôtes Airbnb de la Côte d'Azur — wifi, horaires, recommandations et traduction par IA, dès 8,40 € TTC/mois.",
    login: "Se connecter",
    createAccount: "Créer un compte →",
    eyebrow: "Pour les hôteliers et loueurs de la Côte d'Azur",
    title: "Le livret d'accueil de vos voyageurs, dans un simple lien",
    subtitle:
      "Wifi, horaires, recommandations locales et check-in électronique — le tout dans un lien envoyé avant leur arrivée. De Beausoleil à Nice.",
    ctaPrimary: "Créer mon compte gratuit →",
    ctaSecondary: "Voir les offres",
    priceNote: "Dès 7 € HT/mois (8,40 € TTC) sans engagement · Ou annuel dès 39,99 € HT (47,99 € TTC) avec 1 mois offert",
    legalBadge: "Un parcours d'enregistrement conforme à l'article R.611-42.",
    beforeLabel: "Avant",
    beforeText:
      "Un PDF perdu dans les emails, un groupe WhatsApp que personne ne relit, un formulaire compliqué, et la même question sur le wifi à 23h.",
    afterLabel: "Avec Tourist Book",
    afterText:
      "Un seul lien, mis à jour à l'instant, en trois langues, à vos couleurs — et le check-in fait avant même l'arrivée de vos voyageurs.",
    featuresTitle: "Ce que vos voyageurs demandent le plus",
    phoneAlt: "Aperçu du livret d'accueil Tourist Book affiché sur un téléphone",
    demoLink: "Essayer le livret de démonstration →",
    features: [
      { title: "Wifi et horaires en un instant", desc: "Mot de passe, arrivée, départ, itinéraire et stationnement — vos voyageurs trouvent tout seuls, même à 23 h." },
      { title: "Guide local avec recherche", desc: "Vos recommandations de restaurants, plages et musées, classées par catégorie." },
      { title: "Réservation de transfert", desc: "Le voyageur réserve son transfert directement depuis le livret, avec le tarif affiché automatiquement." },
      { title: "Livre d'or", desc: "Un livre de souvenirs numérique où vos voyageurs laissent leur message." },
      { title: "Assistant virtuel (Premium)", desc: "Répond aux questions fréquentes des voyageurs, de jour comme de nuit." },
      { title: "Avec votre propre logo", desc: "Votre marque sur chaque page vue par le voyageur, dès le premier clic." },
    ],
    howItWorksTitle: "Comment ça marche",
    steps: [
      { n: "1", t: "Créez votre compte et ajoutez votre logement", d: "Nom, photos, wifi, horaires — 5 minutes." },
      { n: "2", t: "Choisissez l'offre de ce logement", d: "Essentiel ou Premium, annuel ou saisonnier, selon chaque logement." },
      { n: "3", t: "Partagez le lien avec vos voyageurs", d: "Par WhatsApp, email ou Airbnb — comme vous préférez." },
    ],
    pricingTitle: "Une offre par logement",
    pricingSubtitle:
      "Pas par compte — si vous gérez plusieurs logements, chacun choisit son offre. Sans vous inscrire, vous pouvez voir ici même ce qu'inclut chaque offre.",
    exampleEssentiel: "Voir un exemple — Essentiel →",
    examplePremium: "Voir un exemple — Premium →",
    comparisonHeader: { includes: "Inclus", basic: "Essentiel", premium: "Premium" },
    comparison: [
      { label: "Livret numérique en FR / EN / ES, traduit automatiquement par IA", basico: true, premium: true },
      { label: "Wifi, horaires, itinéraire, stationnement, contact", basico: true, premium: true },
      { label: "Guide local avec recherche", basico: true, premium: true },
      { label: "Réservation de transfert (tarif indicatif inclus) — exclusive dans le 06", basico: true, premium: true },
      { label: "Livre d'or", basico: true, premium: true },
      { label: "Assistant virtuel", basico: false, premium: true },
      { label: "Votre logo sur chaque page", basico: true, premium: true },
      { label: "Lien unique de check-in par réservation", basico: false, premium: true },
      { label: "Pièce d'identité, selfie et signature électronique", basico: false, premium: true },
      { label: "Règlement intérieur accepté et tracé au check-in", basico: false, premium: true },
      { label: "Vérification manuelle depuis votre panel", basico: false, premium: true },
      { label: "Identifiants automatiques pour le voyageur", basico: false, premium: true },
    ],
    pricingNote:
      "Offre annuelle : 1 mois d'essai gratuit lors de votre première souscription (par compte, pas par logement) ; l'abonnement se renouvelle chaque année et ne peut être résilié qu'une fois l'année en cours terminée. Offre saisonnière : sans essai gratuit, facturation mensuelle, résiliable à tout moment.",
    positioningTitle: "Pensé pour la Côte d'Azur, pas pour une chaîne hôtelière",
    positioningBody:
      "Beausoleil, Roquebrune-Cap-Martin, Saint-Paul-de-Vence, Nice et d'autres villes des Alpes-Maritimes et de la Côte d'Azur — Tourist Book est fait pour l'hôte qui gère un ou plusieurs logements lui-même, pas pour une agence de cent biens.",
    faqTitle: "Questions fréquentes",
    faq: [
      {
        q: "Mes voyageurs doivent envoyer une pièce d'identité — est-ce sécurisé ?",
        a: "Oui. Les documents, selfies et signatures sont stockés dans un espace privé, jamais accessible publiquement, et ne sont visibles que par vous depuis votre panel, via un lien à durée limitée. Vos données ne sont ni vendues ni utilisées à d'autres fins.",
      },
      {
        q: "Je peux résilier quand je veux ?",
        a: "Sur l'offre saisonnière, oui, à tout moment. Sur l'offre annuelle, l'abonnement court jusqu'à la fin de l'année en cours — comme la plupart des engagements annuels — sans reconduction si vous ne renouvelez pas.",
      },
      {
        q: "Combien de temps pour tout configurer ?",
        a: "Environ 5 minutes pour un premier logement : nom, photos, wifi, horaires. Le lien du livret est utilisable immédiatement après.",
      },
      {
        q: "Je gère plusieurs logements, dois-je payer plusieurs abonnements ?",
        a: "L'offre se choisit par logement, pas par compte — un seul compte peut gérer autant de logements que vous voulez, chacun avec son propre plan.",
      },
      {
        q: "Et si mes voyageurs ne parlent pas français ?",
        a: "Le livret est disponible en français, anglais et espagnol — le voyageur choisit sa langue en un clic, et même le texte que vous rédigez vous-même (règles, recommandations…) est traduit automatiquement par une IA, vous n'avez rien à faire.",
      },
    ],
    hotelBandTitle: "Vous gérez un hôtel ?",
    hotelBandBody: "Le cahier de consignes numérique de votre réception : plus aucune consigne oubliée entre deux équipes.",
    hotelBandCta: "Découvrir l'espace hôtels →",
    navHotels: "Découvrir l'espace hôtels",
    finalCtaTitle: "Votre premier livret en 5 minutes",
  },
  en: {
    metaTitle: "Tourist Book — Digital welcome book and check-in",
    metaDescription:
      "Digital welcome book and electronic check-in for Airbnb hosts on the French Riviera — wifi, schedule, local tips and AI translation, from €8.40/month incl. VAT.",
    login: "Log in",
    createAccount: "Create an account →",
    eyebrow: "For hosts and hoteliers on the French Riviera",
    title: "Your guests' welcome book, fully online",
    subtitle:
      "Wifi, schedules, local recommendations and electronic check-in — all in one link you send before they arrive. From Beausoleil to Nice.",
    ctaPrimary: "Create my free account →",
    ctaSecondary: "See the plans",
    priceNote: "From €7/month + VAT (€8.40), no commitment · Or annual from €39.99 + VAT (€47.99) with 1 month free",
    legalBadge: "A check-in flow built around Article R.611-42.",
    beforeLabel: "Before",
    beforeText:
      "A PDF lost in email, a WhatsApp group nobody reads, an awkward form, and the same wifi question at 11pm.",
    afterLabel: "With Tourist Book",
    afterText:
      "One single link, updated instantly, in three languages, with your branding — and check-in done before your guests even arrive.",
    featuresTitle: "Everything your guest needs",
    phoneAlt: "Preview of a Tourist Book digital welcome book shown on a phone",
    demoLink: "Try the demo livret →",
    features: [
      { title: "Wifi and schedules, instantly", desc: "Password, check-in, check-out, directions and parking — guests find it all themselves, any time of day." },
      { title: "Local guide with search", desc: "Your restaurant, beach and museum recommendations, organized by category." },
      { title: "Transfer booking", desc: "Guests book their transfer straight from the welcome book, with the price shown automatically." },
      { title: "Guestbook", desc: "A digital keepsake book where your guests leave their message." },
      { title: "Virtual assistant (Premium)", desc: "Answers your guest's frequent questions at any hour." },
      { title: "With your own branding", desc: "Your logo on every page your guest sees, from the very first click." },
    ],
    howItWorksTitle: "How it works",
    steps: [
      { n: "1", t: "Create your account and add your property", d: "Name, photos, wifi, schedules — 5 minutes." },
      { n: "2", t: "Choose that property's plan", d: "Essential or Premium, annual or seasonal, for each property." },
      { n: "3", t: "Share the link with your guests", d: "By WhatsApp, email or Airbnb — whatever you prefer." },
    ],
    pricingTitle: "One plan per property",
    pricingSubtitle:
      "Not per account — if you manage several properties, each one picks its own plan. Without signing up, you can see right here what each plan includes.",
    exampleEssentiel: "See an example — Essential →",
    examplePremium: "See an example — Premium →",
    comparisonHeader: { includes: "Includes", basic: "Essential", premium: "Premium" },
    comparison: [
      { label: "Digital welcome book in FR / EN / ES, automatically translated by AI", basico: true, premium: true },
      { label: "Wifi, schedules, directions, parking, contact", basico: true, premium: true },
      { label: "Local guide with search", basico: true, premium: true },
      { label: "Transfer booking (indicative price included) — exclusive to the 06 area", basico: true, premium: true },
      { label: "Guestbook", basico: true, premium: true },
      { label: "Virtual assistant", basico: false, premium: true },
      { label: "Your logo on every page", basico: true, premium: true },
      { label: "Unique check-in link per booking", basico: false, premium: true },
      { label: "ID document, selfie and electronic signature", basico: false, premium: true },
      { label: "House rules accepted and logged at check-in", basico: false, premium: true },
      { label: "Manual verification from your panel", basico: false, premium: true },
      { label: "Automatic guest login", basico: false, premium: true },
    ],
    pricingNote:
      "Annual plan: 1 month free trial the first time you subscribe (per account, not per property); the subscription renews every year and can only be cancelled once the current year is over. Seasonal plan: no free trial, monthly billing, cancel anytime.",
    positioningTitle: "Built for the French Riviera, not a hotel chain",
    positioningBody:
      "Beausoleil, Roquebrune-Cap-Martin, Saint-Paul-de-Vence, Nice and other towns in the Alpes-Maritimes and the French Riviera — Tourist Book is made for the host who manages one or a few properties themselves, not an agency running a hundred listings.",
    faqTitle: "Frequently asked questions",
    faq: [
      {
        q: "My guests have to send an ID document — is that secure?",
        a: "Yes. Documents, selfies and signatures are stored in a private space, never publicly accessible, and only visible to you from your panel via a time-limited link. Your data is never sold or used for other purposes.",
      },
      {
        q: "Can I cancel whenever I want?",
        a: "On the seasonal plan, yes, anytime. On the annual plan, the subscription runs until the end of the current year — like most annual commitments — with no renewal if you don't sign up again.",
      },
      {
        q: "How long does setup take?",
        a: "About 5 minutes for a first property: name, photos, wifi, schedule. The livret link is usable right away.",
      },
      {
        q: "I manage several properties — do I need several subscriptions?",
        a: "The plan is chosen per property, not per account — one account can manage as many properties as you want, each with its own plan.",
      },
      {
        q: "What if my guests don't speak French?",
        a: "The livret is available in French, English and Spanish — the guest picks their language in one click, and even the text you write yourself (rules, recommendations…) gets automatically translated by AI, no extra work on your end.",
      },
    ],
    hotelBandTitle: "Do you run a hotel?",
    hotelBandBody: "A digital handover logbook for your front desk, so no instruction gets lost between shifts. (Available in French.)",
    hotelBandCta: "Discover the hotel space →",
    navHotels: "Discover the hotel space",
    finalCtaTitle: "Ready to go fully digital?",
  },
  es: {
    metaTitle: "Tourist Book — Livret de acogida digital y check-in",
    metaDescription:
      "Livret de bienvenida digital y check-in electrónico para anfitriones Airbnb en la Costa Azul — wifi, horarios, recomendaciones y traducción IA, desde 8,40 €/mes con IVA.",
    login: "Iniciar sesión",
    createAccount: "Crear cuenta →",
    eyebrow: "Para hoteleros y anfitriones de la Côte d'Azur",
    title: "El libro de bienvenida de tus huéspedes, totalmente en línea",
    subtitle:
      "Wifi, horarios, recomendaciones locales y check-in electrónico — todo en un enlace que envías antes de que lleguen. Desde Beausoleil hasta Niza.",
    ctaPrimary: "Crear mi cuenta gratis →",
    ctaSecondary: "Ver los planes",
    priceNote: "Desde 7 €/mes + IVA (8,40 €) sin permanencia · O anual desde 39,99 € + IVA (47,99 €) con 1 mes gratis",
    legalBadge: "Un registro de viajeros diseñado según el artículo R.611-42.",
    beforeLabel: "Antes",
    beforeText:
      "Un PDF perdido en el email, un grupo de WhatsApp que nadie relee, un formulario difícil de utilizar, y la misma pregunta del wifi a las 23h.",
    afterLabel: "Con Tourist Book",
    afterText:
      "Un único enlace, actualizado al instante, en tres idiomas, con tu logo — y el check-in hecho antes de que lleguen tus huéspedes.",
    featuresTitle: "Todo lo que necesita tu huésped",
    phoneAlt: "Vista previa del livret de acogida de Tourist Book en un teléfono",
    demoLink: "Probar el livret de demostración →",
    features: [
      { title: "Wifi y horarios al instante", desc: "Contraseña, llegada, salida, cómo llegar y aparcamiento — tus huéspedes lo encuentran solos, a cualquier hora." },
      { title: "Guía local con buscador", desc: "Tus recomendaciones de restaurantes, playas y museos, organizadas por categoría." },
      { title: "Reserva de transfer", desc: "El huésped reserva su traslado directamente desde el livret, con el precio indicado automáticamente." },
      { title: "Libro de oro", desc: "Un libro de recuerdos digital donde tus huéspedes dejan su mensaje." },
      { title: "Asistente virtual (Premium)", desc: "Responde las preguntas frecuentes del huésped a cualquier hora." },
      { title: "Con tu propio logo", desc: "Tu marca en cada página que ve el huésped, desde el primer clic." },
    ],
    howItWorksTitle: "Cómo funciona",
    steps: [
      { n: "1", t: "Crea tu cuenta y añade tu alojamiento", d: "Nombre, fotos, wifi, horarios — 5 minutos." },
      { n: "2", t: "Elige el plan de esa propiedad", d: "Básico o Premium, anual o por temporada, según cada alojamiento." },
      { n: "3", t: "Comparte el enlace con tus huéspedes", d: "Por WhatsApp, email o Airbnb — como prefieras." },
    ],
    pricingTitle: "Un plan por cada alojamiento",
    pricingSubtitle:
      "No por cuenta — si gestionas varias propiedades, cada una elige su plan. Sin registrarte puedes ver aquí mismo lo que incluye cada uno.",
    exampleEssentiel: "Ver un ejemplo — Essentiel →",
    examplePremium: "Ver un ejemplo — Premium →",
    comparisonHeader: { includes: "Incluye", basic: "Básico", premium: "Premium" },
    comparison: [
      { label: "Livret digital en FR / EN / ES, traducido automáticamente con IA", basico: true, premium: true },
      { label: "Wifi, horarios, itinerario, aparcamiento, contacto", basico: true, premium: true },
      { label: "Guía local con buscador", basico: true, premium: true },
      { label: "Reserva de transfer (con tarifa indicativa incluida) — exclusivo en el 06", basico: true, premium: true },
      { label: "Libro de oro", basico: true, premium: true },
      { label: "Asistente virtual", basico: false, premium: true },
      { label: "Tu logo en cada página", basico: true, premium: true },
      { label: "Enlace único de check-in por reserva", basico: false, premium: true },
      { label: "Documento de identidad, selfie y firma electrónica", basico: false, premium: true },
      { label: "Normas de la casa aceptadas y registradas en el check-in", basico: false, premium: true },
      { label: "Verificación manual desde tu panel", basico: false, premium: true },
      { label: "Usuario y contraseña automáticos para el huésped", basico: false, premium: true },
    ],
    pricingNote:
      "Plan anual: 1 mes de prueba gratuita la primera vez que te suscribes (por cuenta, no por alojamiento); la suscripción se renueva cada año y solo puede cancelarse una vez transcurrido el año en curso. Plan por temporada: sin prueba gratuita, facturación mensual, cancela cuando quieras.",
    positioningTitle: "Pensado para la Côte d'Azur, no para una cadena hotelera",
    positioningBody:
      "Beausoleil, Roquebrune-Cap-Martin, Saint-Paul-de-Vence, Niza y otras ciudades de los Alpes-Marítimos y la Côte d'Azur — Tourist Book está hecho para el anfitrión que gestiona uno o varios alojamientos él mismo, no para una gestora de cien propiedades.",
    faqTitle: "Preguntas frecuentes",
    faq: [
      {
        q: "Mis huéspedes tienen que enviar un documento de identidad — ¿es seguro?",
        a: "Sí. Los documentos, selfies y firmas se guardan en un espacio privado, nunca accesible públicamente, y solo tú puedes verlos desde tu panel, mediante un enlace de duración limitada. Tus datos no se venden ni se usan para otros fines.",
      },
      {
        q: "¿Puedo cancelar cuando quiera?",
        a: "En el plan por temporada, sí, en cualquier momento. En el plan anual, la suscripción corre hasta el fin del año en curso — como la mayoría de los compromisos anuales — sin renovarse si no vuelves a suscribirte.",
      },
      {
        q: "¿Cuánto tiempo toma configurarlo?",
        a: "Unos 5 minutos para el primer alojamiento: nombre, fotos, wifi, horarios. El enlace del livret se puede usar de inmediato.",
      },
      {
        q: "Gestiono varios alojamientos, ¿debo pagar varias suscripciones?",
        a: "El plan se elige por alojamiento, no por cuenta — una sola cuenta puede gestionar tantos alojamientos como quieras, cada uno con su propio plan.",
      },
      {
        q: "¿Y si mis huéspedes no hablan español?",
        a: "El livret está disponible en francés, inglés y español — el huésped elige su idioma con un clic, y hasta el texto que tú mismo escribes (reglas, recomendaciones…) se traduce automáticamente con IA, sin que tengas que hacer nada.",
      },
    ],
    hotelBandTitle: "¿Gestionas un hotel?",
    hotelBandBody: "El cuaderno de consignas digital de tu recepción: ninguna consigna se pierde entre turnos. (Disponible en francés.)",
    hotelBandCta: "Descubrir el espacio hoteles →",
    navHotels: "Descubre el espacio hoteles",
    finalCtaTitle: "¿Listo para pasar al libro 100 % digital?",
  },
};

export async function generateMetadata() {
  const locale = await getLocale();
  const t = content[locale];
  return { title: t.metaTitle, description: t.metaDescription, alternates: { canonical: "/" } };
}

export default async function Home() {
  const locale = await getLocale();
  const t = content[locale];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Tourist Book",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: t.metaDescription,
    url: "https://tourist-book.com",
    offers: [
      { "@type": "Offer", price: "47.99", priceCurrency: "EUR", name: "Essentiel — annuel" },
      { "@type": "Offer", price: "71.99", priceCurrency: "EUR", name: "Premium — annuel" },
      { "@type": "Offer", price: "8.40", priceCurrency: "EUR", name: "Essentiel — saisonnier" },
      { "@type": "Offer", price: "12", priceCurrency: "EUR", name: "Premium — saisonnier" },
    ],
    provider: {
      "@type": "Organization",
      name: "Il est chouette",
      url: "https://tourist-book.com/aviso-legal",
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: t.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <main className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <header className="bg-[#2f7d76]">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-3 px-4 py-4 sm:px-6 sm:py-6">
          <Link href="/" className="inline-flex shrink-0 items-center">
            <Image
              src="/tourist book long.png"
              alt="Tourist Book"
              width={278}
              height={106}
              className="h-14 w-auto drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)] sm:h-24"
              priority
            />
          </Link>
          <nav className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-start sm:gap-5">
            <LanguageSwitcher
              locale={locale}
              className="[&_button]:text-[#f7f1e4]/85 [&_button:disabled]:text-[#f7f1e4] [&_button:hover]:text-[#f7f1e4] [&_span]:text-[#f7f1e4]/60"
            />
            <Link href="/hotel" className="hidden min-h-11 items-center whitespace-nowrap rounded border border-[#f7f1e4]/70 px-4 py-2 text-sm font-bold text-[#f7f1e4] transition-colors hover:bg-[#f7f1e4]/10 md:inline-flex">
              {t.navHotels}
            </Link>
            <Link href="/panel/login" className="text-sm font-bold text-[#f7f1e4] hover:underline">
              {t.login}
            </Link>
            <Link
              href="/panel/registro"
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded bg-terracotta px-3 py-2 text-sm font-bold text-ink transition-colors hover:bg-terracotta-deep sm:px-4"
            >
              {t.createAccount}
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden bg-aqua-deep">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-16 pt-6 sm:pt-8 lg:grid-cols-2 lg:gap-10 lg:pb-20">
          <div className="text-center lg:text-left">
            <span className="text-xs font-bold uppercase tracking-widest text-[#f7f1e4]">{t.eyebrow}</span>
            <h1 className="mt-5 font-display italic text-4xl leading-tight text-[#f7f1e4] sm:text-5xl">{t.title}</h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-[#f7f1e4]/90 lg:mx-0">{t.subtitle}</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <Link
                href="/panel/registro"
                className="rounded bg-terracotta px-6 py-3.5 font-bold text-ink transition-colors hover:bg-terracotta-deep"
              >
                {t.ctaPrimary}
              </Link>
              <ContactButton locale={locale} variant="dark" intent="demo" />
            </div>
            <p className="mx-auto mt-5 max-w-sm text-xs font-bold tracking-wide text-[#f7f1e4] lg:mx-0">{t.priceNote} · <a href="#planes" className="underline underline-offset-2">{t.ctaSecondary}</a></p>
            <PhoneLinks locale={locale} className="mt-1 text-[#f7f1e4]" />
            <p className="mx-auto mt-3 max-w-md text-sm text-[#f7f1e4]/95 lg:mx-0">✓ {t.legalBadge}</p>
          </div>

          <div className="text-center">
            <a
              href="/logement/exemple/entrer?code=0000"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.demoLink}
              className="relative flex justify-center"
            >
              <span className="absolute inset-x-0 inset-y-10 overflow-hidden rounded-3xl shadow-xl">
                <Image
                  src="/hero-apartment.jpg"
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 1024px) 40vw, 90vw"
                  className="object-cover object-[35%_50%]"
                />
                <span className="absolute inset-0 bg-[#12202a]/15" />
              </span>
              <span className="relative w-[230px] rounded-[2.6rem] bg-[#12202a] p-2.5 shadow-2xl ring-1 ring-white/10 sm:w-[250px] lg:w-[260px]">
                <span className="absolute left-1/2 top-[18px] z-10 h-[18px] w-[64px] -translate-x-1/2 rounded-full bg-[#12202a]" />
                <Image
                  src="/livret-phone.jpg"
                  alt={t.phoneAlt}
                  width={750}
                  height={1800}
                  priority
                  sizes="260px"
                  className="block h-auto w-full rounded-[2.1rem]"
                />
              </span>
            </a>
            <a
              href="/logement/exemple/entrer?code=0000"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-block text-sm font-bold text-[#f7f1e4] underline-offset-4 hover:underline"
            >
              {t.demoLink}
            </a>
          </div>
        </div>
        <div className="stripe-band" />
      </section>

      <section className="mx-auto max-w-5xl px-6 py-20">
        <div className="grid gap-10 sm:grid-cols-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-terracotta-deep">{t.beforeLabel}</span>
            <p className="mt-3 font-display italic text-2xl text-ink">{t.beforeText}</p>
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-aqua-deep">{t.afterLabel}</span>
            <p className="mt-3 font-display italic text-2xl text-ink">{t.afterText}</p>
          </div>
        </div>
      </section>

      <section className="bg-sand-card py-20">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="text-center font-display italic text-3xl text-ink">{t.featuresTitle}</h2>
          <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {t.features.map((f, i) => (
              <div key={f.title} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-terracotta text-ink">
                  {featureIcons[i]}
                </span>
                <div>
                  <h3 className="font-bold text-ink">{f.title}</h3>
                  <p className="mt-1 text-sm text-ink/80">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="como-funciona" className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="text-center font-display italic text-3xl text-ink">{t.howItWorksTitle}</h2>
        <div className="mt-12 grid gap-10 sm:grid-cols-3">
          {t.steps.map((s) => (
            <div key={s.n}>
              <span className="font-display italic text-3xl text-terracotta-deep">{s.n}</span>
              <h3 className="mt-2 font-bold text-ink">{s.t}</h3>
              <p className="mt-1 text-sm text-ink/80">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="planes" className="bg-sand-card py-20">
        <div className="mx-auto max-w-4xl px-6">
          <div className="text-center">
            <h2 className="font-display italic text-3xl text-ink">{t.pricingTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-ink/80">{t.pricingSubtitle}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a
                href="/logement/exemple/entrer?code=0000"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded border border-aqua-deep px-5 py-2.5 text-sm font-bold text-aqua-deep transition-colors hover:bg-aqua-deep hover:text-sand-card"
              >
                {t.exampleEssentiel}
              </a>
              <a
                href="/logement/exemple-premium/entrer?code=0000"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded border border-aqua-deep px-5 py-2.5 text-sm font-bold text-aqua-deep transition-colors hover:bg-aqua-deep hover:text-sand-card"
              >
                {t.examplePremium}
              </a>
            </div>
          </div>

          <div className="mt-12">
            <PricingCards locale={locale} />
          </div>

          <div className="mt-10 overflow-x-auto rounded-xl border border-sand-dim">
            <table className="w-full min-w-[480px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-sand-dim bg-sand">
                  <th className="px-5 py-3 text-left font-bold text-ink/80">{t.comparisonHeader.includes}</th>
                  <th className="px-5 py-3 text-center font-bold text-aqua-deep">{t.comparisonHeader.basic}</th>
                  <th className="px-5 py-3 text-center font-bold text-terracotta-deep">{t.comparisonHeader.premium}</th>
                </tr>
              </thead>
              <tbody>
                {t.comparison.map((row) => (
                  <tr key={row.label} className="border-b border-sand-dim last:border-0">
                    <td className="px-5 py-3 text-ink/80">
                      <span className="block max-w-sm">{row.label}</span>
                    </td>
                    <td className="px-5 py-3 text-center">
                      <Check on={row.basico} />
                    </td>
                    <td className="px-5 py-3 text-center">
                      <Check on={row.premium} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mx-auto mt-5 max-w-md text-center text-xs text-ink/70">{t.pricingNote}</p>
        </div>
      </section>

      <section className="bg-aqua-deep/[0.08] py-14 md:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-10 px-6 text-center md:grid-cols-[1fr_1.1fr] md:gap-14 md:text-left">
          <div>
            <h2 className="font-display italic text-3xl text-ink">{t.hotelBandTitle}</h2>
            <p className="mt-3 max-w-md text-ink/80 max-md:mx-auto">{t.hotelBandBody}</p>
            <Link
              href="/hotel"
              className="mt-7 inline-flex min-h-11 items-center rounded bg-aqua-deep px-6 py-3.5 font-bold text-[#f7f1e4] transition-colors hover:bg-aqua-deep/90"
            >
              {t.hotelBandCta}
            </Link>
          </div>
          <Link href="/hotel" tabIndex={-1} aria-hidden="true" className="mx-auto block w-full max-w-md md:max-w-none">
            <TabletMockup className="md:rotate-1" />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-20 text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-aqua-deep text-[#f7f1e4]">
          <ShieldIcon />
        </span>
        <h2 className="mt-5 font-display italic text-2xl text-ink">{t.positioningTitle}</h2>
        <p className="mx-auto mt-3 max-w-lg text-ink/80">{t.positioningBody}</p>
      </section>

      <section className="mx-auto max-w-2xl px-6 py-16">
        <h2 className="text-center font-display italic text-3xl text-ink">{t.faqTitle}</h2>
        <div className="mt-8 grid gap-3">
          {t.faq.map((item) => (
            <details
              key={item.q}
              className="group rounded border border-sand-dim bg-sand-card p-4 open:pb-4 [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-ink">
                {item.q}
                <span className="shrink-0 text-xl text-ink/40 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-prose text-ink/80">{item.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-8 text-center">
          <ContactButton locale={locale} variant="solid" />
        </div>
      </section>

      <section className="bg-aqua-deep py-16 text-center">
        <h2 className="font-display italic text-3xl text-[#f7f1e4]">{t.finalCtaTitle}</h2>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 px-6">
          <Link
            href="/panel/registro"
            className="inline-block rounded bg-terracotta px-7 py-3.5 font-bold text-ink transition-colors hover:bg-terracotta-deep"
          >
            {t.ctaPrimary}
          </Link>
          <ContactButton locale={locale} variant="dark" />
        </div>
        <PhoneLinks locale={locale} className="mt-4 px-6 text-[#f7f1e4]" />
      </section>

      <ContactButton locale={locale} variant="floating" />
    </main>
  );
}
