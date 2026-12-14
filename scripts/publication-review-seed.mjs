// Generate a transaction that seeds immutable review passages from the same renderer as the website.
// Usage: node scripts/publication-review-seed.mjs > review-seed.sql
import {readFileSync} from 'node:fs';
import {renderMarkdown} from './build-publications.mjs';
const root=new URL('../publications/',import.meta.url);
const catalog=JSON.parse(readFileSync(new URL('catalog.json',root),'utf8'));
const sql=s=>"'"+String(s).replaceAll("'","''")+"'";
const tuple=values=>'('+values.map(sql).join(',')+')';
const lines=['begin;','set local standard_conforming_strings=on;','create temp table eb_review_seed_blocks (slug text, version text, block_id text, section_id text, passage text, primary key(slug,version,block_id)) on commit drop;'];
for(const item of catalog){
  for(const version of item.versions){
    const open=item.mode==='discussion';
    lines.push('insert into public.eb_review_versions(slug,version,discussion_open) values ('+sql(item.slug)+','+sql(version.version)+','+(open?'true':'false')+') on conflict(slug,version) do update set discussion_open=excluded.discussion_open;');
    if(!open)continue;
    const md=readFileSync(new URL(item.slug+'/'+version.source,root),'utf8');
    const rendered=renderMarkdown(md,{review:true});
    const values=rendered.blocks.map(b=>tuple([item.slug,version.version,b.block_id,b.section_id,b.passage]));
    if(values.length)lines.push('insert into eb_review_seed_blocks(slug,version,block_id,section_id,passage) values\n'+values.join(',\n')+';');
  }
}
lines.push("do $$ begin if exists(select 1 from eb_review_seed_blocks s join public.eb_review_blocks b using(slug,version,block_id) where b.passage is distinct from s.passage or b.section_id is distinct from s.section_id) then raise exception 'Published passage changed; create a new revision rather than overwriting anchors'; end if; if exists(select 1 from public.eb_review_blocks b join public.eb_review_versions v using(slug,version) where v.discussion_open and not exists(select 1 from eb_review_seed_blocks s where (s.slug,s.version,s.block_id)=(b.slug,b.version,b.block_id))) then raise exception 'Published anchor removed; retain the immutable version'; end if; end $$;");
lines.push('insert into public.eb_review_blocks(slug,version,block_id,section_id,passage) select slug,version,block_id,section_id,passage from eb_review_seed_blocks on conflict(slug,version,block_id) do nothing;','commit;');
console.log(lines.join('\n'));
