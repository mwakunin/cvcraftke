import { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/account/SignOutButton";
import { auth } from "@/lib/auth/auth";
import { formatDay } from "@/lib/kenyan-time";
import { getPlan, isPaidTier } from "@/lib/subscription";
import { SUPPORT_EMAIL } from "@/lib/support";
import { capitalise } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Account",
};

const ROW =
  "group flex min-h-16 flex-col justify-center py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6";
const ROW_NAME = "font-bold underline-offset-4 group-hover:underline";
const ROW_TEXT = "text-[16px] text-muted-foreground wrap-anywhere";

export default async function AccountPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const plan = await getPlan(session.user.id);
  const planText = !isPaidTier(plan.tier)
    ? "Free plan"
    : `${capitalise(plan.tier)}${plan.endDate ? ` until ${formatDay(plan.endDate)}` : ""}`;

  const rows = [
    { name: "Plan and payments", text: planText, href: "/dashboard/subscription" },
    { name: "Profile", text: "Your name, picture, and phone number", href: "/profile" },
    {
      name: "Sign-in and security",
      text: "Your password, Google, and deleting your account",
      href: "/settings",
    },
    {
      name: "Visits and AI use",
      text: "Who has opened your website, and the help you’ve had",
      href: "/dashboard/analytics",
    },
  ];

  return (
    <div className="flex max-w-3xl flex-col gap-7">
      <div className="flex flex-col gap-2.5">
        <h1 className="heading-page">Account</h1>
        <p className="wrap-anywhere">
          <strong>{session.user.name}</strong>
          <span className="block text-muted-foreground">
            {session.user.email}
          </span>
        </p>
      </div>

      <ul className="divide-y border-y">
        {rows.map((row) => (
          <li key={row.href}>
            <Link href={row.href} className={ROW}>
              <span className={ROW_NAME}>{row.name}</span>
              <span className={ROW_TEXT}>{row.text}</span>
            </Link>
          </li>
        ))}
        <li>
          <a href={`mailto:${SUPPORT_EMAIL}`} className={ROW}>
            <span className={ROW_NAME}>Help</span>
            <span className={ROW_TEXT}>{SUPPORT_EMAIL}</span>
          </a>
        </li>
      </ul>

      <div>
        <SignOutButton />
      </div>
    </div>
  );
}
