-- رابط الحلقة الثابت لكل موعد (بدل غرفة اللايف اللي كانت بتتولّد من id الموعد)
alter table public.schedule_entries
  add column if not exists meeting_url text;
