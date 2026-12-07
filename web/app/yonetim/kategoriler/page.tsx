import { getAllCategoriesWithCounts } from "@/lib/data";
import CategoryManager from "@/components/category-manager";

export const metadata = { title: "Kategori yönetimi", alternates: { canonical: "/yonetim/kategoriler" } };

export default async function AdminCategoriesPage() {
  const categories = await getAllCategoriesWithCounts();
  return <CategoryManager initial={categories} />;
}
