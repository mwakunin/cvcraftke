// app/(auth)/delete-account/page.tsx
import { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { AuthFrame } from "@/components/auth/AuthFrame";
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
    <AuthFrame title="Delete your account">
      {typeof token !== "string" ? (
        <>
          <p>This link is incomplete. Ask for a new one in Settings.</p>
          <Button size="lg" asChild>
            <Link href="/settings">Go to Settings</Link>
          </Button>
        </>
      ) : !session ? (
        <>
          <p>
            Sign in to the account you want to delete, then open the link in the
            email again. It has to be the same browser.
          </p>
          <Button size="lg" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
        </>
      ) : (
        <>
          <p>
            This deletes {session.user.email} with its CVs, cover letters, and
            website, and any paid time or CV unlocks left on it. It can&apos;t be
            undone.
          </p>
          <ConfirmAccountDeletion token={token} />
        </>
      )}
    </AuthFrame>
  );
}
