insert into public.platforms (id, name)
values
  ('pc', 'PC'),
  ('playstation', 'PlayStation'),
  ('xbox', 'Xbox'),
  ('nintendo-switch', 'Nintendo Switch'),
  ('mobile', 'Mobile')
on conflict (id) do update
set name = excluded.name;
