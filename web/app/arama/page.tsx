import { redirect } from "next/navigation";

export const metadata = {
  title: "Mağazanı aç",
  description: "SHOPARA üzerinde kendi mağazanı ücretsiz aç.",
};

export default function SearchPage() {
  redirect("/magaza");
}
