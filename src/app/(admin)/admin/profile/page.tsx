import ProfileForm from "@/features/users/components/profile-form";

export const metadata = { title: "My Profile" };

export default function AdminProfilePage() {
  return <ProfileForm portalLabel="Admin Console" />;
}
