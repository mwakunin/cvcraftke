// components/auth/ForgotPasswordForm.tsx
"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Field } from "@/components/auth/Field";
import { Button } from "@/components/ui/button";
import { messageOf, request } from "@/lib/request";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/validations/auth";

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordInput) => {
    try {
      await request("/api/auth/forgot-password", { body: data });
      setSentTo(data.email);
    } catch (error) {
      toast.error(messageOf(error));
    }
  };

  if (sentTo) {
    // Never says whether the address has an account: anybody could ask.
    return (
      <div role="status" className="flex flex-col gap-2">
        <h2 className="heading-block">Check your email</h2>
        <p>
          If {sentTo} has an account, a link to choose a new password is on its
          way. It can take a few minutes, and may be in your spam folder.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5"
    >
      <Field
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Email me a link"}
      </Button>
    </form>
  );
}
