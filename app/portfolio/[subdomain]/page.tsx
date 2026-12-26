// app/portfolio/[subdomain]/page.tsx
import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { PortfolioSite } from "@/components/portfolio/PortfolioSite";
import { ViewTracker } from "@/components/portfolio/ViewTracker";
import { db } from "@/lib/db";
import { cvs, portfolios } from "@/lib/db/schema";
import { buildPublicProfile } from "@/lib/portfolio";
import { portfolioUrl } from "@/lib/portfolio-url";

// Unpublishing has to take the page down at once.
export const dynamic = "force-dynamic";

interface PortfolioPageProps {
  params: Promise<{ subdomain: string }>;
}

/** Published portfolios only, so an unpublished one can't leak through metadata. */
const getPortfolio = cache(async (subdomain: string) => {
  const [row] = await db
    .select({ portfolio: portfolios, cv: cvs })
    .from(portfolios)
    .innerJoin(cvs, eq(cvs.id, portfolios.cvId))
    .where(
      and(
        eq(portfolios.subdomain, subdomain.toLowerCase()),
        eq(portfolios.isPublished, true)
      )
    );

  return row
    ? {
        portfolio: row.portfolio,
        profile: buildPublicProfile(row.cv, row.portfolio),
      }
    : null;
});

export async function generateMetadata({
  params,
}: PortfolioPageProps): Promise<Metadata> {
  const found = await getPortfolio((await params).subdomain);
  if (!found) {
    return { title: "Page not found", robots: { index: false } };
  }

  const { portfolio, profile } = found;
  const title =
    portfolio.seoTitle ||
    [profile.name, profile.headline].filter(Boolean).join(", ");
  const description =
    portfolio.seoDescription ||
    profile.about.slice(0, 200) ||
    `The work and experience of ${profile.name}`;
  const url = portfolioUrl(portfolio.subdomain);

  // Every field is set because anything left out is inherited from the root
  // layout, which describes CVCraft rather than this person.
  return {
    title: { absolute: title },
    description,
    keywords: null,
    authors: [{ name: profile.name }],
    creator: null,
    alternates: { canonical: url },
    openGraph: {
      type: "profile",
      title,
      description,
      url,
      images: portfolio.ogImage ? [portfolio.ogImage] : [],
    },
    twitter: {
      card: portfolio.ogImage ? "summary_large_image" : "summary",
      title,
      description,
    },
  };
}

export default async function PortfolioPage({ params }: PortfolioPageProps) {
  const found = await getPortfolio((await params).subdomain);
  if (!found) notFound();

  const { portfolio, profile } = found;

  return (
    <div className="min-h-screen bg-white">
      <PortfolioSite
        portfolioId={portfolio.id}
        profile={profile}
        settings={portfolio}
      />
      <ViewTracker portfolioId={portfolio.id} />
    </div>
  );
}
