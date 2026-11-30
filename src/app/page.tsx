import HomePage from "@/components/home/HomePage";
import { Metadata } from "next";

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").toLowerCase();
const isProductionIndexable =
  apiBaseUrl.length > 0 &&
  !apiBaseUrl.includes("uat") &&
  !apiBaseUrl.includes("dev") &&
  !apiBaseUrl.includes("localhost");

// Home page structured data (Organization + WebSite + WebPage), as supplied by the SEO team
const homeSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://hubeco.market/#organization",
      name: "Hubeco",
      url: "https://hubeco.market/",
      description:
        "Hubeco is an Indian digital marketplace for sustainable building materials, eco-friendly construction products and procurement solutions. It connects buyers with suppliers and provides access to quotation requests and green financing solutions.",
      logo: {
        "@type": "ImageObject",
        "@id": "https://hubeco.market/#logo",
        url: "https://hubeco.market/images/Rlogo.png",
        contentUrl: "https://hubeco.market/images/Rlogo.png",
      },
      email: "info@hubeco.market",
      telephone: "+91 9985544055",
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+91 9985544055",
        email: "info@hubeco.market",
        contactType: "customer support",
        areaServed: "IN",
        availableLanguage: ["English", "Hindi"],
      },
      sameAs: [
        "https://www.instagram.com/hubeco.market/",
        "https://www.facebook.com/people/HubecoMarket/61566048633254/",
        "https://www.youtube.com/@hubeco.marketplace",
        "https://www.linkedin.com/company/hubeco-market/",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://hubeco.market/#website",
      url: "https://hubeco.market/",
      name: "Hubeco",
      publisher: { "@id": "https://hubeco.market/#organization" },
      inLanguage: "en-IN",
    },
    {
      "@type": "WebPage",
      "@id": "https://hubeco.market/#webpage",
      url: "https://hubeco.market/",
      name: "Sustainable Building Materials & Green Construction Products | Hubeco",
      description:
        "Discover sustainable building materials in India. Explore eco-friendly construction products, connect with suppliers, request quotations and access green financing through Hubeco.",
      isPartOf: { "@id": "https://hubeco.market/#website" },
      about: { "@id": "https://hubeco.market/#organization" },
      mainEntity: { "@type": "Thing", name: "Sustainable Building Materials" },
      inLanguage: "en-IN",
    },
  ],
};

export const metadata: Metadata = {
  title: "Sustainable Building Materials Marketplace | Hubeco",
  description:
    "Source sustainable building materials through Hubeco. Explore products, compare specifications and request pricing from suppliers for your projects",
  keywords:
    "sustainable building materials marketplace India, Green building materials, sustainable building materials, green construction materials, construction materials, sustainable materials, marketplace for green building materials, online shopping for building materials, online shopping for green building materials, online shopping for sustainable building materials, eco-friendly construction, green building materials, sustainable construction, buy eco materials, B2B construction marketplace, green construction solutions, carbon-neutral materials, environmentally friendly building suppliers, bio-digesters, waste management solutions, organic waste recycling, recycled construction materials, energy-efficient building materials, thermal insulation, solar roofing, smart glass, eco-friendly insulation, cool roof technology, sustainable energy solutions,low-carbon cement, green concrete, sustainable construction materials, eco-friendly cement, carbon-neutral concrete, geopolymer concrete, high-performance sustainable cement, upcycled construction materials, reclaimed metal, crushed glass aggregates, sustainable raw materials, wall systems, eco electrical solutions, eco plumbing solutions, sustainable boards and panels, eco boards, eco panels, green insulation solutions, green wall finishes, sustainable steel, eco adhesive solutions, reinforcement and additives, green bath fittings, eco sanitary solutions, eco paints, cement alternatives, brick alternatives, sand alternatives",
  icons: {
    icon: "/favicon.ico",
  },
  verification: {
    google: "TZB2HDrat5f3I40A452lngPPjOvK8aaeLE-TtkdOhks",
  },
  openGraph: {
    title: "Sustainable Building Materials Marketplace | Hubeco",
    description:
    "Source sustainable building materials through Hubeco. Explore products, compare specifications and request pricing from suppliers for your projects",
    siteName: "Hubeco",
    images: [
      {
        url: "/images/Admin-2.webp",
        alt: "Hubeco Logo",
      },
    ],
  },
  alternates: {
    canonical: "https://hubeco.market/",
  },
  robots: {
    index: isProductionIndexable,
    follow: isProductionIndexable,
  }
};

export default function MyApp() {
  return (
    <div className="bg-cream ">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />
      <HomePage />
    </div>
  );
}
