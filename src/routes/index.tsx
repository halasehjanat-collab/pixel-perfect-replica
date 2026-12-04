import { createFileRoute } from "@tanstack/react-router";
import BuildingDashboard from "@/features/building/BuildingDashboard";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "مفتاح | إدارة برج الياسمين" },
      {
        name: "description",
        content:
          "لوحة إدارة عقارية تفاعلية بالعربية، لاستعراض برج الياسمين ثلاثي الأبعاد وإدارة الوحدات والمرافق والصيانة ببيانات توضيحية.",
      },
      { property: "og:title", content: "مفتاح | إدارة برج الياسمين" },
      {
        property: "og:description",
        content: "استعرض المبنى والوحدات والمرافق والصيانة في لوحة عربية تفاعلية ثلاثية الأبعاد.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BuildingDashboard,
});
