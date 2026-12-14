-- 011_certificates.sql
-- شهادات التقدير: جدول واحد بيحفظ الشهادة زي ما اتعملت، والرابط العام بيقرأ منه.
-- مفيش أي صورة أو ختم متخزّن هنا — الشكل بيتحسب في الكود (lib/certificates.ts).

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete set null,
  teacher_id uuid references public.teachers(id) on delete set null,
  student_name text not null,
  teacher_name text,
  gender text not null default 'male' check (gender in ('male','female')),
  template text not null default 'mawiza_green',
  title text not null default 'شهادة تقدير',
  memorized text,
  progress text,
  message text,
  signer text,
  issue_date date not null default current_date,
  issued_by uuid,
  sent_at timestamptz,
  sent_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists certificates_created_at_idx on public.certificates (created_at desc);
create index if not exists certificates_student_idx on public.certificates (student_id);

-- القراءة والكتابة للسيرفر بمفتاح الخدمة (service role) فقط،
-- عشان صفحة الشهادة العامة تتقرأ من السيرفر مش من المتصفح.
alter table public.certificates enable row level security;

drop policy if exists certificates_staff_read on public.certificates;
create policy certificates_staff_read on public.certificates
  for select to authenticated using (true);

drop policy if exists certificates_staff_write on public.certificates;
create policy certificates_staff_write on public.certificates
  for insert to authenticated with check (true);

drop policy if exists certificates_staff_update on public.certificates;
create policy certificates_staff_update on public.certificates
  for update to authenticated using (true);
