-- 0002: sample drop-off points for testing, and the private photo bucket.

-- ---------------------------------------------------------------------------
-- Photo bucket (private). Files live at <giver id>/<random>.jpg
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('donation-photos', 'donation-photos', false, 5242880, array['image/jpeg'])
on conflict (id) do nothing;

create policy "givers upload own photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'donation-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "givers read own photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'donation-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "staff and admins read pledged photos" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'donation-photos'
    and (
      public.is_admin()
      or exists (
        select 1 from public.donations d
        where d.photo_path = storage.objects.name and public.is_staff_of(d.institution_id)
      )
    )
  );

-- ---------------------------------------------------------------------------
-- Sample institutions (clearly fictional names, approved so they show up)
-- ---------------------------------------------------------------------------
with inst as (
  insert into institutions (name, type, area, address, hours, contact_name, contact_phone, status, accepting)
  values
    ('Sample: Karibu Community Church', 'church', 'Kilimani',
     'Ngong Road, Nairobi', 'Mon–Sat, 9am–5pm', 'Test Contact', '+254700000001', 'approved', true),
    ('Sample: Campus Welfare Office', 'campus', 'Parklands',
     'University Way, Nairobi', 'Mon–Fri, 8am–4pm', 'Test Contact', '+254700000002', 'approved', true),
    ('Sample: Umoja Women''s Chama', 'chama', 'Umoja',
     'Umoja Estate, Nairobi', 'Sat, 10am–2pm', 'Test Contact', '+254700000003', 'approved', true)
  returning id, name
)
insert into needs (institution_id, category, note)
select id, c.category::item_category, c.note
from inst
join (values
  ('Sample: Karibu Community Church', 'clothes',     'Warm clothes for children, sizes 4–12'),
  ('Sample: Karibu Community Church', 'food',        'Maize flour, rice, cooking oil'),
  ('Sample: Campus Welfare Office',   'books',       'Textbooks and stationery'),
  ('Sample: Campus Welfare Office',   'toiletries',  'Sanitary pads, soap, toothpaste'),
  ('Sample: Umoja Women''s Chama',    'bedding',     'Blankets and bedsheets'),
  ('Sample: Umoja Women''s Chama',    'clothes',     null)
) as c(inst_name, category, note) on c.inst_name = inst.name;
