import { tryCreateClient } from "@/lib/supabase/server";
import { sanitizeSearchTerm, slugify } from "@/lib/utils";
import type {
  Address,
  Category,
  FavoriteRow,
  OrderItemWithOrder,
  Order,
  PlatformSetting,
  Product,
  ProductWithRelations,
  Profile,
  Report,
  Store,
  StoreImage,
  SortOption,
} from "@/lib/types";

/**
 * Veri erişim katmanı.
 * Tüm sorgular güvenli biçimde sarmalanır: Supabase yapılandırması eksikse
 * veya sorgu başarısız olursa sayfalar çökmez, boş durum gösterir.
 * Uydurma/örnek ürün verisi üretilmez; veri yoksa "boş durum" gösterilir.
 */

const PRODUCT_SELECT =
  "id,store_id,category_id,name,slug,description,price,compare_at_price,stock,status,is_featured,attributes,created_at," +
  "product_images(id,storage_path,alt_text,position)," +
  "stores(id,name,slug,status)," +
  "categories(name,slug)";

/** Veritabanından erişilemeyen durumda kullanılacak tohum kategoriler (migration'daki gerçek kayıtlar). */
const SEED_CATEGORIES: Category[] = [
  { id: "seed-1", name: "Elektronik", slug: "elektronik" },
  { id: "seed-2", name: "Moda", slug: "moda" },
  { id: "seed-3", name: "Ev ve Yaşam", slug: "ev-ve-yasam" },
  { id: "seed-4", name: "Kozmetik", slug: "kozmetik" },
  { id: "seed-5", name: "Spor ve Outdoor", slug: "spor-ve-outdoor" },
  { id: "seed-6", name: "Anne ve Çocuk", slug: "anne-ve-cocuk" },
  { id: "seed-7", name: "Kitap ve Kırtasiye", slug: "kitap-ve-kirtasiye" },
  { id: "seed-8", name: "Diğer", slug: "diger" },
];

export type CategoryOption = Category;

/* -------------------------------------------------------------------------- */
/* Genel                                                                       */
/* -------------------------------------------------------------------------- */

export async function getCategories(): Promise<{ items: Category[]; connected: boolean }> {
  const supabase = await tryCreateClient();
  if (!supabase) return { items: SEED_CATEGORIES, connected: false };
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("id,name,slug,created_at")
      .order("name", { ascending: true });
    if (error) throw error;
    if (data && data.length > 0) return { items: data as Category[], connected: true };
    return { items: SEED_CATEGORIES, connected: true };
  } catch {
    return { items: SEED_CATEGORIES, connected: false };
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const seed = SEED_CATEGORIES.find((c) => c.slug === slug) ?? null;
  const supabase = await tryCreateClient();
  // Yapılandırma yoksa tohum (migration'daki gerçek) kategorilere düşülür.
  if (!supabase) return seed;
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("id,name,slug")
      .eq("slug", slug)
      .maybeSingle();
    if (error) throw error;
    // Veritabanı erişilebilir ancak kategori yoksa gerçek 404 döner.
    return (data as Category | null) ?? null;
  } catch {
    return seed;
  }
}

export async function getSetting(key: string): Promise<string | null> {
  const supabase = await tryCreateClient();
  if (!supabase) return null;
  try {
    const { data } = await supabase.from("platform_settings").select("value").eq("key", key).maybeSingle();
    const value = (data as Pick<PlatformSetting, "value"> | null)?.value;
    return value && value.trim() ? value : null;
  } catch {
    return null;
  }
}

export async function getSettings(keys: string[]): Promise<Record<string, string>> {
  const supabase = await tryCreateClient();
  const result: Record<string, string> = {};
  if (!supabase) return result;
  try {
    const { data } = await supabase.from("platform_settings").select("key,value").in("key", keys);
    for (const row of (data ?? []) as PlatformSetting[]) {
      if (row.value && row.value.trim()) result[row.key] = row.value;
    }
  } catch {
    // Tablo yoksa sessizce boş döner.
  }
  return result;
}

/* -------------------------------------------------------------------------- */
/* Ana sayfa                                                                   */
/* -------------------------------------------------------------------------- */

export interface HomeData {
  featured: ProductWithRelations[];
  latest: ProductWithRelations[];
  stores: Store[];
  connected: boolean;
}

export async function getHomeData(): Promise<HomeData> {
  const empty: HomeData = { featured: [], latest: [], stores: [], connected: false };
  const supabase = await tryCreateClient();
  if (!supabase) return empty;
  try {
    const [featuredRes, latestRes, storesRes] = await Promise.all([
      supabase
        .from("products")
        .select(PRODUCT_SELECT)
        .eq("status", "active")
        .eq("is_featured", true)
        .order("created_at", { ascending: false })
        .limit(8),
      supabase
        .from("products")
        .select(PRODUCT_SELECT)
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(8),
      supabase
        .from("stores")
        .select("id,name,slug,description,logo_url,status,created_at")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

    const connected = !latestRes.error;
    return {
      featured: (featuredRes.data ?? []) as unknown as ProductWithRelations[],
      latest: (latestRes.data ?? []) as unknown as ProductWithRelations[],
      stores: (storesRes.data ?? []) as Store[],
      connected,
    };
  } catch {
    return empty;
  }
}

/* -------------------------------------------------------------------------- */
/* Ürünler                                                                     */
/* -------------------------------------------------------------------------- */

export async function getProductById(id: string): Promise<ProductWithRelations | null> {
  const supabase = await tryCreateClient();
  if (!supabase) return null;
  try {
    const { data } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("id", id)
      .maybeSingle();
    if (!data) return null;
    const product = data as unknown as ProductWithRelations;
    // Yalnızca yayındaki ürünler (kendi mağazası hariç) herkese açıktır.
    if (product.status !== "active" && product.stores?.status !== "active") return null;
    return product;
  } catch {
    return null;
  }
}

export async function getSimilarProducts(product: ProductWithRelations, limit = 4): Promise<ProductWithRelations[]> {
  const supabase = await tryCreateClient();
  if (!supabase) return [];
  try {
    let query = supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("status", "active")
      .neq("id", product.id)
      .limit(limit);
    query = product.category_id
      ? query.eq("category_id", product.category_id)
      : query.eq("store_id", product.store_id);
    const { data } = await query.order("created_at", { ascending: false });
    const items = (data ?? []) as unknown as ProductWithRelations[];
    if (items.length >= limit) return items;
    // Yetersizse aynı mağazadan tamamla.
    const fillIds = new Set(items.map((i) => i.id));
    const { data: more } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("status", "active")
      .eq("store_id", product.store_id)
      .neq("id", product.id)
      .limit(limit);
    for (const extra of (more ?? []) as unknown as ProductWithRelations[]) {
      if (!fillIds.has(extra.id) && items.length < limit) items.push(extra);
    }
    return items;
  } catch {
    return [];
  }
}

export interface SearchParams {
  q?: string;
  kategori?: string;
  sirala?: SortOption;
  sayfa?: number;
}

export interface SearchResult {
  items: ProductWithRelations[];
  total: number;
  page: number;
  pageCount: number;
  connected: boolean;
}

const PAGE_SIZE = 24;

export async function searchProducts(params: SearchParams): Promise<SearchResult> {
  const empty: SearchResult = { items: [], total: 0, page: 1, pageCount: 0, connected: false };
  const supabase = await tryCreateClient();
  if (!supabase) return empty;

  const page = Math.max(1, Math.min(params.sayfa ?? 1, 500));
  const term = sanitizeSearchTerm(params.q ?? "");
  const sort = params.sirala ?? "yeni";

  try {
    let query = supabase
      .from("products")
      .select(PRODUCT_SELECT, { count: "exact" })
      .eq("status", "active");

    if (term) {
      query = query.or(`name.ilike.%${term}%,description.ilike.%${term}%`);
    }
    if (params.kategori) {
      const category = await getCategoryBySlug(params.kategori);
      if (!category) return { ...empty, connected: true };
      query = query.eq("category_id", category.id);
    }

    if (sort === "fiyat-artan") query = query.order("price", { ascending: true });
    else if (sort === "fiyat-azalan") query = query.order("price", { ascending: false });
    else query = query.order("created_at", { ascending: false });

    const from = (page - 1) * PAGE_SIZE;
    const { data, count, error } = await query.range(from, from + PAGE_SIZE - 1);
    if (error) throw error;

    const total = count ?? 0;
    return {
      items: (data ?? []) as unknown as ProductWithRelations[],
      total,
      page,
      pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
      connected: true,
    };
  } catch {
    return empty;
  }
}

/* -------------------------------------------------------------------------- */
/* Mağazalar                                                                   */
/* -------------------------------------------------------------------------- */

export async function getStoreBySlug(slug: string): Promise<Store | null> {
  const supabase = await tryCreateClient();
  if (!supabase) return null;
  try {
    const { data } = await supabase.from("stores").select("*").eq("slug", slug).maybeSingle();
    if (!data) return null;
    const store = data as Store;
    // Askıya alınmış mağazalar herkese kapalıdır.
    if (store.status === "suspended") return null;
    return store;
  } catch {
    return null;
  }
}

export async function getStoreProducts(
  storeId: string,
  page = 1
): Promise<{ items: ProductWithRelations[]; total: number; pageCount: number }> {
  const supabase = await tryCreateClient();
  if (!supabase) return { items: [], total: 0, pageCount: 0 };
  try {
    const from = (page - 1) * PAGE_SIZE;
    const { data, count } = await supabase
      .from("products")
      .select(PRODUCT_SELECT, { count: "exact" })
      .eq("store_id", storeId)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .range(from, from + PAGE_SIZE - 1);
    const total = count ?? 0;
    return {
      items: (data ?? []) as unknown as ProductWithRelations[],
      total,
      pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    };
  } catch {
    return { items: [], total: 0, pageCount: 0 };
  }
}

export async function getStoreImages(storeId: string): Promise<StoreImage[]> {
  const supabase = await tryCreateClient();
  if (!supabase) return [];
  try {
    const { data } = await supabase
      .from("store_images")
      .select("id,store_id,storage_path,position,created_at")
      .eq("store_id", storeId)
      .order("position", { ascending: true });
    return (data ?? []) as StoreImage[];
  } catch {
    return [];
  }
}

/* -------------------------------------------------------------------------- */
/* Oturum & profil                                                             */
/* -------------------------------------------------------------------------- */

export async function getSessionUser() {
  const supabase = await tryCreateClient();
  if (!supabase) return null;
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  } catch {
    return null;
  }
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await tryCreateClient();
  if (!supabase) return null;
  try {
    const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
    return (data as Profile | null) ?? null;
  } catch {
    return null;
  }
}

/**
 * Yönetici yetkisi — yalnızca sunucu tarafında çağrılır.
 * Önce is_admin() güvenlik fonksiyonu (RLS düzeyinde doğrulama), sonra
 * profil rolü kontrol edilir. Her iki adım da başarısızsa yetki yoktur.
 */
export async function isAdminUser(userId: string | null): Promise<boolean> {
  if (!userId) return false;
  const supabase = await tryCreateClient();
  if (!supabase) return false;
  try {
    const { data: rpcData, error: rpcError } = await supabase.rpc("is_admin");
    if (!rpcError && typeof rpcData === "boolean") return rpcData;
  } catch {
    // Fonksiyon yoksa rol sorgusuna düşülür.
  }
  try {
    const { data } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
    return (data as { role?: string } | null)?.role === "admin";
  } catch {
    return false;
  }
}

export async function getFavoriteIds(userId: string): Promise<Set<string>> {
  const supabase = await tryCreateClient();
  if (!supabase) return new Set();
  try {
    const { data } = await supabase.from("favorites").select("product_id").eq("user_id", userId);
    return new Set((data ?? []).map((row) => row.product_id as string));
  } catch {
    return new Set();
  }
}

export async function getFavorites(userId: string): Promise<FavoriteRow[]> {
  const supabase = await tryCreateClient();
  if (!supabase) return [];
  try {
    const { data } = await supabase
      .from("favorites")
      .select(`product_id,created_at,products(${PRODUCT_SELECT})`)
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    return (data ?? []) as unknown as FavoriteRow[];
  } catch {
    return [];
  }
}

export async function getAddresses(userId: string): Promise<Address[]> {
  const supabase = await tryCreateClient();
  if (!supabase) return [];
  try {
    const { data } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_id", userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });
    return (data ?? []) as Address[];
  } catch {
    return [];
  }
}

export async function getOrders(userId: string): Promise<Order[]> {
  const supabase = await tryCreateClient();
  if (!supabase) return [];
  try {
    const { data } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    return (data ?? []) as Order[];
  } catch {
    return [];
  }
}

export async function getUserStores(userId: string): Promise<Store[]> {
  const supabase = await tryCreateClient();
  if (!supabase) return [];
  try {
    const { data } = await supabase
      .from("stores")
      .select("*")
      .eq("owner_id", userId)
      .order("created_at", { ascending: false });
    return (data ?? []) as Store[];
  } catch {
    return [];
  }
}

/* -------------------------------------------------------------------------- */
/* Satıcı paneli                                                               */
/* -------------------------------------------------------------------------- */

export async function getStoreProductsForOwner(storeId: string): Promise<Product[]> {
  const supabase = await tryCreateClient();
  if (!supabase) return [];
  try {
    // RLS, yalnızca mağaza sahibinin satırları okumasına izin verir.
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false });
    return (data ?? []) as Product[];
  } catch {
    return [];
  }
}

export async function getOwnedProduct(
  productId: string
): Promise<{ product: Product; images: { id: string; storage_path: string; position: number }[] } | null> {
  const supabase = await tryCreateClient();
  if (!supabase) return null;
  try {
    const { data } = await supabase
      .from("products")
      .select("*,product_images(id,storage_path,position)")
      .eq("id", productId)
      .maybeSingle();
    if (!data) return null;
    const row = data as Product & { product_images: { id: string; storage_path: string; position: number }[] };
    return { product: row, images: row.product_images ?? [] };
  } catch {
    return null;
  }
}

export interface StoreSalesStats {
  itemcount: number;
  revenue: number;
  orderCount: number;
}

export async function getStoreSalesStats(storeId: string): Promise<StoreSalesStats | null> {
  const supabase = await tryCreateClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("order_items")
      .select("quantity,unit_price,order_id,orders(status)")
      .eq("store_id", storeId);
    if (error) throw error;
    const rows = (data ?? []) as unknown as {
      quantity: number;
      unit_price: number;
      order_id: string;
      orders: { status: string } | null;
    }[];
    const sold = rows.filter((r) => r.orders && r.orders.status !== "cancelled" && r.orders.status !== "refunded");
    const orderIds = new Set(sold.map((r) => r.order_id));
    return {
      itemcount: sold.reduce((sum, r) => sum + r.quantity, 0),
      revenue: sold.reduce((sum, r) => sum + r.quantity * Number(r.unit_price), 0),
      orderCount: orderIds.size,
    };
  } catch {
    return null;
  }
}

export async function getStoreOrders(storeId: string): Promise<OrderItemWithOrder[]> {
  const supabase = await tryCreateClient();
  if (!supabase) return [];
  try {
    const { data } = await supabase
      .from("order_items")
      .select("id,order_id,product_id,product_name,unit_price,quantity,created_at,orders(order_number,status,created_at,total)")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false })
      .limit(100);
    return (data ?? []) as unknown as OrderItemWithOrder[];
  } catch {
    return [];
  }
}

export async function getStoreProductCount(storeId: string): Promise<number> {
  const supabase = await tryCreateClient();
  if (!supabase) return 0;
  try {
    const { count } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("store_id", storeId);
    return count ?? 0;
  } catch {
    return 0;
  }
}

/* -------------------------------------------------------------------------- */
/* Yönetici paneli                                                             */
/* -------------------------------------------------------------------------- */

export interface AdminStats {
  users: number;
  storesTotal: number;
  storesPending: number;
  storesActive: number;
  products: number;
  productsActive: number;
  orders: number;
  reportsOpen: number;
}

export async function getAdminStats(): Promise<AdminStats | null> {
  const supabase = await tryCreateClient();
  if (!supabase) return null;
  try {
    const [users, storesTotal, storesPending, storesActive, products, productsActive, orders, reportsOpen] =
      await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("stores").select("id", { count: "exact", head: true }),
        supabase.from("stores").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("stores").select("id", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase.from("reports").select("id", { count: "exact", head: true }).eq("status", "open"),
      ]);
    if (products.error) throw products.error;
    return {
      users: users.count ?? 0,
      storesTotal: storesTotal.count ?? 0,
      storesPending: storesPending.count ?? 0,
      storesActive: storesActive.count ?? 0,
      products: products.count ?? 0,
      productsActive: productsActive.count ?? 0,
      orders: orders.count ?? 0,
      reportsOpen: reportsOpen.count ?? 0,
    };
  } catch {
    return null;
  }
}

export async function getAllStores(status?: string): Promise<Store[]> {
  const supabase = await tryCreateClient();
  if (!supabase) return [];
  try {
    let query = supabase.from("stores").select("*").order("created_at", { ascending: false }).limit(200);
    if (status) query = query.eq("status", status);
    const { data } = await query;
    return (data ?? []) as Store[];
  } catch {
    return [];
  }
}

export async function getAllProducts(limit = 200): Promise<(Product & { stores: { name: string } | null })[]> {
  const supabase = await tryCreateClient();
  if (!supabase) return [];
  try {
    const { data } = await supabase
      .from("products")
      .select("*,stores(name)")
      .order("created_at", { ascending: false })
      .limit(limit);
    return (data ?? []) as (Product & { stores: { name: string } | null })[];
  } catch {
    return [];
  }
}

export async function getAllProfiles(): Promise<Profile[]> {
  const supabase = await tryCreateClient();
  if (!supabase) return [];
  try {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300);
    return (data ?? []) as Profile[];
  } catch {
    return [];
  }
}

export async function getReports(): Promise<Report[]> {
  const supabase = await tryCreateClient();
  if (!supabase) return [];
  try {
    const { data } = await supabase
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300);
    return (data ?? []) as Report[];
  } catch {
    return [];
  }
}

export async function getAllCategoriesWithCounts(): Promise<(Category & { product_count: number })[]> {
  const supabase = await tryCreateClient();
  if (!supabase) return [];
  try {
    const { data } = await supabase.from("categories").select("id,name,slug,created_at").order("name");
    const cats = (data ?? []) as Category[];
    const withCounts = await Promise.all(
      cats.map(async (cat) => {
        const { count } = await supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .eq("category_id", cat.id);
        return { ...cat, product_count: count ?? 0 };
      })
    );
    return withCounts;
  } catch {
    return [];
  }
}

/* -------------------------------------------------------------------------- */
/* Yardımcılar                                                                 */
/* -------------------------------------------------------------------------- */

/** Kategori adından otomatik slug (varsa çakışmayı ayıklar). */
export function categorySlug(name: string): string {
  return slugify(name) || "kategori";
}

export type { Product };
