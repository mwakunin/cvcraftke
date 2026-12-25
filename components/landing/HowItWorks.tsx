// components/landing/HowItWorks.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { TEMPLATES } from "@/lib/templates";

const steps = [
  {
    number: "01",
    title: "Create Your Profile",
    description:
      "Sign up for free and fill in your information. No credit card required.",
  },
  {
    number: "02",
    title: "Choose a Template",
    description:
      `Pick from ${TEMPLATES.length} templates and choose your colour. You can change both later.`,
  },
  {
    number: "03",
    title: "AI Enhancement",
    description:
      "Let our AI suggest stronger wording. You choose what to keep, and can edit all of it.",
  },
  {
    number: "04",
    title: "Download & Apply",
    description:
      "Download your CV as a PDF, and write a cover letter for each job from the same details.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-20 sm:py-32 bg-muted/50">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <Badge variant="secondary" className="w-fit mx-auto">
            How It Works
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            Your Perfect CV in{" "}
            <span className="text-primary">4 Simple Steps</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-[800px] mx-auto">
            Start on your phone or your laptop, and finish whenever you like
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="relative"
            >
              {/* From this circle's edge, across the gap, to the next one */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-24 -right-8 h-0.5 bg-border" />
              )}

              <div className="relative space-y-4">
                <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center border-4 border-background relative z-10">
                  <span className="text-3xl font-bold text-primary">
                    {step.number}
                  </span>
                </div>
                <h3 className="text-xl font-semibold">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
