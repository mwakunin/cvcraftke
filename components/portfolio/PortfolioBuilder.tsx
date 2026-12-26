// components/portfolio/PortfolioBuilder.tsx
"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Icons } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_ACCENT, safeAccent } from "@/lib/colour";
import type {
  cvs as cvsTable,
  portfolios as portfoliosTable,
} from "@/lib/db/schema";
import {
  buildPublicProfile,
  PORTFOLIO_FONTS,
  PORTFOLIO_THEMES,
  portfolioFont,
  portfolioTheme,
} from "@/lib/portfolio";
import { portfolioAddress, portfolioUrl } from "@/lib/portfolio-url";
import { messageOf, request, RequestError } from "@/lib/request";
import { cn } from "@/lib/utils";
import { PortfolioSite } from "./PortfolioSite";

type Portfolio = typeof portfoliosTable.$inferSelect;

interface PortfolioBuilderProps {
  userEmail: string;
  cvs: (typeof cvsTable.$inferSelect)[];
  /** The portfolio to edit. Without one, the form creates it. */
  portfolio?: Portfolio;
  suggestedName?: string;
}

const COLOURS = [
  { hex: "#3b82f6", name: "Blue" },
  { hex: "#0f766e", name: "Teal" },
  { hex: "#15803d", name: "Green" },
  { hex: "#7c3aed", name: "Purple" },
  { hex: "#db2777", name: "Pink" },
  { hex: "#dc2626", name: "Red" },
  { hex: "#f59e0b", name: "Amber" },
  { hex: "#1f2937", name: "Charcoal" },
];

export function PortfolioBuilder({
  userEmail,
  cvs,
  portfolio,
  suggestedName = "",
}: PortfolioBuilderProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    cvId: portfolio?.cvId ?? cvs[0].id,
    subdomain: portfolio?.subdomain ?? suggestedName,
    theme: portfolioTheme(portfolio?.theme ?? "modern"),
    primaryColor: safeAccent(portfolio?.primaryColor ?? DEFAULT_ACCENT),
    fontFamily: portfolioFont(portfolio?.fontFamily ?? "Inter"),
    showContactForm: portfolio?.showContactForm ?? true,
    showSocialLinks: portfolio?.showSocialLinks ?? true,
    showResume: portfolio?.showResume ?? true,
    seoTitle: portfolio?.seoTitle ?? "",
    seoDescription: portfolio?.seoDescription ?? "",
  });
  const set = (changes: Partial<typeof form>) =>
    setForm((current) => ({ ...current, ...changes }));

  // Only what was changed here is sent. A tab left open would otherwise put old
  // settings back, such as a CV download that has since been turned off.
  const [saved, setSaved] = useState(form);
  const edits = Object.fromEntries(
    Object.entries(form).filter(
      ([key, value]) => value !== saved[key as keyof typeof form]
    )
  );

  const cv = cvs.find((candidate) => candidate.id === form.cvId) ?? cvs[0];
  const profile = buildPublicProfile(cv, form);
  const [addressStart, addressEnd] = portfolioAddress("|").split("|");

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      toast.error(
        messageOf(error),
        error instanceof RequestError && error.status === 403
          ? {
              action: {
                label: "See plans",
                onClick: () => router.push("/dashboard/subscription"),
              },
            }
          : undefined
      );
    } finally {
      setBusy(false);
    }
  };

  const handlePublish = () =>
    run(async () => {
      const { id } = await request<{ id: string }>("/api/portfolio", {
        body: form,
      });
      toast.success("Published");
      router.push(`/dashboard/portfolios/${id}`);
    });

  const save = (changes: Record<string, unknown>, done: string) =>
    run(async () => {
      await request(`/api/portfolio/${portfolio?.id}`, {
        method: "PATCH",
        body: changes,
      });
      setSaved({ ...saved, ...changes });
      toast.success(done);
      router.refresh();
    });

  const handleDelete = () =>
    run(async () => {
      await request(`/api/portfolio/${portfolio?.id}`, { method: "DELETE" });
      toast.success("Website deleted");
      router.push("/dashboard/portfolios");
    });

  return (
    <div className="flex flex-col gap-8 xl:flex-row">
      <div className="min-w-0 flex-1 space-y-6">
        <div>
          <Link
            href="/dashboard/portfolios"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <Icons.chevronLeft className="h-4 w-4" />
            Your websites
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="heading-page">
              {portfolio ? "Edit website" : "Make a website"}
            </h1>
            {portfolio && (
              <Badge variant={portfolio.isPublished ? "default" : "secondary"}>
                {portfolio.isPublished ? "Published" : "Not published"}
              </Badge>
            )}
          </div>
          <p className="mt-2 text-muted-foreground">
            {portfolio
              ? "Changes to the CV itself appear on the site straight away."
              : "Turn one of your CVs into a website you can send to employers."}
          </p>
        </div>

        <Tabs defaultValue="setup" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="setup">Setup</TabsTrigger>
            <TabsTrigger value="design">Design</TabsTrigger>
            <TabsTrigger value="features">Features</TabsTrigger>
          </TabsList>

          <TabsContent value="setup">
            <Card>
              <CardContent className="space-y-6 p-6">
                <div className="space-y-2">
                  <Label htmlFor="cvId">CV to show</Label>
                  <Select
                    value={form.cvId}
                    onValueChange={(cvId) => set({ cvId })}
                  >
                    <SelectTrigger id="cvId" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {cvs.map((option) => (
                        <SelectItem key={option.id} value={option.id}>
                          {option.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subdomain">Address</Label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {addressStart && (
                      <span className="text-sm text-muted-foreground">
                        {addressStart}
                      </span>
                    )}
                    <Input
                      id="subdomain"
                      className="min-w-40 flex-1"
                      placeholder="yourname"
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={40}
                      value={form.subdomain}
                      onChange={(event) =>
                        set({
                          subdomain: event.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9-]/g, ""),
                        })
                      }
                    />
                    {addressEnd && (
                      <span className="text-sm text-muted-foreground">
                        {addressEnd}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {portfolio
                      ? "If you change this, links you have already shared stop working, and someone else can take the old address."
                      : "Letters, numbers and hyphens, at least 3."}
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="design">
            <Card>
              <CardContent className="space-y-8 p-6">
                <fieldset>
                  <legend className="text-sm font-medium">Theme</legend>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {PORTFOLIO_THEMES.map((theme) => (
                      <label
                        key={theme.id}
                        className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 hover:border-primary has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-2 has-focus-visible:ring-ring"
                      >
                        <input
                          type="radio"
                          name="theme"
                          className="mt-1 accent-primary"
                          checked={form.theme === theme.id}
                          onChange={() => set({ theme: theme.id })}
                        />
                        <span>
                          <span className="font-semibold">{theme.name}</span>
                          <span className="block text-sm text-muted-foreground">
                            {theme.description}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-sm font-medium">Colour</legend>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    {COLOURS.map(({ hex, name }) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={name}
                        aria-pressed={form.primaryColor === hex}
                        className="h-10 w-10 rounded-full ring-offset-2 ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-pressed:ring-2 aria-pressed:ring-foreground"
                        style={{ backgroundColor: hex }}
                        onClick={() => set({ primaryColor: hex })}
                      />
                    ))}
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="color"
                        value={form.primaryColor}
                        onChange={(event) =>
                          set({ primaryColor: event.target.value })
                        }
                        className="h-10 w-12 cursor-pointer rounded border bg-transparent p-1"
                      />
                      Pick your own
                    </label>
                  </div>
                </fieldset>

                <div className="space-y-2">
                  <Label htmlFor="fontFamily">Font</Label>
                  <Select
                    value={form.fontFamily}
                    onValueChange={(value) =>
                      set({ fontFamily: portfolioFont(value) })
                    }
                  >
                    <SelectTrigger id="fontFamily" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PORTFOLIO_FONTS.map((font) => (
                        <SelectItem key={font.id} value={font.id}>
                          {font.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="features" className="space-y-6">
            <Card>
              <CardContent className="space-y-6 p-6">
                <Toggle
                  id="showContactForm"
                  label="Contact form"
                  hint={`Messages are sent to ${userEmail}. Your address isn't shown.`}
                  checked={form.showContactForm}
                  onChange={(showContactForm) => set({ showContactForm })}
                />
                <Toggle
                  id="showSocialLinks"
                  label="Links"
                  hint="The LinkedIn, GitHub and website addresses on your CV."
                  checked={form.showSocialLinks}
                  onChange={(showSocialLinks) => set({ showSocialLinks })}
                />
                <Toggle
                  id="showResume"
                  label="CV download"
                  hint="Anyone with the link can download the PDF, which includes your phone number and email."
                  checked={form.showResume}
                  onChange={(showResume) => set({ showResume })}
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4 p-6">
                <div>
                  <h2 className="font-semibold">In search results</h2>
                  <p className="text-sm text-muted-foreground">
                    Optional. Left empty, these come from your CV.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="seoTitle">Page title</Label>
                  <Input
                    id="seoTitle"
                    placeholder={[profile.name, profile.headline]
                      .filter(Boolean)
                      .join(", ")}
                    maxLength={60}
                    value={form.seoTitle}
                    onChange={(event) => set({ seoTitle: event.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="seoDescription">Description</Label>
                  <Textarea
                    id="seoDescription"
                    maxLength={160}
                    rows={3}
                    value={form.seoDescription}
                    onChange={(event) =>
                      set({ seoDescription: event.target.value })
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="border-primary">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
            <div className="min-w-0 space-y-1 text-sm">
              <p className="[overflow-wrap:anywhere]">
                {portfolio?.isPublished ? (
                  <a
                    href={portfolioUrl(portfolio.subdomain)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary underline"
                  >
                    {portfolioAddress(portfolio.subdomain)}
                  </a>
                ) : (
                  <>
                    {portfolio ? "Visitors see “page not found” at " : "Will be at "}
                    <span className="font-medium">
                      {portfolioAddress(form.subdomain || "yourname")}
                    </span>
                  </>
                )}
              </p>
              {form.showResume && (
                // Said here too: it starts switched on, on a tab nobody has to open.
                <p className="text-muted-foreground">
                  Visitors can download your CV, with your phone number and email
                  on it. You can turn that off under Features.
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              {portfolio ? (
                <>
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() =>
                      // On its own, so nothing else in the form can stop someone
                      // taking their page down.
                      portfolio.isPublished
                        ? save({ isPublished: false }, "Unpublished")
                        : save({ ...edits, isPublished: true }, "Published")
                    }
                  >
                    {portfolio.isPublished ? "Unpublish" : "Publish"}
                  </Button>
                  <Button disabled={busy} onClick={() => save(edits, "Saved")}>
                    Save changes
                  </Button>
                </>
              ) : (
                <Button
                  size="lg"
                  disabled={busy || !form.subdomain}
                  onClick={handlePublish}
                >
                  {busy ? "Publishing…" : "Publish"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {portfolio && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                disabled={busy}
                className="text-destructive hover:text-destructive"
              >
                <Icons.trash />
                Delete website
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this website?</AlertDialogTitle>
                <AlertDialogDescription>
                  The page goes offline and its visitor statistics are deleted.
                  Your CV is not affected.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep it</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive text-white hover:bg-destructive/90"
                >
                  Delete website
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      <Preview>
        <PortfolioSite profile={profile} settings={form} />
      </Preview>
    </div>
  );
}

function Toggle({
  id,
  label,
  hint,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start gap-3">
      <Checkbox
        id={id}
        checked={checked}
        aria-describedby={`${id}-hint`}
        onCheckedChange={(value) => onChange(value === true)}
      />
      <div className="space-y-1">
        <Label htmlFor={id}>{label}</Label>
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      </div>
    </div>
  );
}

/**
 * The real site. On a wide screen it is laid out as a computer would show it and
 * shrunk to fit; on a phone it is simply the phone version.
 */
function Preview({ children }: { children: ReactNode }) {
  const [device, setDevice] = useState<"Computer" | "Phone">("Computer");

  return (
    <section
      aria-label="Preview"
      className="xl:sticky xl:top-6 xl:h-[calc(100dvh-3rem)] xl:w-[540px] xl:shrink-0"
    >
      <div className="mb-3 flex h-9 items-center justify-between">
        <h2 className="font-semibold">Preview</h2>
        <div className="hidden gap-1 xl:flex">
          {(["Computer", "Phone"] as const).map((option) => (
            <Button
              key={option}
              size="sm"
              variant={device === option ? "secondary" : "ghost"}
              aria-pressed={device === option}
              onClick={() => setDevice(option)}
            >
              {option}
            </Button>
          ))}
        </div>
      </div>
      {/* Nothing in the preview can be focused, so the box itself is: that is how
          it scrolls without a mouse. */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Your website"
        className="h-[75vh] overflow-auto rounded-lg border bg-white focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none xl:h-[calc(100%-3rem)]"
      >
        <div
          inert
          className={cn(
            device === "Computer"
              ? "xl:w-[1180px] xl:[zoom:0.45]"
              : "xl:mx-auto xl:w-[390px]"
          )}
        >
          {children}
        </div>
      </div>
    </section>
  );
}
