-- SHOPARA: mağaza başvuruları otomatik aktif olur.
-- Kullanıcı yalnızca kendi adına yeni ve aktif mağaza oluşturabilir.
-- Sonraki durum değişiklikleri mevcut yönetici korumasına tabidir.

drop policy if exists "owners create active stores automatically" on public.stores;
create policy "owners create active stores automatically"
  on public.stores
  for insert
  to authenticated
  with check (
    (select auth.uid()) = owner_id
    and status = 'active'
  );
