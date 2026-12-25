// components/landing/Features.tsx
"use client";

import { Icons } from "@/components/ui/icons";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { TEMPLATES } from "@/lib/templates";

const features = [
  {
    icon: Icons.sparkles,
    title: "AI Content Enhancement",
    description:
      "Transform basic descriptions into powerful achievements with our AI. Get 3 professional variations for every bullet point.",
  },
  {
    icon: Icons.layout,
    title: `${TEMPLATES.length} Templates`,
    description:
      "From traditional to modern, each in any colour. Every one is saved as real text that applicant tracking systems can read.",
  },
  {
    icon: Icons.globe,
    title: "Instant Portfolio Website",
    description:
      "Generate a beautiful portfolio website from your CV in one click. Share a single link instead of sending PDFs.",
  },
  {
    icon: Icons.fileText,
    title: "Smart Cover Letters",
    description:
      "Paste the advert and get a letter that answers it, written from your own CV. Edit it, then download it as a PDF.",
  },
  {
    icon: Icons.target,
    title: "ATS Optimization Scanner",
    description:
      "Get a score and specific tips on making your CV easier for applicant tracking systems to read.",
  },
  {
    icon: Icons.download,
    title: "Ready to Send",
    description:
      "Download a PDF that looks the same on every phone and computer. No watermark once you've paid.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-20 sm:py-32">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <Badge variant="secondary" className="w-fit mx-auto">
            Features
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            Everything You Need to{" "}
            <span className="text-primary">Stand Out</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-[800px] mx-auto">
            Powerful tools designed specifically for the Kenyan job market
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="h-full border-2 hover:border-primary transition-colors">
                <CardContent className="p-6 space-y-4">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
