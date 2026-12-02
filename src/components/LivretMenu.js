"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { fullAddress } from "@/lib/address";
import TransfertForm from "./TransfertForm";
import CarnetPanel from "./CarnetPanel";
import InventoryGuest from "./InventoryGuest";
import CarteInteractive from "./CarteInteractive";
import FormattedText from "./FormattedText";
import { CustomIcon, cleanCustomButtons } from "@/lib/customButtons";

const content = {
  fr: {
    directions: "Itinéraire",
    wifi: "Wifi",
    horaires: "Horaires",
    schedule: (checkin, checkout) => `Arrivée ${checkin} · Départ ${checkout}`,
    parking: "Stationnement",
    contact: "Contact",
    rules: "Règles",
    trash: "Poubelles",
    info: "Informations",
    transfert: "Réserver un transfert",
    tours: "Tours",
    carteLocale: "Carte locale",
    livreOr: "Livre d'or",
    inventaire: "Inventaire",
    close: "Fermer",
    copyPassword: "Copier le mot de passe",
    copied: "Copié !",
    showWifiQr: "Afficher le QR code",
    generatingQr: "Génération…",
    scanToConnect: "Scannez avec un autre appareil pour vous connecter automatiquement.",
    whatsapp: "Écrire sur WhatsApp",
    trashPhotoAlt: "Emplacement des poubelles",
    keyPickup: "Récupération des clés",
    accessCode: "Code d'accès :",
    keyPhotoAlt: "Photo d'aide pour la récupération des clés",
    video: "Vidéo",
    toursComingSoon: "La réservation de tours et d'activités arrive bientôt — le partenaire est en cours de configuration.",
    demoHostView: "Vue hôte (démo)",
    demoHint: "* Le bouton « Vue hôte (démo) » n'existe pas sur un vrai livret — il vous montre ce que verrait l'hôte à la réception de ce check-in.",
    today: "Aujourd'hui",
    tomorrow: "Demain",
    conditionLabels: {
      clear: "Ensoleillé",
      "cloudy-sun": "Éclaircies",
      cloudy: "Nuageux",
      rain: "Pluvieux",
      storm: "Orageux",
      snow: "Neige",
      fog: "Brumeux",
    },
    outfitTip(condition, max) {
      if (condition === "rain" || condition === "storm") return "Prends un parapluie, il pleut.";
      if (condition === "snow") return "Sors ton manteau le plus chaud.";
      if (max >= 26) return "Short et t-shirt, journée d'été.";
      if (max >= 20) return "T-shirt dans la journée, un pull pour le soir.";
      if (max >= 14) return "Un pull léger fera l'affaire.";
      return "Prévois une veste chaude.";
    },
  },
  en: {
    directions: "Directions",
    wifi: "Wifi",
    horaires: "Schedule",
    schedule: (checkin, checkout) => `Check-in ${checkin} · Check-out ${checkout}`,
    parking: "Parking",
    contact: "Contact",
    rules: "Rules",
    trash: "Trash",
    info: "Information",
    transfert: "Book a transfer",
    tours: "Tours",
    carteLocale: "Local map",
    livreOr: "Guestbook",
    inventaire: "Inventory",
    close: "Close",
    copyPassword: "Copy password",
    copied: "Copied!",
    showWifiQr: "Show QR code",
    generatingQr: "Generating…",
    scanToConnect: "Scan with another device to connect automatically.",
    whatsapp: "Message on WhatsApp",
    trashPhotoAlt: "Trash location",
    keyPickup: "Key pickup",
    accessCode: "Access code:",
    keyPhotoAlt: "Help photo for key pickup",
    video: "Video",
    toursComingSoon: "Tour and activity booking is coming soon — the partner is being set up.",
    demoHostView: "Host view (demo)",
    demoHint: "* The \"Host view (demo)\" button doesn't exist on a real livret — it shows you what the host would see upon receiving this check-in.",
    today: "Today",
    tomorrow: "Tomorrow",
    conditionLabels: {
      clear: "Sunny",
      "cloudy-sun": "Partly cloudy",
      cloudy: "Cloudy",
      rain: "Rainy",
      storm: "Stormy",
      snow: "Snowy",
      fog: "Foggy",
    },
    outfitTip(condition, max) {
      if (condition === "rain" || condition === "storm") return "Bring an umbrella, it's raining.";
      if (condition === "snow") return "Grab your warmest coat.";
      if (max >= 26) return "Shorts and a t-shirt, summer day.";
      if (max >= 20) return "T-shirt by day, a light jumper for the evening.";
      if (max >= 14) return "A light jumper will do.";
      return "Plan for a warm jacket.";
    },
  },
  es: {
    directions: "Cómo llegar",
    wifi: "Wifi",
    horaires: "Horarios",
    schedule: (checkin, checkout) => `Llegada ${checkin} · Salida ${checkout}`,
    parking: "Aparcamiento",
    contact: "Contacto",
    rules: "Reglas",
    trash: "Basura",
    info: "Información",
    transfert: "Reservar un transfer",
    tours: "Tours",
    carteLocale: "Mapa local",
    livreOr: "Libro de oro",
    inventaire: "Inventario",
    close: "Cerrar",
    copyPassword: "Copiar contraseña",
    copied: "¡Copiado!",
    showWifiQr: "Mostrar código QR",
    generatingQr: "Generando…",
    scanToConnect: "Escanéalo con otro dispositivo para conectarte automáticamente.",
    whatsapp: "Escribir por WhatsApp",
    trashPhotoAlt: "Ubicación de la basura",
    keyPickup: "Recogida de llaves",
    accessCode: "Código de acceso:",
    keyPhotoAlt: "Foto de ayuda para la recogida de llaves",
    video: "Video",
    toursComingSoon: "La reserva de tours y actividades llega pronto — el socio está en proceso de configuración.",
    demoHostView: "Vista del hotelero (demo)",
    demoHint: "* El botón «Vista del hotelero (demo)» no existe en un livret real — te muestra lo que vería el hotelero al recibir este check-in.",
    today: "Hoy",
    tomorrow: "Mañana",
    conditionLabels: {
      clear: "Soleado",
      "cloudy-sun": "Parcialmente nublado",
      cloudy: "Nublado",
      rain: "Lluvioso",
      storm: "Tormentoso",
      snow: "Nieve",
      fog: "Con niebla",
    },
    outfitTip(condition, max) {
      if (condition === "rain" || condition === "storm") return "Lleva paraguas, va a llover.";
      if (condition === "snow") return "Saca tu abrigo más grueso.";
      if (max >= 26) return "Short y camiseta, día de verano.";
      if (max >= 20) return "Camiseta de día, un suéter ligero para la noche.";
      if (max >= 14) return "Con un suéter ligero va bien.";
      return "Lleva una chaqueta abrigada.";
    },
  },
};

// Textes affichés en info-bulle (attribut title) uniquement sur les livrets
// de démonstration — pour qu'un futur hôte comprenne chaque tuile sans avoir
// à demander, sans jamais alourdir le vrai produit vu par les voyageurs.
const tileHints = {
  fr: {
    directions: "Vos indications pour arriver au logement, écrites une fois pour toutes.",
    wifi: "Le wifi que vous configurez apparaît ici, prêt à copier pour votre voyageur.",
    horaires: "Vos horaires d'arrivée et de départ, dans la langue du voyageur.",
    parking: "Vos indications de stationnement, écrites une fois pour toutes.",
    contact: "Votre voyageur peut vous écrire sur WhatsApp en un clic depuis ici.",
    rules: "Vos règles du logement, traduites automatiquement.",
    basuras: "Vos indications de tri sélectif.",
    info: "Toutes les infos pratiques du logement que vous voulez transmettre.",
    transfert: "Le voyageur réserve son transfert directement, sans appel.",
    tours: "Réservation de tours et activités (bientôt disponible).",
    carte: "Une carte qui localise précisément votre logement et les environs.",
    carnet: "Vos voyageurs laissent un message — un vrai livre d'or numérique.",
  },
  en: {
    directions: "Your directions to reach the property, written once and shown to everyone.",
    wifi: "The wifi you set up appears here, ready to copy for your guest.",
    horaires: "Your check-in and check-out times, in your guest's own language.",
    parking: "Your parking instructions, written once and shown to everyone.",
    contact: "Your guest can message you on WhatsApp in one tap from here.",
    rules: "Your house rules, automatically translated.",
    basuras: "Your waste-sorting instructions.",
    info: "Any practical info about the property you want to share.",
    transfert: "The guest books their transfer directly, no phone call needed.",
    tours: "Tour and activity booking (coming soon).",
    carte: "A map that pinpoints your property and the area around it.",
    carnet: "Your guests leave a message — a real digital guestbook.",
  },
  es: {
    directions: "Tus indicaciones para llegar al alojamiento, escritas una sola vez.",
    wifi: "El wifi que configuras aparece aquí, listo para copiar para tu huésped.",
    horaires: "Tus horarios de llegada y salida, en el idioma del huésped.",
    parking: "Tus indicaciones de aparcamiento, escritas una sola vez.",
    contact: "Tu huésped puede escribirte por WhatsApp con un clic desde aquí.",
    rules: "Tus reglas del alojamiento, traducidas automáticamente.",
    basuras: "Tus indicaciones de separación de basura.",
    info: "Cualquier información práctica del alojamiento que quieras compartir.",
    transfert: "El huésped reserva su transfer directamente, sin llamadas.",
    tours: "Reserva de tours y actividades (próximamente).",
    carte: "Un mapa que ubica con precisión tu alojamiento y los alrededores.",
    carnet: "Tus huéspedes dejan un mensaje — un verdadero libro de oro digital.",
  },
};

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function RouteIcon() {
  return (
    <svg {...iconProps} className="h-full w-full">
      <circle cx="6" cy="6" r="2.2" />
      <circle cx="18" cy="18" r="2.2" />
      <path d="M6 8.2V11a4 4 0 0 0 4 4h4a4 4 0 0 1 4 4v0.8" />
    </svg>
  );
}

function WifiIcon() {
  return (
    <svg {...iconProps} className="h-full w-full">
      <path d="M3 8.5a14 14 0 0 1 18 0" />
      <path d="M6.5 12a9 9 0 0 1 11 0" />
      <path d="M9.5 15.5a4.5 4.5 0 0 1 5 0" />
      <circle cx="12" cy="19" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg {...iconProps} className="h-full w-full">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg {...iconProps} className="h-full w-full">
      <path d="M5 4c-1 0-1.6.8-1.4 1.8C4.5 10.5 9.5 15.5 14.2 16.4c1 .2 1.8-.4 1.8-1.4v-2c0-.5-.4-1-.9-1.1l-2.6-.6c-.4-.1-.9 0-1.1.4l-.8 1.2A11 11 0 0 1 6.9 9.4l1.2-.8c.4-.3.5-.7.4-1.1L8 4.9C7.9 4.4 7.4 4 6.9 4H5z" />
    </svg>
  );
}

function ParkingIcon() {
  return <span className="text-2xl font-bold leading-none md:text-base">P</span>;
}

function CarIcon() {
  return (
    <svg {...iconProps} className="h-full w-full">
      <path d="M4 16V11l2-4h12l2 4v5" />
      <path d="M4 16h16" />
      <circle cx="7.5" cy="16.5" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="16.5" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CompassIcon() {
  return (
    <svg {...iconProps} className="h-full w-full">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M15 9l-2 6-6 2 2-6 6-2z" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg {...iconProps} className="h-full w-full">
      <path d="M12 21s-6.5-6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

function RulesIcon() {
  return (
    <svg {...iconProps} className="h-full w-full">
      <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19.5v-15z" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg {...iconProps} className="h-full w-full">
      <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M6 7l1 13a1.5 1.5 0 0 0 1.5 1.4h7a1.5 1.5 0 0 0 1.5-1.4L18 7" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg {...iconProps} className="h-full w-full">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5" />
      <circle cx="12" cy="7.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg {...iconProps} className="h-full w-full">
      <path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5v-13z" />
      <path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5v-13z" />
    </svg>
  );
}

function ChecklistIcon() {
  return (
    <svg {...iconProps} className="h-full w-full">
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 3h6v3H9z" />
      <path d="M8.5 12.5l1.6 1.6 3-3.2M8.5 17h7" />
    </svg>
  );
}

function IdCardIcon() {
  return (
    <svg {...iconProps} className="h-full w-full">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="8.5" cy="11" r="1.8" />
      <path d="M5 16c.5-1.8 2-2.6 3.5-2.6s3 .8 3.5 2.6" />
      <path d="M14 9.5h4M14 13h4" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="h-4 w-4">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.3 5L2 22l5.2-1.4c1.4.8 3.1 1.2 4.8 1.2 5.5 0 10-4.5 10-10S17.5 2 12 2zm5.9 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5.1-4.5-.1-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.5.8 1.9.8 2 .1.2.1.3 0 .5-.1.2-.1.3-.3.5l-.4.5c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1.2-.2.7-.8.9-1.1.2-.3.4-.2.6-.1.2.1 1.6.8 1.9.9.3.1.5.2.6.3.1.2.1.9-.1 1.6z" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </svg>
  );
}

function QrIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" className="h-4 w-4">
      <rect x="3.5" y="3.5" width="6" height="6" rx="1" />
      <rect x="14.5" y="3.5" width="6" height="6" rx="1" />
      <rect x="3.5" y="14.5" width="6" height="6" rx="1" />
      <path d="M14.5 14.5h3v3h-3zM20.5 14.5v3M17.5 20.5h3" strokeLinecap="round" />
    </svg>
  );
}

const weatherIconProps = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" };

function SunIcon() {
  return (
    <svg {...weatherIconProps} className="h-7 w-7">
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2.5v2.5M12 19v2.5M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2.5 12H5M19 12h2.5M4.2 19.8L6 18M18 6l1.8-1.8" />
    </svg>
  );
}

function CloudySunIcon() {
  return (
    <svg {...weatherIconProps} className="h-7 w-7">
      <path d="M9 8.5a4 4 0 0 1 7.6 1.8" />
      <circle cx="9" cy="8" r="0.2" />
      <path d="M6.5 20a3.8 3.8 0 0 1-1-7.5 4.5 4.5 0 0 1 8.7-1.2A4 4 0 0 1 17 19H6.5z" />
      <path d="M9 3.5v1.3M4.6 5.6l1 1M13.5 4.7l-.9 1.1" />
    </svg>
  );
}

function CloudyIcon() {
  return (
    <svg {...weatherIconProps} className="h-7 w-7">
      <path d="M6.5 19.5a3.8 3.8 0 0 1-1-7.5 4.5 4.5 0 0 1 8.7-1.2 4 4 0 0 1 1.8 7.7 4 4 0 0 1-1 .5H6.5z" />
    </svg>
  );
}

function RainIcon() {
  return (
    <svg {...weatherIconProps} className="h-7 w-7">
      <path d="M6.5 16a3.8 3.8 0 0 1-1-7.5 4.5 4.5 0 0 1 8.7-1.2A4 4 0 0 1 15 15H6.5z" />
      <path d="M8 18.5l-1 2.5M12 18.5l-1 2.5M16 18.5l-1 2.5" />
    </svg>
  );
}

function StormIcon() {
  return (
    <svg {...weatherIconProps} className="h-7 w-7">
      <path d="M6.5 14.5a3.8 3.8 0 0 1-1-7.5 4.5 4.5 0 0 1 8.7-1.2 4 4 0 0 1 1.8 7.7 4 4 0 0 1-1 .5H6.5z" />
      <path d="M12.5 15.5l-2.5 4h2.5l-1.5 3.5" />
    </svg>
  );
}

function SnowIcon() {
  return (
    <svg {...weatherIconProps} className="h-7 w-7">
      <path d="M6.5 14.5a3.8 3.8 0 0 1-1-7.5 4.5 4.5 0 0 1 8.7-1.2 4 4 0 0 1 1.8 7.7 4 4 0 0 1-1 .5H6.5z" />
      <path d="M8 18v4M6.3 19l3.4 2M9.7 19l-3.4 2M15 18v4M13.3 19l3.4 2M16.7 19l-3.4 2" />
    </svg>
  );
}

function FogIcon() {
  return (
    <svg {...weatherIconProps} className="h-7 w-7">
      <path d="M6 9.5a4.5 4.5 0 0 1 8.7-1.5" />
      <path d="M4 13.5h16M3 17h18M6 20.5h12" />
    </svg>
  );
}

const WEATHER_ICONS = {
  clear: SunIcon,
  "cloudy-sun": CloudySunIcon,
  cloudy: CloudyIcon,
  rain: RainIcon,
  storm: StormIcon,
  snow: SnowIcon,
  fog: FogIcon,
};

// Choisit un nombre de colonnes (4 à 6) qui remplit la dernière rangée le
// mieux possible pour N tuiles, plutôt qu'un nombre fixe qui laisse parfois
// une rangée finale à moitié vide (ex. 10 tuiles sur 6 colonnes → 6 puis 4).
function bestColumns(n) {
  if (n <= 4) return Math.max(n, 1);
  let best = 6;
  let bestFullness = -1;
  for (const c of [6, 5, 4]) {
    const remainder = n % c;
    const fullness = remainder === 0 ? 1 : remainder / c;
    if (fullness > bestFullness) {
      best = c;
      bestFullness = fullness;
    }
  }
  return best;
}

function whatsappHref(phone) {
  const digits = (phone || "").replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
  if (digits.replace("+", "").length < 8) return null;
  return `https://wa.me/${digits.replace("+", "")}`;
}

// Accepte watch?v=, youtu.be/, embed/ et shorts/ — les formats de lien qu'un
// hôte copierait sans y penser depuis l'app ou le navigateur YouTube.
function youtubeEmbedUrl(url) {
  if (!url) return null;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  let id = null;
  if (parsed.hostname.includes("youtu.be")) {
    id = parsed.pathname.slice(1);
  } else if (parsed.hostname.includes("youtube.com")) {
    if (parsed.pathname === "/watch") id = parsed.searchParams.get("v");
    else if (parsed.pathname.startsWith("/embed/")) id = parsed.pathname.split("/embed/")[1];
    else if (parsed.pathname.startsWith("/shorts/")) id = parsed.pathname.split("/shorts/")[1];
  }
  return id ? `https://www.youtube.com/embed/${id}` : null;
}

function VideoEmbed({ url, title }) {
  const embedUrl = youtubeEmbedUrl(url);
  if (!embedUrl) return null;
  return (
    <div className="relative mt-3 w-full overflow-hidden rounded" style={{ paddingTop: "56.25%" }}>
      <iframe
        src={embedUrl}
        className="absolute inset-0 h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        title={title}
      />
    </div>
  );
}

export default function LivretMenu({ property, slug, locale = "fr", isDemo = false, weather = null }) {
  const t = content[locale];
  const hints = tileHints[locale];
  const [active, setActive] = useState(null);
  const [displayedItem, setDisplayedItem] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [wifiQr, setWifiQr] = useState(null);
  const [generatingQr, setGeneratingQr] = useState(false);
  const closeButtonRef = useRef(null);

  // Statistiques pour l'hôte (page Premium « Statistiques ») : une ouverture
  // par session de navigateur — un rechargement ou un retour depuis la carte
  // ne compte pas deux fois — puis chaque tuile touchée.
  function track(event) {
    try {
      navigator.sendBeacon("/api/track", JSON.stringify({ slug, event }));
    } catch {
      // Statistique perdue, rien de grave pour le voyageur.
    }
  }

  useEffect(() => {
    const key = `tb_open_${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // sessionStorage bloqué (navigation privée stricte) : on compte quand même.
    }
    track("open");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const infoItems = [
    ...(property.directions
      ? [{ key: "directions", label: t.directions, icon: <RouteIcon />, detail: property.directions }]
      : []),
    ...(property.wifi_ssid && property.wifi_password
      ? [{ key: "wifi", label: t.wifi, icon: <WifiIcon />, detail: `${property.wifi_ssid} · ${property.wifi_password}` }]
      : []),
    ...(property.checkin || property.checkout
      ? [
          {
            key: "horaires",
            label: t.horaires,
            icon: <ClockIcon />,
            detail: t.schedule((property.checkin || "").toLowerCase(), (property.checkout || "").toLowerCase()),
          },
        ]
      : []),
    ...(property.parking
      ? [{ key: "parking", label: t.parking, icon: <ParkingIcon />, detail: property.parking }]
      : []),
    ...(property.contact_name || property.contact || property.contact_phone
      ? [
          {
            key: "contact",
            label: t.contact,
            icon: <PhoneIcon />,
            detail: [property.contact_name || property.contact, property.contact_phone].filter(Boolean).join(" · "),
          },
        ]
      : []),
    ...(property.house_rules
      ? [{ key: "rules", label: t.rules, icon: <RulesIcon />, detail: property.house_rules }]
      : []),
    ...(property.waste_instructions || property.waste_photo
      ? [{ key: "basuras", label: t.trash, icon: <TrashIcon />, detail: property.waste_instructions }]
      : []),
    ...(property.general_info
      ? [{ key: "info", label: t.info, icon: <InfoIcon />, detail: property.general_info }]
      : []),
    ...cleanCustomButtons(property.custom_buttons).map((b) => ({
      key: `custom-${b.id}`,
      custom: true,
      label: b.label,
      icon: <CustomIcon name={b.icon} />,
      detail: b.text,
      video: b.video,
    })),
  ];

  const navItems = [
    ...(property.postal_code?.startsWith("06")
      ? [{ key: "transfert", label: t.transfert, icon: <CarIcon /> }]
      : []),
    { key: "tours", label: t.tours, icon: <CompassIcon /> },
    { key: "carte", label: t.carteLocale, icon: <PinIcon /> },
    { key: "carnet", label: t.livreOr, icon: <BookIcon /> },
    // Inventaire : plan Premium, et seulement si l'hôte l'a activé.
    ...(property.plan === "premium" && property.inventory_enabled ? [{ key: "inventaire", label: t.inventaire, icon: <ChecklistIcon /> }] : []),
  ];

  const showDemoLink = isDemo && property.plan === "premium";

  const tiles = [...infoItems, ...navItems];
  const activeItem = tiles.find((i) => i.key === active);
  const isNav = navItems.some((i) => i.key === displayedItem?.key);
  const cols = bestColumns(tiles.length);
  const wideFillers = tiles.length % cols === 0 ? 0 : cols - (tiles.length % cols);
  const whatsapp = whatsappHref(property.contact_phone);

  function close() {
    setActive(null);
    setCopied(false);
    setWifiQr(null);
  }

  // Format standard "WIFI:" reconnu par les appareils de la caméra native
  // (iOS et Android) — scanner ce QR propose directement "Rejoindre le
  // réseau", sans que le voyageur tape le mot de passe. Les caractères
  // spéciaux du format doivent être échappés d'un antislash.
  function escapeWifiField(value) {
    return String(value).replace(/([\\;,:"])/g, "\\$1");
  }

  async function generateWifiQr() {
    setGeneratingQr(true);
    const payload = `WIFI:T:WPA;S:${escapeWifiField(property.wifi_ssid)};P:${escapeWifiField(property.wifi_password)};;`;
    const url = await QRCode.toDataURL(payload, {
      width: 480,
      margin: 2,
      color: { dark: "#223339", light: "#f7f1e4" },
    });
    setWifiQr(url);
    setGeneratingQr(false);
  }

  useEffect(() => {
    if (!active) return;
    closeButtonRef.current?.focus();

    function onKeyDown(e) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [active]);

  // Le panneau reste monté pendant la fermeture (isClosing) pour pouvoir
  // jouer une transition de sortie symétrique à l'entrée — sans ça, React
  // le démonterait instantanément dès que `active` redevient null.
  useEffect(() => {
    if (activeItem) {
      // Synchronise volontairement displayedItem sur l'ouverture — cf. le
      // commentaire ci-dessus, ce n'est pas dérivable au rendu puisqu'on doit
      // garder l'ancienne valeur pendant la fermeture.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDisplayedItem(activeItem);
      setIsClosing(false);
    } else if (displayedItem) {
      setIsClosing(true);
      const timer = setTimeout(() => setDisplayedItem(null), 280);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  async function copyWifiPassword() {
    try {
      await navigator.clipboard.writeText(property.wifi_password || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Presse-papiers indisponible (permissions navigateur) : on ignore silencieusement.
    }
  }

  return (
    <div>
      {weather && weather.length > 0 && (
        <div className="mb-5">
          <div className="grid grid-cols-2 gap-3">
            {weather.slice(0, 2).map((day, i) => {
              const Icon = WEATHER_ICONS[day.condition] || CloudyIcon;
              return (
                <div
                  key={day.date}
                  className="flex items-center gap-3 rounded-2xl border border-sand-dim bg-sand-card px-4 py-3 md:rounded-xl"
                >
                  <span className="shrink-0 text-[var(--host-accent-deep)]">
                    <Icon />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-ink/50">{i === 0 ? t.today : t.tomorrow}</p>
                    <p className="text-sm font-bold text-ink">
                      {day.max}° <span className="font-normal text-ink/50">/ {day.min}°</span>
                    </p>
                    <p className="text-xs text-ink/60">{t.conditionLabels[day.condition] || t.conditionLabels.cloudy}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 rounded-2xl border border-sand-dim bg-sand-card px-4 py-2.5 text-center font-display italic text-sm text-ink/80 md:rounded-xl">
            {t.outfitTip(weather[0].condition, weather[0].max)}
          </p>
        </div>
      )}

      <div
        className="grid grid-cols-2 gap-4 sm:gap-3 tile-grid-wide"
        style={{ "--tile-cols": cols }}
        inert={!!displayedItem}
      >
        {tiles.map((item) => {
          const isActive = active === item.key;
          const hint = isDemo ? hints[item.key] : undefined;
          const className = `flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl text-center transition active:scale-[0.96] md:gap-1.5 md:rounded-xl md:border md:shadow-sm ${
            isActive
              ? "bg-[var(--host-accent)] text-ink ring-2 ring-inset ring-ink/60 md:border-[var(--host-accent)] md:bg-[var(--host-accent-tint-strong)] md:text-ink md:ring-0"
              : "bg-[var(--host-accent)] text-ink md:border-[var(--host-accent)]/30 md:bg-[var(--host-accent-tint)] md:text-ink md:hover:border-[var(--host-accent)]"
          }`;
          return (
            <button key={item.key} type="button" onClick={() => {
                setActive(item.key);
                if (!item.custom) track(item.key);
              }} title={hint} className={className}>
              <span className="h-9 w-9 md:h-6 md:w-6">{item.icon}</span>
              <span className="text-sm font-bold uppercase leading-tight tracking-wide md:text-[11px]">
                {item.label}
              </span>
            </button>
          );
        })}
        {tiles.length % 2 !== 0 && <div aria-hidden="true" className="aspect-square sm:hidden" />}
        {Array.from({ length: wideFillers }).map((_, i) => (
          <div key={`filler-${i}`} aria-hidden="true" className="hidden aspect-square sm:block" />
        ))}
      </div>

      {showDemoLink && (
        <div className="mt-6 rounded border border-dashed border-[var(--host-accent-deep)] bg-sand-card p-4">
          <p className="text-xs text-ink/60">{t.demoHint}</p>
          <a
            href="/demo-checkin"
            className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-[var(--host-accent-deep)] hover:underline"
          >
            <span className="h-4 w-4">
              <IdCardIcon />
            </span>
            {t.demoHostView} →
          </a>
        </div>
      )}

      {displayedItem && (
        <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-6">
          <div
            className={`sheet-backdrop absolute inset-0 bg-[#12202a]/60 backdrop-blur-sm ${isClosing ? "is-closing" : ""}`}
            onClick={close}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="livret-sheet-title"
            className={`sheet-panel relative z-10 max-h-[85vh] w-full overflow-y-auto rounded-t-3xl bg-sand-card p-6 shadow-2xl sm:max-w-md sm:rounded-3xl ${isClosing ? "is-closing" : ""}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--host-accent)] text-ink">
                  <span className="h-5 w-5">{displayedItem.icon}</span>
                </span>
                <span id="livret-sheet-title" className="font-display italic text-xl text-ink">
                  {displayedItem.label}
                </span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={close}
                aria-label={t.close}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink/40 transition hover:bg-sand hover:text-ink active:scale-90"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="mt-4">
              {!isNav && (
                <>
                  <FormattedText text={displayedItem.detail} />
                  {displayedItem.custom && <VideoEmbed url={displayedItem.video} title={displayedItem.label} />}

                  {displayedItem.key === "wifi" && property.wifi_password && (
                    <div className="mt-3 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={copyWifiPassword}
                        className="inline-flex items-center gap-2 rounded border border-aqua-deep px-4 py-2 text-sm font-bold text-aqua-deep transition-colors hover:bg-aqua-deep hover:text-sand-card"
                      >
                        <CopyIcon />
                        {copied ? t.copied : t.copyPassword}
                      </button>
                      {!wifiQr && (
                        <button
                          type="button"
                          onClick={generateWifiQr}
                          disabled={generatingQr}
                          className="inline-flex items-center gap-2 rounded border border-aqua-deep px-4 py-2 text-sm font-bold text-aqua-deep transition-colors hover:bg-aqua-deep hover:text-sand-card disabled:opacity-60"
                        >
                          <QrIcon />
                          {generatingQr ? t.generatingQr : t.showWifiQr}
                        </button>
                      )}
                    </div>
                  )}

                  {displayedItem.key === "wifi" && wifiQr && (
                    <div className="mt-4 text-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={wifiQr} alt="QR code wifi" className="mx-auto h-40 w-40" />
                      <p className="mt-2 text-xs text-ink/60">{t.scanToConnect}</p>
                    </div>
                  )}

                  {displayedItem.key === "contact" && whatsapp && (
                    <a
                      href={whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 rounded bg-[#25D366] px-4 py-2 text-sm font-bold text-white transition-opacity hover:opacity-90"
                    >
                      <WhatsAppIcon />
                      {t.whatsapp}
                    </a>
                  )}

                  {displayedItem.key === "basuras" && (property.waste_photo || property.waste_video_url) && (
                    <div className="mt-3">
                      {property.waste_photo && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={property.waste_photo}
                          alt={t.trashPhotoAlt}
                          className="h-40 w-full rounded object-cover border border-sand-dim"
                        />
                      )}
                      <VideoEmbed url={property.waste_video_url} title={t.video} />
                    </div>
                  )}

                  {displayedItem.key === "horaires" &&
                    (property.key_instructions ||
                      property.key_lockbox_code ||
                      property.key_photos?.length > 0 ||
                      property.key_video_url) && (
                      <div className="mt-4 border-t border-sand-dim pt-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-ink/60">
                          {t.keyPickup}
                        </span>
                        <FormattedText text={property.key_instructions} className="mt-2" />
                        {property.key_lockbox_code && (
                          <p className="mt-2 text-ink">
                            {t.accessCode}{" "}
                            <span className="font-bold tracking-widest">{property.key_lockbox_code}</span>
                          </p>
                        )}
                        {property.key_photos?.length > 0 && (
                          <div className="mt-3 flex gap-2 overflow-x-auto">
                            {property.key_photos.map((url) => (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                key={url}
                                src={url}
                                alt={t.keyPhotoAlt}
                                className="h-24 w-24 shrink-0 rounded object-cover border border-sand-dim"
                              />
                            ))}
                          </div>
                        )}
                        <VideoEmbed url={property.key_video_url} title={t.video} />
                      </div>
                    )}
                </>
              )}

              {isNav && (
                <>
                  {displayedItem.key === "transfert" && (
                    <TransfertForm
                      slug={slug}
                      propertyName={property.name}
                      propertyAddress={fullAddress(property)}
                      locale={locale}
                      rates={property.transfer_rates}
                    />
                  )}
                  {displayedItem.key === "tours" && (
                    <div className="rounded border border-sand-dim bg-sand p-5">
                      <p className="text-ink">{t.toursComingSoon}</p>
                    </div>
                  )}
                  {displayedItem.key === "carte" && (
                    <CarteInteractive property={property} locale={locale} />
                  )}
                  {displayedItem.key === "carnet" && <CarnetPanel slug={slug} locale={locale} />}
                  {displayedItem.key === "inventaire" && <InventoryGuest slug={slug} locale={locale} />}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
