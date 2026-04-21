import ManuSmritiPage from "./ManuSmritiPage";
import {
  createBookPageJsonLd,
  createBreadcrumbJsonLd,
  createPageMetadata,
} from "@/lib/seo";

const title = "Manu Smriti: Dharma, Law, and Ancient Indian Thought";
const description =
  "Read Manu Smriti on Tatva, an important dharma text of ancient India covering law, conduct, ethics, and social thought.";
const path = "/manu-smriti";
const image = "/manu%20smriti.png";
const keywords = ["Manu Smriti online", "Dharma Shastra", "Laws of Manu"];

export const metadata = createPageMetadata({
  title,
  description,
  path,
  image,
  keywords,
});

export default function Page() {
  const schemas = [
    createBookPageJsonLd({ name: "Manu Smriti", description, path, image, keywords }),
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Contents", path: "/contents" },
      { name: "Manu Smriti", path },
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
      <ManuSmritiPage />
    </>
  );
}
