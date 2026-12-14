-- Enormous Brain publication review, isolated eb_review_* tables.
-- Apply only after confirming the target project and checking existing schemas.
begin;
create table public.eb_review_versions (
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  version text not null check (version ~ '^[0-9]+(\.[0-9]+)*$'),
  discussion_open boolean not null default false,
  primary key (slug,version)
);
create table public.eb_review_blocks (
  slug text not null, version text not null,
  block_id text not null check(length(block_id) between 1 and 180),
  section_id text not null, passage text not null check(length(passage) between 1 and 20000),
  primary key(slug,version,block_id),
  foreign key(slug,version) references public.eb_review_versions(slug,version) on delete restrict
);
create table public.eb_review_editors (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table public.eb_review_profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null check(length(btrim(display_name)) between 2 and 80),
  expertise text not null default '' check(length(expertise)<=120),
  affiliation text not null default '' check(length(affiliation)<=120),
  bio text not null default '' check(length(bio)<=500),
  adult_attested boolean not null check(adult_attested),
  rules_accepted boolean not null check(rules_accepted),
  moderation text not null default 'pending' check(moderation in ('pending','published','rejected')),
  created_at timestamptz not null default now()
);
create table public.eb_review_threads (
  id uuid primary key default gen_random_uuid(),
  slug text not null, version text not null,
  block_id text,
  author_id uuid not null default auth.uid() references public.eb_review_profiles(user_id) on delete cascade,
  kind text not null check(kind in ('discussion','annotation','proposal')),
  start_offset integer, end_offset integer, quote text, prefix text, suffix text,
  body text not null check(length(btrim(body)) between 2 and 4000),
  replacement text,
  moderation text not null default 'pending' check(moderation in ('pending','published','rejected','withdrawn')),
  decision text not null default 'open' check(decision in ('open','accepted','declined','deferred','resolved')),
  decision_note text not null default '' check(length(decision_note)<=2000),
  decision_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key(slug,version) references public.eb_review_versions(slug,version) on delete restrict,
  foreign key(slug,version,block_id) references public.eb_review_blocks(slug,version,block_id) on delete restrict,
  check((kind='discussion' and quote is null and start_offset is null and end_offset is null and prefix is null and suffix is null and replacement is null)
    or (kind in ('annotation','proposal') and block_id is not null and quote is not null and length(quote) between 1 and 2400 and start_offset is not null and start_offset>=0 and end_offset is not null and end_offset>start_offset and end_offset-start_offset=length(quote) and prefix is not null and suffix is not null and length(prefix)<=80 and length(suffix)<=80 and ((kind='annotation' and replacement is null) or (kind='proposal' and replacement is not null and length(btrim(replacement)) between 1 and 4000)))),
  check(decision='open' or moderation='published'),
  check(decision not in ('accepted','declined','deferred') or kind='proposal'),
  check(decision='open' or length(btrim(decision_note))>0)
);
create table public.eb_review_replies (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.eb_review_threads(id) on delete cascade,
  author_id uuid not null default auth.uid() references public.eb_review_profiles(user_id) on delete cascade,
  body text not null check(length(btrim(body)) between 2 and 4000),
  moderation text not null default 'pending' check(moderation in ('pending','published','rejected','withdrawn')),
  created_at timestamptz not null default now()
);
create index eb_review_threads_version_idx on public.eb_review_threads(slug,version,created_at);
create index eb_review_threads_author_idx on public.eb_review_threads(author_id,created_at);
create index eb_review_replies_thread_idx on public.eb_review_replies(thread_id,created_at);
create index eb_review_replies_author_idx on public.eb_review_replies(author_id,created_at);

-- No implicit access, no service key in the browser, no public write grants.
revoke all on public.eb_review_versions,public.eb_review_blocks,public.eb_review_editors,public.eb_review_profiles,public.eb_review_threads,public.eb_review_replies from public,anon,authenticated;
grant select on public.eb_review_versions,public.eb_review_blocks,public.eb_review_profiles,public.eb_review_threads,public.eb_review_replies to anon,authenticated;
grant select on public.eb_review_editors to authenticated;
grant insert(display_name,expertise,affiliation,bio,adult_attested,rules_accepted) on public.eb_review_profiles to authenticated;
grant update(display_name,expertise,affiliation,bio,moderation) on public.eb_review_profiles to authenticated;
grant insert(slug,version,block_id,kind,start_offset,end_offset,quote,prefix,suffix,body,replacement) on public.eb_review_threads to authenticated;
grant update(moderation,decision,decision_note) on public.eb_review_threads to authenticated;
grant insert(thread_id,body) on public.eb_review_replies to authenticated;
grant update(moderation) on public.eb_review_replies to authenticated;

alter table public.eb_review_versions enable row level security;
alter table public.eb_review_blocks enable row level security;
alter table public.eb_review_editors enable row level security;
alter table public.eb_review_profiles enable row level security;
alter table public.eb_review_threads enable row level security;
alter table public.eb_review_replies enable row level security;
create policy eb_versions_read on public.eb_review_versions for select to anon,authenticated using (true);
create policy eb_blocks_read on public.eb_review_blocks for select to anon,authenticated using (true);
create policy eb_editor_self on public.eb_review_editors for select to authenticated using (user_id=(select auth.uid()));
create policy eb_profile_public on public.eb_review_profiles for select to anon,authenticated using (moderation='published');
create policy eb_profile_private on public.eb_review_profiles for select to authenticated using (user_id=(select auth.uid()) or exists(select 1 from public.eb_review_editors where user_id=(select auth.uid())));
create policy eb_profile_create on public.eb_review_profiles for insert to authenticated with check (user_id=(select auth.uid()) and moderation='pending' and coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false and adult_attested and rules_accepted);
create policy eb_profile_edit on public.eb_review_profiles for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()) and moderation='pending');
create policy eb_profile_moderate on public.eb_review_profiles for update to authenticated using (exists(select 1 from public.eb_review_editors where user_id=(select auth.uid()))) with check (exists(select 1 from public.eb_review_editors where user_id=(select auth.uid())));

create policy eb_thread_public on public.eb_review_threads for select to anon,authenticated using (moderation='published');
create policy eb_thread_private on public.eb_review_threads for select to authenticated using (author_id=(select auth.uid()) or exists(select 1 from public.eb_review_editors where user_id=(select auth.uid())));
create policy eb_thread_create on public.eb_review_threads for insert to authenticated with check (
 author_id=(select auth.uid()) and moderation='pending' and decision='open'
 and coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false
 and exists(select 1 from public.eb_review_profiles p where p.user_id=(select auth.uid()) and p.moderation in ('pending','published'))
 and exists(select 1 from public.eb_review_versions v where v.slug=eb_review_threads.slug and v.version=eb_review_threads.version and v.discussion_open)
);
create policy eb_thread_moderate on public.eb_review_threads for update to authenticated using (exists(select 1 from public.eb_review_editors where user_id=(select auth.uid()))) with check (exists(select 1 from public.eb_review_editors where user_id=(select auth.uid())));
create policy eb_reply_public on public.eb_review_replies for select to anon,authenticated using (moderation='published' and exists(select 1 from public.eb_review_threads t where t.id=thread_id and t.moderation='published'));
create policy eb_reply_private on public.eb_review_replies for select to authenticated using (author_id=(select auth.uid()) or exists(select 1 from public.eb_review_editors where user_id=(select auth.uid())));
create policy eb_reply_create on public.eb_review_replies for insert to authenticated with check (
 author_id=(select auth.uid()) and moderation='pending'
 and coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false
 and exists(select 1 from public.eb_review_profiles p where p.user_id=(select auth.uid()) and p.moderation in ('pending','published'))
 and exists(select 1 from public.eb_review_threads t join public.eb_review_versions v on v.slug=t.slug and v.version=t.version where t.id=thread_id and t.moderation='published' and v.discussion_open)
);
create policy eb_reply_moderate on public.eb_review_replies for update to authenticated using (exists(select 1 from public.eb_review_editors where user_id=(select auth.uid()))) with check (exists(select 1 from public.eb_review_editors where user_id=(select auth.uid())));

-- Invoker triggers; never elevate a contributor or expose private data.
create function public.eb_review_profile_guard() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.display_name is distinct from old.display_name or new.expertise is distinct from old.expertise or new.affiliation is distinct from old.affiliation or new.bio is distinct from old.bio then
   if exists(select 1 from public.eb_review_editors where user_id=(select auth.uid())) and new.user_id<>(select auth.uid()) then
     raise exception 'Editors may moderate but not rewrite someone else''s profile';
   end if;
   new.moderation:='pending';
 end if;
 if new.moderation is distinct from old.moderation and new.moderation<>'pending' and not exists(select 1 from public.eb_review_editors where user_id=(select auth.uid())) then raise exception 'Editor required'; end if;
 return new;
end $$;
create trigger eb_review_profile_guard before update on public.eb_review_profiles for each row execute function public.eb_review_profile_guard();

create function public.eb_review_thread_guard() returns trigger language plpgsql security invoker set search_path='' as $$
declare passage_text text;
begin
 if tg_op='INSERT' then
   perform pg_advisory_xact_lock(hashtextextended(new.author_id::text, 917));
   if (select count(*) from public.eb_review_threads where author_id=new.author_id and created_at>now()-interval '1 hour')>=10 then raise exception 'Submission limit reached; try again later'; end if;
   if new.kind<>'discussion' then
     select passage into passage_text from public.eb_review_blocks where slug=new.slug and version=new.version and block_id=new.block_id;
     if passage_text is null or new.end_offset>length(passage_text) or substring(passage_text from new.start_offset+1 for new.end_offset-new.start_offset) is distinct from new.quote or right(left(passage_text,new.start_offset),80) is distinct from new.prefix or left(substring(passage_text from new.end_offset+1),80) is distinct from new.suffix then
       raise exception 'Passage changed or invalid. Select the text again.';
     end if;
   end if;
 else
   if new.moderation='published' and not exists(select 1 from public.eb_review_profiles p where p.user_id=new.author_id and p.moderation='published') then raise exception 'Approve contributor profile first'; end if;
   if new.decision is distinct from old.decision or new.decision_note is distinct from old.decision_note then new.decision_at:=now(); end if;
 end if;
 return new;
end $$;
create trigger eb_review_thread_guard before insert or update on public.eb_review_threads for each row execute function public.eb_review_thread_guard();

create function public.eb_review_reply_guard() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if tg_op='INSERT' then
   perform pg_advisory_xact_lock(hashtextextended(new.author_id::text, 918));
   if (select count(*) from public.eb_review_replies where author_id=new.author_id and created_at>now()-interval '1 hour')>=30 then raise exception 'Reply limit reached; try again later'; end if;
 else
   if new.moderation='published' and (not exists(select 1 from public.eb_review_profiles p where p.user_id=new.author_id and p.moderation='published') or not exists(select 1 from public.eb_review_threads t where t.id=new.thread_id and t.moderation='published')) then raise exception 'Approve contributor and parent thread first'; end if;
 end if;
 return new;
end $$;
create trigger eb_review_reply_guard before insert or update on public.eb_review_replies for each row execute function public.eb_review_reply_guard();
revoke execute on function public.eb_review_profile_guard(),public.eb_review_thread_guard(),public.eb_review_reply_guard() from public,anon,authenticated;
commit;
