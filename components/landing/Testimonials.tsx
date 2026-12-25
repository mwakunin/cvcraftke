// components/landing/Testimonials.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Icons } from "@/components/ui/icons";
import { motion } from "framer-motion";

const testimonials = [
  {
    name: "Sarah Wanjiku",
    role: "Software Engineer",
    company: "Safaricom",
    image: "/testimonials/sarah.jpg",
    content:
      "CVCraft helped me land my dream job at Safaricom! The AI suggestions transformed my basic bullet points into impressive achievements. Got 3 interviews in the first week!",
    rating: 5,
  },
  {
    name: "John Kamau",
    role: "Marketing Manager",
    company: "Equity Bank",
    image: "/testimonials/john.jpg",
    content:
      "I was struggling to write my CV for months. CVCraft made it so easy! The templates are professional and the ATS scanner gave me confidence my CV would actually be seen.",
    rating: 5,
  },
  {
    name: "Mary Akinyi",
    role: "Fresh Graduate",
    company: "Deloitte Kenya",
    image: "/testimonials/mary.jpg",
    content:
      "As a fresh graduate with little experience, I didn't know how to make my CV stand out. The AI helped me highlight my projects and skills perfectly. Landed my first job!",
    rating: 5,
  },
  {
    name: "David Omondi",
    role: "Data Analyst",
    company: "KCB Bank",
    image: "/testimonials/david.jpg",
    content:
      "The portfolio website feature is a game-changer! Instead of sending PDFs, I now share one link. Recruiters love it. Worth every shilling!",
    rating: 5,
  },
  {
    name: "Grace Njeri",
    role: "HR Manager",
    company: "East African Breweries",
    image: "/testimonials/grace.jpg",
    content:
      "I recommend CVCraft to all candidates I interview. The CVs are well-structured and easy to read. Shows they're serious about their applications.",
    rating: 5,
  },
  {
    name: "Peter Otieno",
    role: "Civil Engineer",
    company: "Kenya Highways Authority",
    image: "/testimonials/peter.jpg",
    content:
      "Changed jobs after 10 years. CVCraft helped me update my outdated CV to modern standards. The cover letter generator saved me hours of work!",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section className="py-20 sm:py-32">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <Badge variant="secondary" className="w-fit mx-auto">
            Success Stories
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            Join <span className="text-primary">10,000+ Happy</span> Job Seekers
          </h2>
          <p className="text-xl text-muted-foreground max-w-[800px] mx-auto">
            See what our users have to say about their experience
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="h-full">
                <CardContent className="p-6 space-y-4">
                  {/* Rating */}
                  <div className="flex gap-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Icons.star
                        key={i}
                        className="h-4 w-4 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>

                  {/* Content */}
                  <p className="text-muted-foreground">&quot;{testimonial.content}&quot;</p>

                  {/* Author */}
                  <div className="flex items-center gap-3 pt-4">
                    <Avatar>
                      <AvatarImage src={testimonial.image} />
                      <AvatarFallback>
                        {testimonial.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {testimonial.role} at {testimonial.company}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
