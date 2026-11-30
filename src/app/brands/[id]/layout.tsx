import type { Metadata } from "next";
import type { ReactNode } from "react";

// The vendor page is a client component, so its metadata lives here.
// Without this, every vendor page inherited the /brands canonical and looked like a duplicate of it.
export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/products/vendorProfile/${encodeURIComponent(params.id)}`,
      { next: { revalidate: 300 } }
    );
    const body = res.ok ? await res.json() : null;
    const vendor = body?.data ?? body;
    if (!vendor?.companyName || !vendor?.slug) return {};

    const url = `https://hubeco.market/brands/${vendor.slug}`;
    const title = `${vendor.companyName} | Hubeco`;
    const description = `Explore building materials from ${vendor.companyName} on Hubeco. View products, specifications and request quotations.`;
    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: { title, description, url, siteName: "Hubeco" },
    };
  } catch {
    return {};
  }
}

export default function VendorLayout({ children }: { children: ReactNode }) {
  return children;
}
