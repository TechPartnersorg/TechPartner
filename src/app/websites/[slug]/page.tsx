import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { studioConfig } from "@/config/studio";
import { WEBSITES } from "@/data/websites";
import { getRelatedWebsites, getWebsiteBySlug } from "@/lib/catalog";
import { WebsiteDetails } from "@/components/website/WebsiteDetails";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return WEBSITES.map((website) => ({
    slug: website.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const website = getWebsiteBySlug(slug);

  if (!website) {
    return {
      title: "Website Not Found",
    };
  }

  return {
    title: `${website.name} — ${website.categoryLabel} Website`,
    description: website.shortDescription,
    alternates: {
      canonical: `/websites/${website.slug}`,
    },
    openGraph: {
      title: `${website.name} | ${studioConfig.name}`,
      description: website.shortDescription,
      url: `${studioConfig.siteUrl}/websites/${website.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${website.name} | ${studioConfig.name}`,
      description: website.shortDescription,
    },
  };
}

export default async function WebsiteDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const website = getWebsiteBySlug(slug);

  if (!website) {
    notFound();
  }

  const related = getRelatedWebsites(website, 3);

  return <WebsiteDetails website={website} relatedWebsites={related} />;
}
