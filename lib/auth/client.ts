// lib/auth/client.ts
"use client";

import { createAuthClient } from "better-auth/react";
import { toast } from "sonner";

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

// Sign in with email/password
export async function signInWithEmail(email: string, password: string) {
  try {
    const { data, error } = await signIn.email({
      email,
      password,
      callbackURL: "/dashboard",
    });

    if (error) {
      toast.error(error.message || "Failed to sign in");
      return { success: false, error };
    }

    toast.success("Welcome back!");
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
      callbackURL: "/dashboard",
    });

    if (error) {
      toast.error(error.message || "Failed to create account");
      return { success: false, error };
    }

    toast.success("Account created! Please check your email to verify.");
    return { success: true, data };
  } catch (thrown) {
    toast.error("An unexpected error occurred");
    return { success: false, error: thrown };
  }
}

// Sign in with Google
export async function signInWithGoogle() {
  try {
    await signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
  } catch {
    toast.error("Failed to sign in with Google");
  }
}

// Sign out
export async function handleSignOut() {
  try {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          toast.success("Signed out successfully");
          window.location.href = "/";
        },
      },
    });
  } catch {
    toast.error("Failed to sign out");
  }
}
