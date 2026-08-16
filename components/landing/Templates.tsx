// components/landing/Templates.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { motion } from "framer-motion";
import Link from "next/link";

const templates = [
  {
    id: "classic-professional",
    name: "Classic Professional",
    category: "Professional",
    isPremium: false,
    preview: "/templates/classic-professional.png",
  },
  {
    id: "executive-bold",
    name: "Executive Bold",
    category: "Professional",
    isPremium: true,
    preview: "/templates/executive-bold.png",
  },
  {
    id: "creative-modern",
    name: "Creative Modern",
    category: "Creative",
    isPremium: true,
    preview: "/templates/creative-modern.png",
  },
  {
    id: "tech-developer",
    name: "Tech Developer",
    category: "Tech",
    isPremium: true,
    preview: "/templates/tech-developer.png",
  },
];

export function Templates() {
  return (
    <section id="templates" className="py-20 sm:py-32">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <Badge variant="secondary" className="w-fit mx-auto">
            Templates
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            Beautiful Templates for{" "}
            <span className="text-primary">Every Industry</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-[800px] mx-auto">
            All templates are ATS-friendly and fully customizable
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {templates.map((template, index) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="group hover:shadow-xl transition-all duration-300">
                <CardContent className="p-4 space-y-4">
                  <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-muted">
                    {/* Placeholder for template preview */}
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900" />
                    
                    {template.isPremium && (
                      <Badge className="absolute top-2 right-2">
                        <Icons.crown className="mr-1 h-3 w-3" />
                        Premium
                      </Badge>
                    )}

                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <Button size="sm">
                        Preview
                        <Icons.eye className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold">{template.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {template.category}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link href="/register">
            <Button size="lg">
              View All Templates
              <Icons.arrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
