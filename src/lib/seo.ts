import type { Metadata } from "next";

export const SITE_URL = "https://tatva.info";
export const SITE_NAME = "Tatva";
export const SITE_TITLE = "\u0924\u0924\u094d\u0924\u094d\u0935 (Tatva)";
export const DEFAULT_OG_IMAGE = "/og_home.png";
export const DEFAULT_DESCRIPTION =
  "Tatva is a digital library of ancient Indian scriptures, spirituality, mythology, and timeless books including the Vedas, Ramayana, Mahabharata, Bhagavad Gita, and more.";

export const DEFAULT_KEYWORDS = [
  "Tatva",
  "tatva.info",
  "ancient Indian scriptures",
  "Indian spirituality",
  "Indian mythology",
  "Hindu scriptures",
  "Sanskrit texts",
  "Vedas",
  "Ramayana",
  "Mahabharata",
  "Bhagavad Gita",
  "Indian books",
  "spiritual books",
  "Sanatan Dharma",
];

export function absoluteUrl(path = "/") {
  return path.startsWith("http") ? path : `${SITE_URL}${path}`;
}

type PageMetadataOptions = {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  image?: string;
  type?: "website" | "article";
  noIndex?: boolean;
};

export function createPageMetadata({
  title,
  description,
  path = "/",
  keywords = [],
  image = DEFAULT_OG_IMAGE,
  type = "website",
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const canonical = absoluteUrl(path);
  const imageUrl = absoluteUrl(image);

  return {
    title,
    description,
    keywords: [...DEFAULT_KEYWORDS, ...keywords],
    alternates: {
      canonical,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      type,
      url: canonical,
      siteName: SITE_TITLE,
      title,
      description,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${title} | ${SITE_NAME}`,
        },
      ],
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
      creator: "@dhruvtwt_",
      site: "@dhruvtwt_",
    },
  };
}

type CollectionPageJsonLdOptions = {
  name: string;
  description: string;
  path: string;
  about?: string[];
};

export function createCollectionPageJsonLd({
  name,
  description,
  path,
  about = [],
}: CollectionPageJsonLdOptions) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: absoluteUrl(path),
    isPartOf: {
      "@type": "WebSite",
      name: SITE_TITLE,
      url: SITE_URL,
    },
    about,
  };
}

type BookPageJsonLdOptions = {
  name: string;
  description: string;
  path: string;
  image?: string;
  keywords?: string[];
};

export function createBookPageJsonLd({
  name,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  keywords = [],
}: BookPageJsonLdOptions) {
  const url = absoluteUrl(path);

  return {
    "@context": "https://schema.org",
    "@type": "Book",
    name,
    description,
    url,
    image: absoluteUrl(image),
    inLanguage: ["sa", "en"],
    about: keywords,
    isPartOf: {
      "@type": "WebSite",
      name: SITE_TITLE,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}

export function createBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
