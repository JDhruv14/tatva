import MarkandeyaPuranaPage from "./MarkandeyaPuranaPage";
import {
  createBookPageJsonLd,
  createBreadcrumbJsonLd,
  createPageMetadata,
} from "@/lib/seo";

const title = "Markandeya Purana: Mythology, Creation Stories, and Wisdom";
const description =
  "Read Markandeya Purana on Tatva and explore ancient Indian mythology, cosmology, and spiritual teachings, including the revered Devi Mahatmyam.";
const path = "/markandeya-purana";
const image = "/markandaye%20puran.png";
const keywords = ["Markandeya Purana online", "Purana mythology", "Devi Mahatmyam source"];

export const metadata = createPageMetadata({
  title,
  description,
  path,
  image,
  keywords,
});

export default function Page() {
  const schemas = [
    createBookPageJsonLd({ name: "Markandeya Purana", description, path, image, keywords }),
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Contents", path: "/contents" },
      { name: "Markandeya Purana", path },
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
      <MarkandeyaPuranaPage />
    </>
  );
}
