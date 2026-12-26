import ProfileForm from "@/features/users/components/profile-form";

export const metadata = { title: "My Profile" };

export default function CustomerProfilePage() {
  return <ProfileForm portalLabel="Customer Portal" />;
}
