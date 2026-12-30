-- Data tersinkron untuk Nibble dan Tabbit (satu project Supabase, terpisah dari yang lain).
-- Satu dokumen per akun per aplikasi. Penggabungan dikerjakan aplikasi; database menjaga
-- siapa yang boleh membaca, urutan versi, dan cadangan harian.
create table public.dokumen (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  app text not null check (app in ('nibble', 'tabbit')),
  versi integer not null default 1 check (versi > 0),
  isi jsonb not null check (jsonb_typeof(isi) = 'object' and octet_length(isi::text) <= 3000000),
  kiriman text[] not null default '{}' check (cardinality(kiriman) <= 50), -- id kiriman terakhir, supaya kiriman ulang tidak dihitung dua kali
  diubah timestamptz not null default now(),
  primary key (user_id, app)
);
alter table public.dokumen enable row level security;
revoke all on public.dokumen from anon, authenticated;
grant select, insert, update on public.dokumen to authenticated;
create policy "baca milik sendiri" on public.dokumen for select to authenticated using (user_id = (select auth.uid()));
create policy "tambah milik sendiri" on public.dokumen for insert to authenticated with check (user_id = (select auth.uid()));
create policy "ubah milik sendiri" on public.dokumen for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Cadangan: keadaan sebelum perubahan pertama tiap hari, disimpan 7 hari. Tidak bisa dijangkau dari aplikasi.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table private.cadangan (
  user_id uuid not null, app text not null, tanggal date not null,
  versi integer not null, isi jsonb not null,
  primary key (user_id, app, tanggal),
  foreign key (user_id, app) references public.dokumen (user_id, app) on delete cascade
);
alter table private.cadangan enable row level security;
create function private.cadangkan() returns trigger
language plpgsql security definer set search_path = '' as $$
declare hari date := (now() at time zone 'Asia/Jakarta')::date;
begin
  insert into private.cadangan values (old.user_id, old.app, hari, old.versi, old.isi) on conflict do nothing;
  delete from private.cadangan c where c.user_id = old.user_id and c.app = old.app and c.tanggal < hari - 7;
  return new;
end $$;
revoke all on function private.cadangkan() from public, anon, authenticated;
create trigger cadangkan before update on public.dokumen for each row execute function private.cadangkan();

-- Simpan hanya kalau versinya masih sama dengan yang terakhir dibaca. 0 berarti belum ada data online.
-- Mengembalikan versi baru, atau null kalau perangkat lain sudah lebih dulu menyimpan.
create function public.simpan(p_app text, p_versi integer, p_isi jsonb, p_kiriman text) returns integer
language plpgsql security invoker set search_path = '' as $$
declare v integer;
begin
  if auth.uid() is null then raise exception 'belum_masuk'; end if;
  if p_kiriman is null or length(p_kiriman) not between 8 and 40 then raise exception 'kiriman_salah'; end if;
  if p_versi = 0 then
    insert into public.dokumen (app, isi, kiriman) values (p_app, p_isi, array[p_kiriman])
      on conflict do nothing returning versi into v;
  else
    update public.dokumen d set isi = p_isi, versi = d.versi + 1, diubah = now(),
        kiriman = (array[p_kiriman] || d.kiriman)[1:50]
      where d.user_id = auth.uid() and d.app = p_app and d.versi = p_versi returning d.versi into v;
  end if;
  return v;
end $$;
revoke all on function public.simpan(text, integer, jsonb, text) from public, anon;
grant execute on function public.simpan(text, integer, jsonb, text) to authenticated;

-- Hapus data online satu aplikasi. Akunnya ikut dihapus kalau tidak ada data aplikasi lain.
create function public.hapus_data(p_app text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'belum_masuk'; end if;
  delete from public.dokumen where user_id = u and app = p_app;
  if exists (select 1 from public.dokumen where user_id = u) then return false; end if;
  delete from auth.users where id = u;
  return true;
end $$;
revoke all on function public.hapus_data(text) from public, anon;
grant execute on function public.hapus_data(text) to authenticated;
