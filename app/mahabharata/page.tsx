import MahabharataPage from "./MahabharataPage";
import {
  createBookPageJsonLd,
  createBreadcrumbJsonLd,
  createPageMetadata,
} from "@/lib/seo";

const title = "Mahabharata: Epic of India, Mythology, and Philosophy";
const description =
  "Read the Mahabharata on Tatva with structured access to one of India's greatest epics, including its mythology, philosophy, and connections to the Bhagavad Gita.";
const path = "/mahabharata";
const image = "/mahabharata.png";
const keywords = ["Mahabharata online", "Indian epic", "Kurukshetra", "Vyasa"];

export const metadata = createPageMetadata({
  title,
  description,
  path,
  image,
  keywords,
});

export default function Page() {
  const schemas = [
    createBookPageJsonLd({ name: "Mahabharata", description, path, image, keywords }),
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Contents", path: "/contents" },
      { name: "Mahabharata", path },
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
      <MahabharataPage />
    </>
  );
}
