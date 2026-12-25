// components/landing/Pricing.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import Link from "next/link";
import { FREE_TIER_LIMITS, PRODUCTS, formatKes } from "@/lib/plans";
import { TEMPLATES } from "@/lib/templates";

// Prices come from lib/plans.ts — the same catalog the payment API charges
// against — so the marketing copy can't drift from what a user is billed.
const plans = [
  {
    name: "Free",
    price: "0",
    period: "forever",
    description: "Perfect for getting started",
    features: [
      "1 CV template, in any colour",
      `Basic AI suggestions (${FREE_TIER_LIMITS.aiSuggestionsPerDay}/day)`,
      "PDF download with watermark",
      `${FREE_TIER_LIMITS.coverLettersPerWeek} cover letter per week`,
      "Email support",
    ],
    notIncluded: [
      "Premium templates",
      "Unlimited AI enhancements",
      "Portfolio website",
      "ATS scanner",
    ],
    cta: "Get Started",
    href: "/register",
    popular: false,
  },
  {
    name: PRODUCTS.premium.name,
    price: formatKes(PRODUCTS.premium.amountKes),
    period: PRODUCTS.premium.period,
    description: PRODUCTS.premium.description,
    features: [
      `All ${TEMPLATES.length} templates`,
      "Unlimited AI enhancements",
      "No watermarks",
      "Unlimited cover letters",
      "Portfolio website generator",
      "ATS optimization scanner",
      "Priority support",
    ],
    notIncluded: [],
    // There is no free trial — the free tier is the trial.
    cta: "Upgrade Now",
    href: "/register?plan=premium",
    popular: true,
  },
  {
    name: PRODUCTS.annual.name,
    price: formatKes(PRODUCTS.annual.amountKes),
    period: PRODUCTS.annual.period,
    description: PRODUCTS.annual.description,
    badge: `Save KES ${formatKes(PRODUCTS.premium.amountKes * 12 - PRODUCTS.annual.amountKes)}`,
    features: [
      "Everything in Premium",
      `Works out at KES ${formatKes(Math.round(PRODUCTS.annual.amountKes / 12))} a month`,
      "One payment for the whole year",
      "Doesn't renew by itself",
    ],
    notIncluded: [],
    cta: "Get Started",
    href: "/register?plan=annual",
    popular: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-20 sm:py-32 bg-muted/50">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <Badge variant="secondary" className="w-fit mx-auto">
            Pricing
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            Simple, Transparent{" "}
            <span className="text-primary">Pricing</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-[800px] mx-auto">
            Choose the plan that fits your job search needs
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <Card
                className={cn(
                  "relative h-full flex flex-col",
                  plan.popular && "border-primary shadow-lg scale-105"
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-0 right-0 mx-auto w-fit">
                    <Badge className="bg-primary">Most Popular</Badge>
                  </div>
                )}

                {plan.badge && (
                  <div className="absolute -top-4 left-0 right-0 mx-auto w-fit">
                    <Badge variant="secondary">{plan.badge}</Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-8 pt-12">
                  <h3 className="text-2xl font-bold">{plan.name}</h3>
                  <p className="text-muted-foreground mt-2">
                    {plan.description}
                  </p>
                  <div className="mt-6">
                    <span className="text-4xl font-bold">KES {plan.price}</span>
                    <span className="text-muted-foreground">/{plan.period}</span>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 space-y-4">
                  <div className="space-y-3">
                    {plan.features.map((feature) => (
                      <div key={feature} className="flex items-start gap-2">
                        <Icons.check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                    {plan.notIncluded.map((feature) => (
                      <div key={feature} className="flex items-start gap-2">
                        <Icons.x className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                        <span className="text-sm text-muted-foreground">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>

                <CardFooter>
                  <Link href={plan.href} className="w-full">
                    <Button
                      className="w-full"
                      variant={plan.popular ? "default" : "outline"}
                      size="lg"
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* One-off option — kept out of the grid so the three plans stay
            comparable, but given real prominence. */}
        <div className="max-w-6xl mx-auto mt-8">
          <Card className="border-dashed">
            <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6">
              <div className="text-center sm:text-left">
                <h3 className="font-semibold">
                  Just need one CV?{" "}
                  <span className="text-primary">
                    KES {formatKes(PRODUCTS.single_cv.amountKes)} once
                  </span>
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {PRODUCTS.single_cv.description}. No subscription.
                </p>
              </div>
              <Link href="/register?plan=single_cv">
                <Button variant="outline" size="lg">
                  Unlock one CV
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-8">
          Subscriptions include a 7-day money-back guarantee. See our{" "}
          <Link href="/refund" className="underline hover:text-primary">
            refund policy
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
