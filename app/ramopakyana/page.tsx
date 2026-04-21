import RamopakyanaPage from "./RamopakyanaPage";
import {
  createBookPageJsonLd,
  createBreadcrumbJsonLd,
  createPageMetadata,
} from "@/lib/seo";

const title = "Ramopakhyana: Rama Narrative within the Mahabharata";
const description =
  "Read Ramopakhyana on Tatva, the condensed Rama narrative embedded in the Mahabharata, with direct access to this important crossover text of Indian epic tradition.";
const path = "/ramopakyana";
const image = "/R%C4%81mop%C4%81khy%C4%81na.png";
const keywords = ["Ramopakhyana", "Mahabharata Rama story", "Indian epic text"];

export const metadata = createPageMetadata({
  title,
  description,
  path,
  image,
  keywords,
});

export default function Page() {
  const schemas = [
    createBookPageJsonLd({ name: "Ramopakhyana", description, path, image, keywords }),
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Contents", path: "/contents" },
      { name: "Ramopakhyana", path },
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
      <RamopakyanaPage />
    </>
  );
}
