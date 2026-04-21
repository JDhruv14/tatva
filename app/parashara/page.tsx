import ParasharaPage from "./ParasharaPage";
import {
  createBookPageJsonLd,
  createBreadcrumbJsonLd,
  createPageMetadata,
} from "@/lib/seo";

const title = "Parashara Hora Shastra: Vedic Astrology Text";
const description =
  "Read Parashara Hora Shastra on Tatva, the foundational classical text of Vedic astrology with structured access to its teachings and chapters.";
const path = "/parashara";
const image = "/parahar%20sastra.png";
const keywords = ["Parashara Hora Shastra", "Vedic astrology text", "Jyotish scripture"];

export const metadata = createPageMetadata({
  title,
  description,
  path,
  image,
  keywords,
});

export default function Page() {
  const schemas = [
    createBookPageJsonLd({ name: "Parashara Hora Shastra", description, path, image, keywords }),
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Contents", path: "/contents" },
      { name: "Parashara Hora Shastra", path },
    ]),
  ];

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <ParasharaPage />
    </>
  );
}
