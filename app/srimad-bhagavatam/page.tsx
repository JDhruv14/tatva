import SrimadBhagavatamPage from "./SrimadBhagavatamPage";
import {
  createBookPageJsonLd,
  createBreadcrumbJsonLd,
  createPageMetadata,
} from "@/lib/seo";

const title = "Srimad Bhagavatam: Krishna, Bhakti, and Purana Wisdom";
const description =
  "Read Srimad Bhagavatam on Tatva and explore the Krishna tradition, bhakti philosophy, and Purana literature across its skandhas and chapters.";
const path = "/srimad-bhagavatam";
const image = "/srimad%20bhagvatam.png";
const keywords = ["Srimad Bhagavatam online", "Bhagavata Purana", "Krishna scripture"];

export const metadata = createPageMetadata({
  title,
  description,
  path,
  image,
  keywords,
});

export default function Page() {
  const schemas = [
    createBookPageJsonLd({ name: "Srimad Bhagavatam", description, path, image, keywords }),
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Contents", path: "/contents" },
      { name: "Srimad Bhagavatam", path },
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
      <SrimadBhagavatamPage />
    </>
  );
}
