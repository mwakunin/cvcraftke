// components/profile/UpdateProfileForm.tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateProfileSchema, type UpdateProfileInput } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Icons } from "@/components/ui/icons";
import { messageOf, request } from "@/lib/request";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import type { Session } from "@/lib/auth/auth";

interface UpdateProfileFormProps {
  user: Session["user"];
}

export function UpdateProfileForm({ user }: UpdateProfileFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  // On the boxes too, or they stay empty until this script has loaded.
  const saved = {
    name: user.name,
    phone: user.phone ?? "",
    location: user.location ?? "",
    bio: user.bio ?? "",
    website: user.website ?? "",
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: saved,
  });

  const onSubmit = async (data: UpdateProfileInput) => {
    setIsLoading(true);

    try {
      await request("/api/user/profile", { method: "PATCH", body: data });
      toast.success("Profile saved");
      router.refresh();
    } catch (error) {
      toast.error(messageOf(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name *</Label>
          <Input
            id="name"
            type="text"
            disabled={isLoading}
            defaultValue={saved.name}
            {...register("name")}
          />
          {errors.name && (
            <p className="text-sm text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={user.email}
            disabled
            className="bg-muted"
          />
          <p className="text-xs text-muted-foreground">
            Email cannot be changed. Contact support if you need to update it.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="+254712345678"
            disabled={isLoading}
            defaultValue={saved.phone}
            {...register("phone")}
          />
          {errors.phone && (
            <p className="text-sm text-destructive">{errors.phone.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            type="text"
            placeholder="Nairobi, Kenya"
            disabled={isLoading}
            defaultValue={saved.location}
            {...register("location")}
          />
          {errors.location && (
            <p className="text-sm text-destructive">{errors.location.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="bio">Bio</Label>
          <Textarea
            id="bio"
            placeholder="Tell us about yourself..."
            rows={4}
            disabled={isLoading}
            defaultValue={saved.bio}
            {...register("bio")}
          />
          {errors.bio && (
            <p className="text-sm text-destructive">{errors.bio.message}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Brief description for your profile. Maximum 500 characters.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="website">Website</Label>
          <Input
            id="website"
            type="url"
            placeholder="https://example.com"
            disabled={isLoading}
            defaultValue={saved.website}
            {...register("website")}
          />
          {errors.website && (
            <p className="text-sm text-destructive">{errors.website.message}</p>
          )}
        </div>
      </div>

      <Button type="submit" disabled={isLoading}>
        {isLoading && (
          <Icons.spinner className="animate-spin" />
        )}
        Save Changes
      </Button>
    </form>
  );
}
