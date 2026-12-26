// components/auth/RegisterForm.tsx
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { Field, PASSWORD_HINT } from "@/components/auth/Field";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { StartFields } from "@/components/start/StartFields";
import { Button } from "@/components/ui/button";
import { signUpWithEmail } from "@/lib/auth/client";
import {
  keepStartDetails,
  readStartDraft,
  saveStartDraft,
} from "@/lib/start-details";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";

/** The CV they started, and the account that keeps it. One form, two halves. */
export function RegisterForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  useEffect(() => {
    // Whatever was typed here before this script arrived is newer than the draft.
    const draft = readStartDraft();
    if (!getValues("name")) setValue("name", draft.name);
    if (!getValues("job")) setValue("job", draft.job);
  }, [getValues, setValue]);

  // Also for Google, which leaves this page before the form is sent.
  const remember = () =>
    saveStartDraft({ name: getValues("name"), job: getValues("job") });

  const onSubmit = async ({ name, job, email, password }: RegisterInput) => {
    const result = await signUpWithEmail(name, email, password);
    if (result.success) {
      keepStartDetails(email, { name, job });
      router.push("/verify-email");
    }
  };

  const signIn = (
    <Link href="/login" className="quiet-link">
      Sign in
    </Link>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <AuthFrame
        title="Keep your CV"
        intro="Make an account, and it’s here whenever you come back."
        corner={signIn}
        fields={
          <StartFields
            name={register("name", { onChange: remember })}
            job={register("job", { onChange: remember })}
            nameError={errors.name?.message}
          />
        }
      >
        <GoogleButton disabled={isSubmitting} />
        <p className="-mb-1.5 text-muted-foreground">Or use your email</p>
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          hint={PASSWORD_HINT}
          error={errors.password?.message}
          {...register("password")}
        />
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </Button>
        <p className="text-sm text-muted-foreground">
          By creating an account you agree to the{" "}
          <Link href="/terms" className="text-primary underline">
            Terms
          </Link>{" "}
          and the{" "}
          <Link href="/privacy" className="text-primary underline">
            Privacy Policy
          </Link>
          .
        </p>
        <p className="max-laptop:hidden">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary underline">
            Sign in
          </Link>
        </p>
      </AuthFrame>
    </form>
  );
}
