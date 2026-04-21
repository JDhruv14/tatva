import BhagavadGitaPage from "./BhagavadGitaPage";
import {
  createBookPageJsonLd,
  createBreadcrumbJsonLd,
  createPageMetadata,
} from "@/lib/seo";

const title = "Bhagavad Gita: Sanskrit Text and English Translation";
const description =
  "Read the Bhagavad Gita on Tatva with Sanskrit text, English translation, and chapter-wise navigation through Krishna and Arjuna's timeless spiritual dialogue.";
const path = "/bhagavad-gita";
const image = "/gita.png";
const keywords = ["Bhagavad Gita online", "Krishna and Arjuna", "Gita Sanskrit text"];

export const metadata = createPageMetadata({
  title,
  description,
  path,
  image,
  keywords,
});

export default function Page() {
  const schemas = [
    createBookPageJsonLd({ name: "Bhagavad Gita", description, path, image, keywords }),
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Contents", path: "/contents" },
      { name: "Bhagavad Gita", path },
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
      <BhagavadGitaPage />
    </>
  );
}
