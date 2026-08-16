// app/portfolio/[subdomain]/page.tsx
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { portfolios, cvs } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { PortfolioSite } from "@/components/portfolio/PortfolioSite";

interface PortfolioPageProps {
  params: Promise<{
    subdomain: string;
  }>;
}

export async function generateMetadata({
  params,
}: PortfolioPageProps): Promise<Metadata> {
  const { subdomain } = await params;

  const [portfolio] = await db
    .select()
    .from(portfolios)
    .where(eq(portfolios.subdomain, subdomain));

  if (!portfolio) {
    return {
      title: "Portfolio Not Found",
    };
  }

  const [cv] = await db.select().from(cvs).where(eq(cvs.id, portfolio.cvId));

  return {
    title: portfolio.seoTitle || `${cv?.personalInfo?.fullName} - Portfolio`,
    description:
      portfolio.seoDescription ||
      `Professional portfolio of ${cv?.personalInfo?.fullName}`,
    openGraph: {
      title: portfolio.seoTitle || `${cv?.personalInfo?.fullName}`,
      description: portfolio.seoDescription || cv?.summary || undefined,
      images: portfolio.ogImage ? [portfolio.ogImage] : [],
    },
  };
}

export default async function PortfolioPage({ params }: PortfolioPageProps) {
  const { subdomain } = await params;

  // Get portfolio
  const [portfolio] = await db
    .select()
    .from(portfolios)
    .where(eq(portfolios.subdomain, subdomain));

  if (!portfolio || !portfolio.isPublished) {
    notFound();
  }

  // Get CV data
  const [cv] = await db.select().from(cvs).where(eq(cvs.id, portfolio.cvId));

  if (!cv) {
    notFound();
  }

  // Track view (async, don't block rendering)
  trackView(portfolio.id);

  return <PortfolioSite portfolio={portfolio} cv={cv} />;
}

async function trackView(portfolioId: string) {
  try {
    await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/portfolio/${portfolioId}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "view" }),
    });
  } catch (error) {
    console.error("Error tracking view:", error);
  }
}
