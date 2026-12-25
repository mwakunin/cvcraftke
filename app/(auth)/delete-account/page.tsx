// app/(auth)/delete-account/page.tsx
import { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ConfirmAccountDeletion } from "@/components/account/ConfirmAccountDeletion";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth/auth";

export const metadata: Metadata = {
  title: "Delete your account",
  robots: { index: false },
  // The address holds a token.
  referrer: "no-referrer",
};

/** Where the emailed link lands. See `deleteUser` in lib/auth/auth.ts. */
export default async function DeleteAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  const session = await auth.api.getSession({ headers: await headers() });

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">
        Delete your account
      </h1>
      {typeof token !== "string" ? (
        <>
          <p>This link is incomplete. Ask for a new one in Settings.</p>
          <Button asChild>
            <Link href="/settings">Go to Settings</Link>
          </Button>
        </>
      ) : !session ? (
        <>
          <p>
            Sign in to the account you want to delete, then open the link in the
            email again. It has to be the same browser.
          </p>
          <Button asChild>
            <Link href="/login">Sign in</Link>
          </Button>
        </>
      ) : (
        <>
          <p>
            This deletes {session.user.email} with its CVs, cover letters, and
            portfolio sites, and any Premium time or CV unlocks left on it. It
            can&apos;t be undone.
          </p>
          <ConfirmAccountDeletion token={token} />
        </>
      )}
    </main>
  );
}
