// lib/auth/client.ts
"use client";

import { createAuthClient } from "better-auth/react";
import { toast } from "sonner";
import { HOME } from "@/lib/auth/return-to";
import { forgetStartDetails } from "@/lib/start-details";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL!,
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  $Infer,
} = authClient;

// Custom hooks with better UX
export function useAuth() {
  const { data: session, isPending, error } = useSession();
  
  return {
    user: session?.user ?? null,
    session: session ?? null,
    isLoading: isPending,
    isAuthenticated: !!session?.user,
    error,
  };
}

/**
 * For someone with the right password who never confirmed their address. The
 * first link may have gone astray or run out, and nothing else sends another.
 */
async function sendNewVerificationLink(email: string) {
  const { error } = await authClient.sendVerificationEmail({
    email,
    callbackURL: HOME,
  });
  if (error) {
    toast.error(
      "Your email address isn't confirmed yet, and we couldn't send a new link. Try again in a few minutes."
    );
  } else {
    toast.success(
      "Your email address isn't confirmed yet. We've emailed you a new link: open it, then sign in.",
      { duration: 15_000 }
    );
  }
}

// Sign in with email/password
export async function signInWithEmail(
  email: string,
  password: string,
  next = HOME
) {
  try {
    const { data, error } = await signIn.email({
      email,
      password,
      callbackURL: next,
    });

    if (error?.code === "EMAIL_NOT_VERIFIED") {
      await sendNewVerificationLink(email);
      return { success: false, error };
    }
    if (error) {
      toast.error(error.message || "Failed to sign in");
      return { success: false, error };
    }

    return { success: true, data };
  } catch (thrown) {
    toast.error("An unexpected error occurred");
    return { success: false, error: thrown };
  }
}

// Sign up with email/password
export async function signUpWithEmail(name: string, email: string, password: string) {
  try {
    const { data, error } = await signUp.email({
      name,
      email,
      password,
      callbackURL: HOME,
    });

    if (error) {
      toast.error(error.message || "Failed to create account");
      return { success: false, error };
    }

    return { success: true, data };
  } catch (thrown) {
    toast.error("An unexpected error occurred");
    return { success: false, error: thrown };
  }
}

/** Sends the browser to Google. Returns false if it is still here. */
export async function signInWithGoogle(next = HOME): Promise<boolean> {
  try {
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: next,
    });
    if (!error) return true;
  } catch {
    // Said below.
  }
  toast.error("Couldn't reach Google. Try again, or use your email.");
  return false;
}

// Sign out
export async function handleSignOut() {
  try {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          forgetStartDetails();
          window.location.href = "/";
        },
      },
    });
  } catch {
    toast.error("Failed to sign out");
  }
}
