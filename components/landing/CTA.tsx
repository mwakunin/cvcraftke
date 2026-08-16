// components/landing/CTA.tsx
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";

export function CTA() {
  return (
    <section className="py-20 sm:py-32 bg-primary text-primary-foreground">
      <div className="container">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            Ready to Land Your Dream Job?
          </h2>
          <p className="text-xl opacity-90">
            Join 10,000+ Kenyan job seekers who&apos;ve transformed their careers with CVCraft.
            Start building your perfect CV today - it&apos;s free!
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button
                size="lg"
                variant="secondary"
                className="w-full sm:w-auto"
              >
                Get Started Free
                <Icons.arrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="#pricing">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
              >
                View Pricing
              </Button>
            </Link>
          </div>

          <div className="flex items-center justify-center gap-8 pt-8 text-sm opacity-90">
            <div className="flex items-center gap-2">
              <Icons.check className="h-5 w-5" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <Icons.check className="h-5 w-5" />
              <span>7-day money-back guarantee</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
