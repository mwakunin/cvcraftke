// app/(dashboard)/dashboard/portfolios/page.tsx
import { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { count, desc, eq } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { cvs, portfolios } from "@/lib/db/schema";
import { portfolioAddress, portfolioUrl } from "@/lib/portfolio-url";
import { isPaidUser } from "@/lib/subscription";

export const metadata: Metadata = {
  title: "Portfolio sites",
};

export default async function PortfoliosPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const userId = session.user.id;

  const [rows, [{ cvCount }], isPaid] = await Promise.all([
    db
      .select({
        id: portfolios.id,
        subdomain: portfolios.subdomain,
        isPublished: portfolios.isPublished,
        views: portfolios.views,
        cvTitle: cvs.title,
      })
      .from(portfolios)
      .innerJoin(cvs, eq(cvs.id, portfolios.cvId))
      .where(eq(portfolios.userId, userId))
      .orderBy(desc(portfolios.updatedAt)),
    db.select({ cvCount: count() }).from(cvs).where(eq(cvs.userId, userId)),
    isPaidUser(userId),
  ]);

  // What to do next depends on what is missing: Premium, then a CV.
  const next = !isPaid
    ? {
        href: "/dashboard/subscription?upgrade=portfolio",
        label: "See Premium",
        text: "Portfolio sites are part of Premium. Pick a CV and it becomes a website you can send to employers.",
      }
    : cvCount === 0
      ? {
          href: "/dashboard/cvs/new",
          label: "Create a CV",
          text: "A portfolio is made from one of your CVs, so start with a CV.",
        }
      : {
          href: "/dashboard/portfolios/new",
          label: "Create a portfolio",
          text: "Turn one of your CVs into a website you can send to employers.",
        };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Portfolio sites</h1>
          <p className="mt-2 text-muted-foreground">
            Your CV as a website, with its own address
          </p>
        </div>
        {rows.length > 0 && (
          <Button asChild>
            <Link href={next.href}>{next.label}</Link>
          </Button>
        )}
      </div>

      {rows.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-center">
            <Icons.globe className="mb-4 h-10 w-10 text-muted-foreground" />
            <h2 className="text-lg font-semibold">No portfolio yet</h2>
            <p className="mt-2 mb-6 max-w-md text-muted-foreground">
              {next.text}
            </p>
            <Button asChild>
              <Link href={next.href}>{next.label}</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-4">
          {rows.map((row) => (
            <li key={row.id}>
              <Card>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        href={`/dashboard/portfolios/${row.id}`}
                        className="font-semibold [overflow-wrap:anywhere] hover:underline"
                      >
                        {portfolioAddress(row.subdomain)}
                      </Link>
                      <Badge variant={row.isPublished ? "default" : "secondary"}>
                        {row.isPublished ? "Published" : "Not published"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      From “{row.cvTitle}”, {row.views.toLocaleString("en-KE")}{" "}
                      {row.views === 1 ? "view" : "views"}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    {row.isPublished && (
                      <Button asChild variant="outline">
                        <a
                          href={portfolioUrl(row.subdomain)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View site
                        </a>
                      </Button>
                    )}
                    <Button asChild variant="outline">
                      <Link href={`/dashboard/portfolios/${row.id}`}>Edit</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
