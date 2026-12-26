import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Make a CVCraft account to keep your CV.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
