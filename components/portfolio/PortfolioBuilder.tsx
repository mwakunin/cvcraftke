// components/portfolio/PortfolioBuilder.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Icons } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { PortfolioPreview } from "./PortfolioPreview";
import type { CvRow } from "./PortfolioPreview";

interface PortfolioBuilderProps {
  userId: string;
  userEmail: string;
  cvs: CvRow[];
}

export function PortfolioBuilder({
  userEmail,
  cvs,
}: PortfolioBuilderProps) {
  const router = useRouter();
  const [isPublishing, setIsPublishing] = useState(false);
  const [selectedCVId, setSelectedCVId] = useState(cvs[0]?.id || "");
  
  const [config, setConfig] = useState({
    subdomain: generateSubdomain(userEmail),
    theme: "modern",
    primaryColor: "#3b82f6",
    fontFamily: "Inter",
    showContactForm: true,
    showSocialLinks: true,
    showResume: true,
  });

  const selectedCV = cvs.find((cv) => cv.id === selectedCVId);

  const handlePublish = async () => {
    if (!config.subdomain) {
      toast.error("Please enter a subdomain");
      return;
    }

    setIsPublishing(true);

    try {
      const response = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cvId: selectedCVId,
          subdomain: config.subdomain,
          theme: config.theme,
          primaryColor: config.primaryColor,
          fontFamily: config.fontFamily,
          showContactForm: config.showContactForm,
          showSocialLinks: config.showSocialLinks,
          showResume: config.showResume,
        }),
      });

      if (response.ok) {
        const { id } = await response.json();
        toast.success("Portfolio published!");
        router.push(`/dashboard/portfolios/${id}`);
      } else {
        const error = await response.json();
        toast.error(error.message || "Failed to publish portfolio");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-5rem)] gap-6">
      {/* Left side - Configuration */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto py-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Create Portfolio Website</h1>
            <p className="text-muted-foreground mt-2">
              Turn your CV into a beautiful portfolio website in minutes
            </p>
          </div>

          <Tabs defaultValue="setup" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="setup">Setup</TabsTrigger>
              <TabsTrigger value="design">Design</TabsTrigger>
              <TabsTrigger value="features">Features</TabsTrigger>
            </TabsList>

            {/* Setup Tab */}
            <TabsContent value="setup" className="space-y-6">
              <Card>
                <CardContent className="p-6 space-y-6">
                  {/* Select CV */}
                  <div>
                    <Label htmlFor="cvId">
                      Select CV <span className="text-destructive">*</span>
                    </Label>
                    <Select value={selectedCVId} onValueChange={setSelectedCVId}>
                      <SelectTrigger id="cvId">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {cvs.map((cv) => (
                          <SelectItem key={cv.id} value={cv.id}>
                            {cv.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground mt-2">
                      Your portfolio will be based on this CV
                    </p>
                  </div>

                  {/* Subdomain */}
                  <div>
                    <Label htmlFor="subdomain">
                      Portfolio URL <span className="text-destructive">*</span>
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="subdomain"
                        placeholder="yourname"
                        value={config.subdomain}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            subdomain: e.target.value
                              .toLowerCase()
                              .replace(/[^a-z0-9-]/g, ""),
                          })
                        }
                      />
                      <span className="text-sm text-muted-foreground whitespace-nowrap">
                        .cvcraftsite.com
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      Your portfolio will be available at:{" "}
                      <span className="font-medium text-primary">
                        {config.subdomain}.cvcraftsite.com
                      </span>
                    </p>
                  </div>

                  {/* Custom Domain (Premium) */}
                  <div className="p-4 bg-muted rounded-lg border-2 border-dashed">
                    <div className="flex items-start gap-3">
                      <Icons.crown className="h-5 w-5 text-primary mt-1" />
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">
                          Custom Domain (Coming Soon)
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          Use your own domain like yourname.com instead of a
                          subdomain
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Design Tab */}
            <TabsContent value="design" className="space-y-6">
              <Card>
                <CardContent className="p-6 space-y-6">
                  {/* Theme */}
                  <div>
                    <Label>Theme</Label>
                    <div className="grid grid-cols-2 gap-4 mt-3">
                      {[
                        {
                          id: "minimal",
                          name: "Minimal",
                          description: "Clean and simple",
                        },
                        {
                          id: "modern",
                          name: "Modern",
                          description: "Contemporary design",
                        },
                        {
                          id: "creative",
                          name: "Creative",
                          description: "Bold and unique",
                        },
                        {
                          id: "professional",
                          name: "Professional",
                          description: "Corporate style",
                        },
                      ].map((theme) => (
                        <Card
                          key={theme.id}
                          className={`cursor-pointer transition-all hover:border-primary ${
                            config.theme === theme.id
                              ? "border-primary ring-2 ring-primary ring-offset-2"
                              : ""
                          }`}
                          onClick={() =>
                            setConfig({ ...config, theme: theme.id })
                          }
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-semibold">{theme.name}</h4>
                              {config.theme === theme.id && (
                                <Icons.check className="h-5 w-5 text-primary" />
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {theme.description}
                            </p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>

                  {/* Primary Color */}
                  <div>
                    <Label>Primary Color</Label>
                    <div className="flex gap-3 mt-3 flex-wrap">
                      {[
                        "#3b82f6", // blue
                        "#10b981", // green
                        "#8b5cf6", // purple
                        "#f59e0b", // orange
                        "#ef4444", // red
                        "#06b6d4", // cyan
                        "#ec4899", // pink
                        "#000000", // black
                      ].map((color) => (
                        <button
                          key={color}
                          className={`h-12 w-12 rounded-lg border-2 transition-all hover:scale-110 ${
                            config.primaryColor === color
                              ? "border-primary ring-2 ring-primary ring-offset-2"
                              : "border-transparent"
                          }`}
                          style={{ backgroundColor: color }}
                          onClick={() =>
                            setConfig({ ...config, primaryColor: color })
                          }
                        />
                      ))}

                      {/* Custom color */}
                      <div className="relative">
                        <input
                          type="color"
                          value={config.primaryColor}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              primaryColor: e.target.value,
                            })
                          }
                          className="h-12 w-12 rounded-lg border-2 cursor-pointer"
                        />
                        <Icons.pipette className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 text-white pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Font Family */}
                  <div>
                    <Label htmlFor="fontFamily">Font Family</Label>
                    <Select
                      value={config.fontFamily}
                      onValueChange={(value) =>
                        setConfig({ ...config, fontFamily: value })
                      }
                    >
                      <SelectTrigger id="fontFamily">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Inter">Inter (Modern)</SelectItem>
                        <SelectItem value="Georgia">
                          Georgia (Classic)
                        </SelectItem>
                        <SelectItem value="Roboto Mono">
                          Roboto Mono (Tech)
                        </SelectItem>
                        <SelectItem value="Playfair Display">
                          Playfair Display (Elegant)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Features Tab */}
            <TabsContent value="features" className="space-y-6">
              <Card>
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>Contact Form</Label>
                        <p className="text-sm text-muted-foreground">
                          Allow visitors to send you messages
                        </p>
                      </div>
                      <Checkbox
                        checked={config.showContactForm}
                        onCheckedChange={(checked) =>
                          setConfig({
                            ...config,
                            showContactForm: checked === true,
                          })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>Social Links</Label>
                        <p className="text-sm text-muted-foreground">
                          Display LinkedIn, GitHub, etc.
                        </p>
                      </div>
                      <Checkbox
                        checked={config.showSocialLinks}
                        onCheckedChange={(checked) =>
                          setConfig({
                            ...config,
                            showSocialLinks: checked === true,
                          })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label>Resume Download</Label>
                        <p className="text-sm text-muted-foreground">
                          Add a button to download your CV
                        </p>
                      </div>
                      <Checkbox
                        checked={config.showResume}
                        onCheckedChange={(checked) =>
                          setConfig({
                            ...config,
                            showResume: checked === true,
                          })
                        }
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* SEO Settings */}
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">SEO Settings (Optional)</h3>
                    <p className="text-sm text-muted-foreground">
                      Optimize your portfolio for search engines
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="seoTitle">Page Title</Label>
                    <Input
                      id="seoTitle"
                      placeholder="e.g., John Doe - Software Engineer"
                      maxLength={60}
                    />
                  </div>

                  <div>
                    <Label htmlFor="seoDescription">Meta Description</Label>
                    <Textarea
                      id="seoDescription"
                      placeholder="Brief description of your portfolio..."
                      maxLength={160}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Publish Button */}
          <Card className="border-primary">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Ready to Publish?</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Your portfolio will be live at{" "}
                    <span className="font-medium text-primary">
                      {config.subdomain}.cvcraftsite.com
                    </span>
                  </p>
                </div>
                <Button
                  size="lg"
                  onClick={handlePublish}
                  disabled={isPublishing || !config.subdomain}
                >
                  {isPublishing ? (
                    <>
                      <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Icons.rocket className="mr-2 h-4 w-4" />
                      Publish Portfolio
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right side - Live Preview */}
      <div className="hidden xl:block w-[500px] border-l bg-muted/30">
        <div className="sticky top-0 p-6 h-[calc(100vh-5rem)] overflow-y-auto">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Live Preview</h3>
            <Badge variant="secondary">
              <Icons.eye className="mr-1 h-3 w-3" />
              Preview
            </Badge>
          </div>
          {selectedCV && (
              <PortfolioPreview cvData={selectedCV} config={config} />
            )}
        </div>
      </div>
    </div>
  );
}

function generateSubdomain(email: string): string {
  return email
    .split("@")[0]
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}
