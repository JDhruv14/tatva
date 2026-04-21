import DeviMahatmyamPage from "./DeviMahatmyamPage";
import {
  createBookPageJsonLd,
  createBreadcrumbJsonLd,
  createPageMetadata,
} from "@/lib/seo";

const title = "Devi Mahatmyam: Durga Saptashati and Sacred Mythology";
const description =
  "Read Devi Mahatmyam on Tatva, the sacred text of the Divine Mother also known as Durga Saptashati, with accessible chapter navigation and scripture context.";
const path = "/devi-mahatmyam";
const image = "/devi.png";
const keywords = ["Devi Mahatmyam online", "Durga Saptashati", "Divine Mother scripture"];

export const metadata = createPageMetadata({
  title,
  description,
  path,
  image,
  keywords,
});

export default function Page() {
  const schemas = [
    createBookPageJsonLd({ name: "Devi Mahatmyam", description, path, image, keywords }),
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Contents", path: "/contents" },
      { name: "Devi Mahatmyam", path },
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
      <DeviMahatmyamPage />
    </>
  );
}
