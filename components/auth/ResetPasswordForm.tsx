// components/auth/ResetPasswordForm.tsx
"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field, PASSWORD_HINT } from "@/components/auth/Field";
import { Button } from "@/components/ui/button";
import { messageOf, request } from "@/lib/request";
import {
  resetPasswordFormSchema,
  type ResetPasswordFormInput,
} from "@/lib/validations/auth";

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormInput>({
    resolver: zodResolver(resetPasswordFormSchema),
  });

  const onSubmit = async ({ password }: ResetPasswordFormInput) => {
    try {
      await request("/api/auth/reset-password", { body: { token, password } });
      toast.success("Password changed. Sign in with the new one.");
      router.push("/login");
    } catch (error) {
      toast.error(messageOf(error));
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5"
    >
      <Field
        id="password"
        label="New password"
        type="password"
        autoComplete="new-password"
        hint={PASSWORD_HINT}
        error={errors.password?.message}
        {...register("password")}
      />
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}
