import { getProfile, getSessionUser } from "@/lib/data";
import ProfileForm from "@/components/profile-form";

export const metadata = {
  title: "Profil düzenleme",
  alternates: { canonical: "/hesabim/profil" },
};

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) return null; // Layout yönlendirir.

  const profile = await getProfile(user.id);

  return (
    <ProfileForm
      userId={user.id}
      initialName={profile?.display_name ?? ""}
      email={user.email ?? ""}
      memberSince={profile?.created_at ?? user.created_at ?? null}
    />
  );
}
