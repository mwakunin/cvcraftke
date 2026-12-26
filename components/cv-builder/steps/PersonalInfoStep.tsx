// components/cv-builder/steps/PersonalInfoStep.tsx
"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { personalInfoSchema } from "@/lib/validations/cv";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import type { CVFormData, PersonalInfo } from "@/lib/types/cv";

interface PersonalInfoStepProps {
  data: Partial<CVFormData>;
  onChange: (data: Partial<CVFormData>) => void;
}

const EMPTY: PersonalInfo = {
  fullName: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  linkedIn: "",
  website: "",
  github: "",
};

export function PersonalInfoStep({ data, onChange }: PersonalInfoStepProps) {
  const [defaultValues] = useState<PersonalInfo>(() => ({
    ...EMPTY,
    ...data.personalInfo,
  }));
  const {
    register,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<PersonalInfo>({
    // Nothing submits this form, so check each field as the person leaves it.
    mode: "onBlur",
    resolver: zodResolver(personalInfoSchema),
    defaultValues,
  });

  // Someone sent back here to put a box right needs to see which one. The empty
  // ones can wait until they have been there.
  useEffect(() => {
    const names = Object.keys(EMPTY) as (keyof PersonalInfo)[];
    void trigger(names.filter((name) => defaultValues[name]));
  }, [defaultValues, trigger]);

  // Not watch() in an effect: it returns a new object every time, so the wizard
  // would redraw this step, which would update the wizard, without end.
  const field = (name: keyof PersonalInfo) => ({
    // The form only fills the boxes once its script has loaded. Until then this
    // does, or a saved CV looks as if it had lost its details.
    defaultValue: defaultValues[name],
    ...register(name, {
      onChange: () => onChange({ personalInfo: getValues() }),
    }),
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="fullName">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="fullName"
                placeholder="John Doe"
                {...field("fullName")}
              />
              {errors.fullName && (
                <p className="text-sm text-destructive mt-1">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="headline">Your job, or the one you want</Label>
              <Input
                id="headline"
                maxLength={100}
                placeholder="Operations Manager"
                aria-describedby="headline-help"
                {...field("headline")}
              />
              <p
                id="headline-help"
                className="mt-1 text-sm text-muted-foreground"
              >
                Goes under your name. Leave it empty to use your latest job.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">
                  Email <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  {...field("email")}
                />
                {errors.email && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="phone">
                  Phone <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+254712345678"
                  {...field("phone")}
                />
                {errors.phone && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="location">
                Location <span className="text-destructive">*</span>
              </Label>
              <Input
                id="location"
                placeholder="Nairobi, Kenya"
                {...field("location")}
              />
              {errors.location && (
                <p className="text-sm text-destructive mt-1">
                  {errors.location.message}
                </p>
              )}
            </div>
          </div>

          {/* Online Presence */}
          <div className="space-y-4 pt-4 border-t">
            <div>
              <h3 className="font-semibold mb-2">Online Presence (Optional)</h3>
              <p className="text-sm text-muted-foreground">
                Add links to your professional profiles
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="linkedIn">LinkedIn</Label>
                <Input
                  id="linkedIn"
                  type="url"
                  placeholder="https://linkedin.com/in/johndoe"
                  {...field("linkedIn")}
                />
                {errors.linkedIn && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.linkedIn.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="website">Website/Portfolio</Label>
                <Input
                  id="website"
                  type="url"
                  placeholder="https://johndoe.com"
                  {...field("website")}
                />
                {errors.website && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.website.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="github">GitHub</Label>
                <Input
                  id="github"
                  type="url"
                  placeholder="https://github.com/johndoe"
                  {...field("github")}
                />
                {errors.github && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.github.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
