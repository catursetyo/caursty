-- Run as administrator in SQL Editor. Copy only the single snapshot cell.
-- Keep this private: historical author and voter UUIDs are included.
select json_build_object(
  'owner_id', (select id from auth.users where lower(email) = 'catursetyo26@gmail.com' and email_confirmed_at is not null),
  'entries', coalesce((select json_agg(e order by e.created_at) from public.guestbook_entries e), '[]'),
  'likes', coalesce((select json_agg(l order by l.created_at) from public.guestbook_likes l), '[]')
) as snapshot;

-- Run separately for comparison with importSnapshot.
select (select count(*) from public.guestbook_entries) as entries,
       (select count(*) from public.guestbook_entries where parent_id is not null) as replies,
       count(*) as likes, count(*) filter (where active) as active
from public.guestbook_likes;
