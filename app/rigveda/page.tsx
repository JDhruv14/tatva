import RigvedaPage from "./RigvedaPage";
import {
  createBookPageJsonLd,
  createBreadcrumbJsonLd,
  createPageMetadata,
} from "@/lib/seo";

const title = "Rigveda: Ancient Vedic Hymns and Sanskrit Text";
const description =
  "Read the Rigveda on Tatva, the oldest Veda of India, with structured access to mandalas, hymns, Sanskrit verses, and their spiritual context.";
const path = "/rigveda";
const image = "/rigveda.png";
const keywords = ["Rigveda online", "Vedic hymns", "Sanskrit Veda", "mandalas"];

export const metadata = createPageMetadata({
  title,
  description,
  path,
  image,
  keywords,
});

export default function Page() {
  const schemas = [
    createBookPageJsonLd({ name: "Rigveda", description, path, image, keywords }),
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Contents", path: "/contents" },
      { name: "Rigveda", path },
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
      <RigvedaPage />
    </>
  );
}
