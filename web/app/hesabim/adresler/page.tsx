import { getAddresses, getSessionUser } from "@/lib/data";
import AddressManager from "@/components/address-manager";

export const metadata = {
  title: "Adreslerim",
  alternates: { canonical: "/hesabim/adresler" },
};

export default async function AddressesPage() {
  const user = await getSessionUser();
  if (!user) return null; // Layout yönlendirir.

  const addresses = await getAddresses(user.id);
  return <AddressManager userId={user.id} initial={addresses} />;
}
