import RamayanaPage from "./RamayanaPage";
import {
  createBookPageJsonLd,
  createBreadcrumbJsonLd,
  createPageMetadata,
} from "@/lib/seo";

const title = "Ramayana: Story of Rama, Sita, and Hanuman";
const description =
  "Read the Ramayana on Tatva with chapter-wise access to the timeless Indian epic of Rama, Sita, Hanuman, dharma, devotion, and mythology.";
const path = "/ramayana";
const image = "/ramayana.png";
const keywords = ["Ramayana online", "Rama and Sita", "Hanuman", "Valmiki Ramayana"];

export const metadata = createPageMetadata({
  title,
  description,
  path,
  image,
  keywords,
});

export default function Page() {
  const schemas = [
    createBookPageJsonLd({ name: "Ramayana", description, path, image, keywords }),
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Contents", path: "/contents" },
      { name: "Ramayana", path },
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
      <RamayanaPage />
    </>
  );
}
