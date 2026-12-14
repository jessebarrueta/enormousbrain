-- Run on a staging Supabase database after applying publication-review.sql.
-- Synthetic test accounts and rows are rolled back. Inspect existing auth triggers first.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at)
values ('10000000-0000-4000-8000-000000000001','authenticated','authenticated','review-test-author@example.invalid',now(),now(),now()),
       ('10000000-0000-4000-8000-000000000002','authenticated','authenticated','review-test-editor@example.invalid',now(),now(),now()),
       ('10000000-0000-4000-8000-000000000003','authenticated','authenticated','review-test-reader@example.invalid',now(),now(),now());
insert into public.eb_review_editors(user_id) values ('10000000-0000-4000-8000-000000000002');
insert into public.eb_review_versions values ('review-smoke-test','1.0',true),('review-smoke-test','0.1',false);
insert into public.eb_review_blocks values ('review-smoke-test','1.0','b1','section-one','A 🧪 test & text.');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","email":"review-test-author@example.invalid","is_anonymous":false}',true);
insert into public.eb_review_profiles(display_name,adult_attested,rules_accepted) values ('Synthetic author',true,true);
insert into public.eb_review_threads(slug,version,block_id,kind,start_offset,end_offset,quote,prefix,suffix,body,replacement)
values ('review-smoke-test','1.0','b1','proposal',2,3,'🧪','A ',' test & text.','Test rationale','experiment');
do $$
declare n integer;
begin
  update public.eb_review_threads set moderation='published' where slug='review-smoke-test';
  get diagnostics n=row_count; if n<>0 then raise exception 'Contributor published their own thread'; end if;
  begin
    insert into public.eb_review_threads(slug,version,block_id,kind,start_offset,end_offset,quote,prefix,suffix,body)
    values ('review-smoke-test','1.0','b1','annotation',2,3,'X','A ',' test & text.','Invalid anchor');
    raise exception 'BAD_ANCHOR_ACCEPTED';
  exception when raise_exception then if sqlerrm='BAD_ANCHOR_ACCEPTED' then raise; end if; end;
  begin
    insert into public.eb_review_threads(slug,version,kind,body) values ('review-smoke-test','0.1','discussion','Closed version');
    raise exception 'CLOSED_VERSION_ACCEPTED';
  exception when insufficient_privilege then null; end;
  if (select count(*) from public.eb_review_threads where slug='review-smoke-test')<>1 then raise exception 'Author must see their pending contribution'; end if;
end $$;
reset role;
set local role anon;
do $$ begin
 if exists(select 1 from public.eb_review_threads where slug='review-smoke-test') then raise exception 'Pending thread leaked to anonymous reader'; end if;
 if exists(select 1 from public.eb_review_profiles where display_name='Synthetic author') then raise exception 'Pending profile leaked'; end if;
 if has_table_privilege('anon','public.eb_review_threads','INSERT') then raise exception 'Anonymous write privilege'; end if;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated","email":"review-test-reader@example.invalid","is_anonymous":false}',true);
do $$ begin if exists(select 1 from public.eb_review_threads where slug='review-smoke-test') then raise exception 'Pending thread leaked to another contributor'; end if; end $$;
insert into public.eb_review_profiles(display_name,adult_attested,rules_accepted) values ('Synthetic reader',true,true);
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated","email":"review-test-editor@example.invalid","is_anonymous":false}',true);
update public.eb_review_profiles set moderation='published' where display_name in ('Synthetic author','Synthetic reader');
update public.eb_review_threads set moderation='published',decision='accepted',decision_note='Approved for next revision' where slug='review-smoke-test';
do $$ begin if not exists(select 1 from public.eb_review_threads where slug='review-smoke-test' and moderation='published' and decision='accepted' and decision_at is not null) then raise exception 'Editorial decision not recorded'; end if; end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated","email":"review-test-reader@example.invalid","is_anonymous":false}',true);
insert into public.eb_review_replies(thread_id,body) select id,'Synthetic reply' from public.eb_review_threads where slug='review-smoke-test';
reset role;
set local role anon;
do $$ begin
 if not exists(select 1 from public.eb_review_threads where slug='review-smoke-test' and decision='accepted') then raise exception 'Approved contribution not visible'; end if;
 if exists(select 1 from public.eb_review_replies where body='Synthetic reply') then raise exception 'Pending reply leaked'; end if;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated","email":"review-test-editor@example.invalid","is_anonymous":false}',true);
update public.eb_review_replies set moderation='published' where body='Synthetic reply';
reset role;
set local role anon;
do $$ begin if not exists(select 1 from public.eb_review_replies where body='Synthetic reply') then raise exception 'Approved reply not visible'; end if; end $$;
reset role;
rollback;
