// components/landing/Hero.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icons } from "@/components/ui/icons";
import { motion } from "framer-motion";
import { formatKes, PRODUCTS } from "@/lib/plans";
import { templatePreviewPath } from "@/lib/templates";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 to-white dark:from-blue-950/20 dark:to-background py-20 sm:py-32">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-3xl" />
      </div>

      <div className="container">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left column - Text content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            <Badge variant="secondary" className="w-fit">
              <Icons.sparkles className="mr-2 h-3 w-3" />
              AI-Powered CV Builder
            </Badge>

            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
                Land Your Dream Job with a{" "}
                <span className="text-primary">Perfect CV</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-[600px]">
                Create professional, ATS-friendly CVs in minutes. AI-powered
                content enhancement, beautiful templates, and instant portfolio
                websites.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto">
                  Start Building Free
                  <Icons.arrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="#templates">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  View Templates
                </Button>
              </Link>
            </div>

            <p className="text-muted-foreground">
              Free to start, no card needed. A single CV without a watermark is
              KES {formatKes(PRODUCTS.single_cv.amountKes)} once, by M-Pesa.
            </p>
          </motion.div>

          {/* Right column - CV preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="relative"
          >
            <Image
              src={templatePreviewPath("executive-bold")}
              alt="A sample CV made with CVCraft, in the Executive Bold template"
              width={800}
              height={1132}
              priority
              sizes="(min-width: 1024px) 480px, 100vw"
              className="mx-auto h-auto w-full max-w-[480px] rounded-lg border bg-white shadow-2xl"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
