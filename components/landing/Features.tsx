// components/landing/Features.tsx
"use client";

import { Icons } from "@/components/ui/icons";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

const features = [
  {
    icon: Icons.sparkles,
    title: "AI Content Enhancement",
    description:
      "Transform basic descriptions into powerful achievements with our AI. Get 3 professional variations for every bullet point.",
  },
  {
    icon: Icons.layout,
    title: "15+ ATS-Friendly Templates",
    description:
      "Choose from professionally designed templates that pass applicant tracking systems. All fully customizable.",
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
      "AI generates personalized cover letters tailored to each job description in seconds.",
  },
  {
    icon: Icons.target,
    title: "ATS Optimization Scanner",
    description:
      "Get a score and actionable tips to ensure your CV passes applicant tracking systems.",
  },
  {
    icon: Icons.download,
    title: "Multiple Export Formats",
    description:
      "Download as PDF, DOCX, or plain text. No watermarks on premium plans.",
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
