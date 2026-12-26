// components/landing/Templates.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Icons } from "@/components/ui/icons";
import { TEMPLATES, templatePreviewPath } from "@/lib/templates";

export function Templates() {
  return (
    <section id="templates" className="py-20 sm:py-32">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <Badge variant="secondary" className="w-fit mx-auto">
            Templates
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            {TEMPLATES.length} templates,{" "}
            <span className="text-primary">in any colour</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-[800px] mx-auto">
            These are real downloads, not mock-ups. Every one is saved as text
            that applicant tracking systems can read.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {TEMPLATES.map((template, index) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: (index % 3) * 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="group hover:shadow-xl transition-all duration-300">
                <CardContent className="p-4 space-y-4">
                  <Dialog>
                    <DialogTrigger asChild>
                      <button
                        type="button"
                        aria-label={`Enlarge the ${template.name} template`}
                        className="relative block aspect-[1/1.414] w-full overflow-hidden rounded-lg border bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Image
                          src={templatePreviewPath(template.id)}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                          className="object-cover"
                        />

                        {template.isPremium && (
                          <Badge className="absolute top-2 right-2">
                            <Icons.crown className="mr-1 h-3 w-3" />
                            Premium
                          </Badge>
                        )}
                      </button>
                    </DialogTrigger>
                    <DialogContent className="max-h-[95vh] max-w-3xl overflow-y-auto">
                      <DialogTitle>{template.name}</DialogTitle>
                      <Image
                        src={templatePreviewPath(template.id)}
                        alt={`Sample CV in the ${template.name} template`}
                        width={800}
                        height={1132}
                        className="h-auto w-full border"
                      />
                    </DialogContent>
                  </Dialog>

                  <div>
                    <h3 className="font-semibold">{template.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {template.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Button size="lg" asChild>
            <Link href="/register">
              Create your CV
              <Icons.arrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
