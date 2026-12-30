-- ============================================================
-- บ้านของถ้วยฟู (Tuayfu Life) — Supabase Schema + Realtime
-- วิธีใช้: คัดลอกทั้งหมดไปวางใน Supabase Dashboard -> SQL Editor -> กด Run
-- ============================================================

create table if not exists public.tuayfu_homes (
  home_code text primary key check (char_length(home_code) >= 6),
  state jsonb not null,
  updated_by text not null default 'together',
  client_id text not null default '',
  revision bigint not null default 1,
  updated_at timestamptz not null default now()
);

-- อัปเดต updated_at อัตโนมัติทุกครั้งที่มีการแก้ไข
create or replace function public.touch_tuayfu_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_tuayfu_updated_at on public.tuayfu_homes;
create trigger trg_tuayfu_updated_at
before update on public.tuayfu_homes
for each row execute function public.touch_tuayfu_updated_at();

-- ให้สิทธิ์ role anon และ authenticated เข้าถึง schema public และตาราง tuayfu_homes
-- (จำเป็นต้องมีคู่กับ RLS มิฉะนั้นจะขึ้น error "permission denied for table tuayfu_homes")
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update on table public.tuayfu_homes to anon, authenticated;
grant all on table public.tuayfu_homes to service_role;

-- เปิด Row Level Security (RLS)
alter table public.tuayfu_homes enable row level security;

-- อนุญาตให้อ่านและบันทึกเฉพาะเมื่อรู้รหัสบ้าน (home_code ยาวอย่างน้อย 6 ตัวอักษร)
-- แนะนำให้ตั้ง VITE_TUAYFU_HOME_CODE เป็นรหัสลับที่รู้กันแค่พี่พีกับแบม
drop policy if exists "Allow read by home_code" on public.tuayfu_homes;
create policy "Allow read by home_code"
  on public.tuayfu_homes
  for select
  to anon, authenticated
  using (char_length(home_code) >= 6);

drop policy if exists "Allow insert by home_code" on public.tuayfu_homes;
create policy "Allow insert by home_code"
  on public.tuayfu_homes
  for insert
  to anon, authenticated
  with check (char_length(home_code) >= 6);

drop policy if exists "Allow update by home_code" on public.tuayfu_homes;
create policy "Allow update by home_code"
  on public.tuayfu_homes
  for update
  to anon, authenticated
  using (char_length(home_code) >= 6)
  with check (char_length(home_code) >= 6);

-- เปิด Supabase Realtime เพื่อให้มือถือ 2 เครื่องอัปเดตสดทันทีที่อีกคนดูแลถ้วยฟู
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'tuayfu_homes'
  ) then
    alter publication supabase_realtime add table public.tuayfu_homes;
  end if;
end $$;
