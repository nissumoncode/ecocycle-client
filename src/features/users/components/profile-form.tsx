"use client";

import { useEffect, useState } from "react";
import { Camera, Loader2, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/data-display/status-badge";
import { userService } from "../services/user.service";
import type { UserProfile } from "../types/user.types";
import { formatDate } from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

export function ProfileForm({ portalLabel }: { portalLabel: string }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await userService.getMe();
        if (!active) return;
        setProfile(data);
        setName(data.name ?? "");
        setPhoneNumber(data.phoneNumber ?? "");
        setPreviewUrl(data.image ?? "");
      } catch (err) {
        toast.error(getApiErrorMessage(err, "Failed to load profile."));
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPEG, PNG, and WEBP images are allowed.");
      event.currentTarget.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller.");
      event.currentTarget.value = "";
      return;
    }
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Full name must contain at least 2 characters.");
      return;
    }

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("name", name.trim());
      if (phoneNumber.trim()) {
        formData.append("phoneNumber", phoneNumber.trim());
      }
      if (imageFile) {
        formData.append("image", imageFile);
      }

      const updated = await userService.updateMe(formData);
      setProfile(updated);
      setPreviewUrl(updated.image ?? previewUrl);
      setImageFile(null);
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to update profile."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={portalLabel}
        title="My Profile"
        description="View and update your personal details and optional profile image."
      />

      {loading ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="rounded-2xl border-border shadow-sm">
            <CardContent className="flex flex-col items-center p-6 text-center">
              <div className="relative">
                <div className="flex size-28 items-center justify-center overflow-hidden rounded-full border-4 border-primary/15 bg-muted">
                  {previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt={profile?.name || "Profile"}
                      className="size-full object-cover"
                    />
                  ) : (
                    <UserRound className="size-12 text-muted-foreground" />
                  )}
                </div>
                <label className="absolute bottom-0 right-0 flex size-9 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition hover:opacity-90">
                  <Camera className="size-4" />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>

              <h2 className="mt-4 text-lg font-bold text-heading">
                {profile?.name || "EcoCycle User"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {profile?.email}
              </p>
              <div className="mt-3">
                <StatusBadge
                  status={profile?.role ? "ACTIVE" : "INACTIVE"}
                  label={(profile?.role || "USER").toUpperCase()}
                />
              </div>
              {profile?.createdAt && (
                <p className="mt-4 text-xs text-muted-foreground">
                  Member since {formatDate(profile.createdAt)}
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border shadow-sm lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Account Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="profile-name">Full Name</Label>
                    <Input
                      id="profile-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      minLength={2}
                      placeholder="Your full name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="profile-phone">Phone Number</Label>
                    <Input
                      id="profile-phone"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+1 555 000 0000"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-email">Email Address</Label>
                  <Input
                    id="profile-email"
                    value={profile?.email ?? ""}
                    disabled
                    className="bg-muted/60"
                  />
                  <p className="text-xs text-muted-foreground">
                    Email address cannot be changed here.
                  </p>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" disabled={saving} className="rounded-xl">
                    {saving ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Save className="size-4" />
                    )}
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default ProfileForm;
