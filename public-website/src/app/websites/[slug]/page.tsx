import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { studioConfig } from "@/config/studio";
import { WEBSITES } from "@/data/websites";
import { getRelatedWebsites, getWebsiteBySlug } from "@/lib/catalog";
import { loadWebsiteDetailsWithReviews } from "@/lib/server-data";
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
      title: `Website Edition — ${studioConfig.name}`,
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

async function LiveWebsiteDetailLoader({ slug }: { slug: string }) {
  const {
    website,
    allWebsites,
    features,
    maintenancePlans,
    rules,
    reviews,
    reviewSummary,
  } = await loadWebsiteDetailsWithReviews(slug);

  if (!website) {
    notFound();
  }

  const related = getRelatedWebsites(website, 3, allWebsites);

  return (
    <WebsiteDetails
      website={website}
      relatedWebsites={related}
      features={features}
      maintenancePlans={maintenancePlans}
      rules={rules}
      reviews={reviews}
      reviewSummary={reviewSummary}
    />
  );
}

export default async function WebsiteDetailPage({ params }: PageProps) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="studio-container py-14">
          <div className="h-[32rem] animate-pulse rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)]" />
        </div>
      }
    >
      <LiveWebsiteDetailLoader slug={slug} />
    </Suspense>
  );
}
