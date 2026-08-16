// components/landing/Hero.tsx
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icons } from "@/components/ui/icons";
import { motion } from "framer-motion";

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

            {/* Social proof */}
            <div className="flex items-center gap-8 pt-4">
              <div>
                <div className="flex items-center">
                  <Icons.star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <Icons.star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <Icons.star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <Icons.star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <Icons.star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Rated 5/5 by users
                </p>
              </div>

              <div className="h-12 w-px bg-border" />

              <div>
                <p className="text-2xl font-bold">10,000+</p>
                <p className="text-sm text-muted-foreground">
                  CVs created
                </p>
              </div>

              <div className="h-12 w-px bg-border" />

              <div>
                <p className="text-2xl font-bold">95%</p>
                <p className="text-sm text-muted-foreground">
                  Interview rate
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right column - CV preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border bg-white dark:bg-gray-900">
              {/* Mock CV Preview */}
              <div className="p-8 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-400 to-blue-600" />
                  <div className="flex-1 space-y-2">
                    <div className="h-6 w-48 bg-gray-200 dark:bg-gray-700 rounded" />
                    <div className="h-4 w-32 bg-gray-100 dark:bg-gray-800 rounded" />
                    <div className="h-3 w-40 bg-gray-100 dark:bg-gray-800 rounded" />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded" />
                  <div className="space-y-2">
                    <div className="h-3 w-full bg-gray-100 dark:bg-gray-800 rounded" />
                    <div className="h-3 w-full bg-gray-100 dark:bg-gray-800 rounded" />
                    <div className="h-3 w-3/4 bg-gray-100 dark:bg-gray-800 rounded" />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="h-4 w-40 bg-gray-200 dark:bg-gray-700 rounded" />
                  <div className="space-y-3">
                    {[1, 2].map((i) => (
                      <div key={i} className="space-y-2">
                        <div className="h-3 w-56 bg-gray-100 dark:bg-gray-800 rounded" />
                        <div className="h-3 w-48 bg-gray-100 dark:bg-gray-800 rounded" />
                        <div className="h-2 w-full bg-gray-50 dark:bg-gray-900 rounded" />
                        <div className="h-2 w-full bg-gray-50 dark:bg-gray-900 rounded" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* AI Enhancement badge */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.7 }}
                className="absolute -right-4 top-1/4 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <Icons.sparkles className="h-4 w-4" />
                  <span className="text-sm font-medium">AI Enhanced!</span>
                </div>
              </motion.div>

              {/* ATS Score badge */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.9 }}
                className="absolute -right-4 bottom-1/4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <Icons.check className="h-4 w-4" />
                  <span className="text-sm font-medium">ATS Score: 98%</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
