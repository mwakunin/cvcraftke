// components/portfolio/PortfolioSite.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Icons } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { motion } from "framer-motion";
import type { cvs as cvsTable, portfolios as portfoliosTable } from "@/lib/db/schema";

type CvRow = typeof cvsTable.$inferSelect;
type PortfolioRow = typeof portfoliosTable.$inferSelect;

interface PortfolioSiteProps {
  portfolio: PortfolioRow;
  cv: CvRow;
}

export function PortfolioSite({ portfolio, cv }: PortfolioSiteProps) {
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [isSending, setIsSending] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);

    try {
      const response = await fetch(`/api/portfolio/${portfolio.id}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });

      if (response.ok) {
        toast.success("Message sent successfully!");
        setContactForm({ name: "", email: "", message: "" });
      } else {
        toast.error("Failed to send message");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsSending(false);
    }
  };

  const { primaryColor, fontFamily, showContactForm, showSocialLinks, showResume } =
    portfolio;

  return (
    <div
      className="min-h-screen bg-background"
      style={{ fontFamily }}
    >
      {/* Navigation */}
      <nav className="sticky top-0 z-50 backdrop-blur-lg bg-background/80 border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold" style={{ color: primaryColor }}>
              {cv.personalInfo.fullName}
            </h1>

            <div className="flex items-center gap-4">
              <a href="#about" className="text-sm hover:text-primary transition-colors">
                About
              </a>
              <a href="#experience" className="text-sm hover:text-primary transition-colors">
                Experience
              </a>
              <a href="#skills" className="text-sm hover:text-primary transition-colors">
                Skills
              </a>
              {showContactForm && (
                <a href="#contact" className="text-sm hover:text-primary transition-colors">
                  Contact
                </a>
              )}
              {showResume && (
                <Button size="sm" style={{ backgroundColor: primaryColor }}>
                  <Icons.download className="mr-2 h-4 w-4" />
                  Resume
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                Hi, I&apos;m{" "}
                <span style={{ color: primaryColor }}>
                  {cv.personalInfo.fullName}
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground mb-8">
                {cv.experience?.[0]?.position || "Professional"}
              </p>
              {cv.summary && (
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
                  {cv.summary}
                </p>
              )}

              {showSocialLinks && (
                <div className="flex justify-center gap-4">
                  {cv.personalInfo.linkedIn && (
                    <a
                      href={cv.personalInfo.linkedIn}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-12 w-12 rounded-full border-2 flex items-center justify-center hover:scale-110 transition-transform"
                      style={{ borderColor: primaryColor, color: primaryColor }}
                    >
                      <Icons.linkedin className="h-5 w-5" />
                    </a>
                  )}
                  {cv.personalInfo.github && (
                    <a
                      href={cv.personalInfo.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-12 w-12 rounded-full border-2 flex items-center justify-center hover:scale-110 transition-transform"
                      style={{ borderColor: primaryColor, color: primaryColor }}
                    >
                      <Icons.github className="h-5 w-5" />
                    </a>
                  )}
                  {cv.personalInfo.email && (
                    <a
                      href={`mailto:${cv.personalInfo.email}`}
                      className="h-12 w-12 rounded-full border-2 flex items-center justify-center hover:scale-110 transition-transform"
                      style={{ borderColor: primaryColor, color: primaryColor }}
                    >
                      <Icons.mail className="h-5 w-5" />
                    </a>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Experience Section */}
      {cv.experience && cv.experience.length > 0 && (
        <section id="experience" className="py-20 bg-muted/50">
          <div className="container mx-auto px-6">
            <div className="max-w-4xl mx-auto">
              <h2
                className="text-3xl font-bold mb-12 text-center"
                style={{ color: primaryColor }}
              >
                Work Experience
              </h2>

              <div className="space-y-8">
                {(cv.experience ?? []).map((exp, index) => (
                  <motion.div
                    key={exp.id}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                  >
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-bold">{exp.position}</h3>
                            <p className="text-muted-foreground">
                              {exp.company} • {exp.location}
                            </p>
                          </div>
                          <Badge variant="outline">
                            {exp.startDate} - {exp.current ? "Present" : exp.endDate}
                          </Badge>
                        </div>

                        {exp.achievements && exp.achievements.length > 0 && (
                          <ul className="space-y-2">
                            {exp.achievements.map((achievement: string, i: number) => (
                              <li key={i} className="flex items-start gap-2">
                                <span
                                  className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                                  style={{ backgroundColor: primaryColor }}
                                />
                                <span>{achievement}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Skills Section */}
      {cv.skills && (cv.skills.technical?.length || cv.skills.soft?.length) && (
        <section id="skills" className="py-20">
          <div className="container mx-auto px-6">
            <div className="max-w-4xl mx-auto">
              <h2
                className="text-3xl font-bold mb-12 text-center"
                style={{ color: primaryColor }}
              >
                Skills & Expertise
              </h2>

              <div className="grid md:grid-cols-2 gap-8">
                {cv.skills.technical && cv.skills.technical.length > 0 && (
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="font-semibold mb-4">Technical Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {cv.skills.technical.map((skill: string, i: number) => (
                          <Badge
                            key={i}
                            variant="secondary"
                            style={{
                              backgroundColor: `${primaryColor}15`,
                              color: primaryColor,
                            }}
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {cv.skills.soft && cv.skills.soft.length > 0 && (
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="font-semibold mb-4">Soft Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {cv.skills.soft.map((skill: string, i: number) => (
                          <Badge
                            key={i}
                            variant="outline"
                            style={{ borderColor: primaryColor, color: primaryColor }}
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Education Section */}
      {cv.education && cv.education.length > 0 && (
        <section className="py-20 bg-muted/50">
          <div className="container mx-auto px-6">
            <div className="max-w-4xl mx-auto">
              <h2
                className="text-3xl font-bold mb-12 text-center"
                style={{ color: primaryColor }}
              >
                Education
              </h2>

              <div className="grid md:grid-cols-2 gap-6">
                {(cv.education ?? []).map((edu) => (
                  <Card key={edu.id}>
                    <CardContent className="p-6">
                      <h3 className="font-bold mb-2">
                        {edu.degree} in {edu.field}
                      </h3>
                      <p className="text-muted-foreground mb-2">{edu.institution}</p>
                      <p className="text-sm text-muted-foreground">
                        {edu.startDate} - {edu.endDate || "Present"}
                      </p>
                      {edu.grade && (
                        <Badge variant="secondary" className="mt-2">
                          {edu.grade}
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Contact Section */}
      {showContactForm && (
        <section id="contact" className="py-20">
          <div className="container mx-auto px-6">
            <div className="max-w-2xl mx-auto">
              <h2
                className="text-3xl font-bold mb-4 text-center"
                style={{ color: primaryColor }}
              >
                Get In Touch
              </h2>
              <p className="text-center text-muted-foreground mb-12">
                Have a question or want to work together? Drop me a message!
              </p>

              <Card>
                <CardContent className="p-6">
                  <form onSubmit={handleContactSubmit} className="space-y-6">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Name</label>
                      <Input
                        placeholder="Your name"
                        value={contactForm.name}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, name: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-2 block">Email</label>
                      <Input
                        type="email"
                        placeholder="your.email@example.com"
                        value={contactForm.email}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, email: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-2 block">Message</label>
                      <Textarea
                        placeholder="Your message..."
                        rows={5}
                        value={contactForm.message}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, message: e.target.value })
                        }
                        required
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      size="lg"
                      disabled={isSending}
                      style={{ backgroundColor: primaryColor }}
                    >
                      {isSending ? (
                        <>
                          <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Icons.send className="mr-2 h-4 w-4" />
                          Send Message
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-8 border-t">
        <div className="container mx-auto px-6">
          <p className="text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} {cv.personalInfo.fullName}. Built with{" "}
            <a
              href="https://cvcraft.co.ke"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
              style={{ color: primaryColor }}
            >
              CVCraft
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
