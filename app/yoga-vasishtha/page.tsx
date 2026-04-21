import YogaVasishthaPage from "./YogaVasishthaPage";
import {
  createBookPageJsonLd,
  createBreadcrumbJsonLd,
  createPageMetadata,
} from "@/lib/seo";

const title = "Yoga Vasishtha: Advaita, Consciousness, and Philosophy";
const description =
  "Read Yoga Vasishtha on Tatva, the philosophical dialogue on consciousness, non-duality, liberation, and the inner life of the seeker.";
const path = "/yoga-vasishtha";
const image = "/yoga%20vasistha.png";
const keywords = ["Yoga Vasishtha online", "Advaita Vedanta text", "consciousness philosophy"];

export const metadata = createPageMetadata({
  title,
  description,
  path,
  image,
  keywords,
});

export default function Page() {
  const schemas = [
    createBookPageJsonLd({ name: "Yoga Vasishtha", description, path, image, keywords }),
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Contents", path: "/contents" },
      { name: "Yoga Vasishtha", path },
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
      <YogaVasishthaPage />
    </>
  );
}
