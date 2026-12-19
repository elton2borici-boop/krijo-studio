/**
 * The packages on offer — the single source of truth.
 *
 * Read by the pricing cards, the contact form's radio options, the API's
 * validation enum, lead notifications and the JSON-LD offer catalog. Change a
 * price or add a package here and every one of those follows.
 */

export type Package = {
  id: PackageId;
  name: string;
  /** Euros, VAT included. */
  price: number;
  /** Billed monthly rather than once. */
  monthly?: boolean;
  note: string;
  description: string;
  features: string[];
  cta: string;
  /** The one plan the page steers people toward. */
  starred?: boolean;
};

export const PACKAGE_IDS = [
  "vetem-faqja",
  "faqja-plus-domain",
  "mirembajtje",
  "premium",
] as const;

export type PackageId = (typeof PACKAGE_IDS)[number];

/** Extra contact-form option for people who don't fit a package. */
export const OTHER_OPTION = { id: "tjeter", label: "Diçka tjetër / pyetje" } as const;

/** Every value the contact form may submit for `package`. */
export const INTEREST_IDS = [...PACKAGE_IDS, OTHER_OPTION.id] as const;

export const packages: Package[] = [
  {
    id: "vetem-faqja",
    name: "Vetëm Faqja",
    price: 299,
    note: "Një pagesë e vetme, pa kosto mujore.",
    description: "Ti sjell domain-in dhe hosting-un, ne ndërtojmë faqen.",
    features: [
      "Deri në 5 faqe të personalizuara",
      "Dizajn unik, kod nga zero",
      "Plotësisht responsive",
      "Formular kontakti",
      "SEO bazë",
      "Dorëzim brenda 7 ditësh",
    ],
    cta: "Zgjidh këtë pako",
  },
  {
    id: "faqja-plus-domain",
    name: "Faqja + Domain",
    price: 399,
    note: "Një pagesë e vetme, me domain dhe email për 1 vit.",
    description: "Gjithçka që të duhet për të nisur, pa blerë asgjë tjetër veçmas.",
    features: [
      "Gjithçka nga pakoja Vetëm Faqja",
      "Domain falas vitin e parë (.al/.com)",
      "Email profesional @biznesi-yt",
      "DNS i konfiguruar plotësisht",
      "Integrim me Instagram & Facebook",
      "Dorëzim brenda 5 ditësh",
    ],
    cta: "Nis me këtë pako",
    starred: true,
  },
  {
    id: "mirembajtje",
    name: "Mirëmbajtje",
    price: 29,
    monthly: true,
    note: "Pa kontratë afatgjatë, e anulon kur të duash.",
    description: "Faqen e ke tashmë, ne e mbajmë në rregull çdo muaj.",
    features: [
      "Përditësime të rregullta",
      "Kopje rezervë ditore",
      "Monitorim 24/7",
      "Rregullim defektesh",
      "2 ndryshime përmbajtjeje/muaj",
      "Raport mujor",
    ],
    cta: "Aktivizo mirëmbajtjen",
  },
  {
    id: "premium",
    name: "Gjithçka",
    price: 799,
    note: "Plus €39/muaj për mirëmbajtjen.",
    description:
      "Lansim i plotë: faqe, domain, hosting, email, SEO, mirëmbajtje.",
    features: [
      "Numër i pakufizuar faqesh",
      "Domain .al + .com (2 vjet)",
      "Hosting premium me CDN global",
      "5 email-e profesionale",
      "Mirëmbajtje 24/7 e përfshirë",
      "SEO i avancuar + Google Ads",
      "Blog / Lajme / Newsletter",
      "Linjë WhatsApp e dedikuar",
    ],
    cta: "Zgjidh këtë pako",
  },
];

/** "€29/muaj" or "€299". */
export function formatPrice(p: Pick<Package, "price" | "monthly">) {
  return `€${p.price}${p.monthly ? "/muaj" : ""}`;
}

/** The unit printed next to a big price figure: "€" or "€/muaj". */
export function priceUnit(p: Pick<Package, "monthly">) {
  return p.monthly ? "€/muaj" : "€";
}

/** Human label for a submitted interest id, e.g. "Mirëmbajtje (€29/muaj)". */
export function interestLabel(id: string): string {
  if (id === OTHER_OPTION.id) return OTHER_OPTION.label;
  const p = packages.find((pkg) => pkg.id === id);
  return p ? `${p.name} (${formatPrice(p)})` : id;
}
