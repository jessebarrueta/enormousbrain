import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { getNarration, durationLabel } from './publication-narration.mjs';
export function renderMarkdown(md, { review = false } = {}) {
  const escape = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  const inline = s => escape(s).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,'<a href="$2" rel="noopener noreferrer">$1</a>').replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>").replace(/\*([^*\n]+)\*/g,"<em>$1</em>").replace(/`([^`\n]+)`/g,"<code>$1</code>");
  const slug = s => s.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const lines=md.replace(/\r\n/g,"\n").split("\n"), out=[], toc=[], ids=new Set(), blocks=[];
  let section="introduction", ordinal=0;
  const plain=html=>html.replace(/<[^>]*>/g,"").replace(/&(amp|lt|gt|quot|#39);/g,(_,v)=>({"amp":"&","lt":"<","gt":">","quot":'"',"#39":"'"}[v]));
  function blockAttrs(html,heading=false){ if(!review)return ""; const passage=plain(html); if(!passage.trim())return ""; const block_id=section+"--"+(heading?"heading":("b"+(++ordinal))); blocks.push({block_id,section_id:section,passage}); return ` id="${block_id}" data-review-block="${block_id}" data-review-section="${section}"`; }
  const block=(tag,html,extra="")=>`<${tag}${extra}${blockAttrs(html)}>${html}</${tag}>`;
  const kind=l=>!l.trim()?"blank":/^#{1,6} /.test(l)?"heading":/^---+$/.test(l.trim())?"rule":/^>/.test(l)?"quote":/^\|.*\|$/.test(l)?"table":/^(?:[-*+] |\d+\. )/.test(l)?"list":"paragraph";
  for(let i=0;i<lines.length;){
    const l=lines[i],k=kind(l);
    if(k==="blank"){i++;continue;}
    if(k==="heading"){const [,hash,title]=l.match(/^(#{1,6}) (.*)$/);let id=slug(title),base=id,n=2;while(ids.has(id))id=base+"-"+n++;ids.add(id);const level=hash.length; if(level===2||level===3){toc.push({id,title,level});section=id;ordinal=0;}const headingAttrs=(level===2||level===3)?blockAttrs(inline(title),true).replace(/ id="[^"]+"/,""):"";out.push(`<h${level} id="${id}"${headingAttrs}>${inline(title)}${level>1?` <a class="section-anchor" href="#${id}" aria-label="Link to ${escape(title)}">#</a>`:""}</h${level}>`);i++;continue;}
    if(k==="rule"){out.push("<hr>");i++;continue;}
    if(k==="quote"){let a=[];while(i<lines.length&&kind(lines[i])==="quote")a.push(lines[i++].replace(/^> ?/,""));out.push("<blockquote>"+a.join("\n").split(/\n\s*\n/).map(p=>block("p",inline(p).replace(/\n/g,"<br>"))).join("")+"</blockquote>");continue;}
    if(k==="table"){let a=[];while(i<lines.length&&kind(lines[i])==="table")a.push(lines[i++].slice(1,-1).split("|").map(s=>s.trim()));if(a.length<2||!a[1].every(x=>/^:?-+:?$/.test(x)))throw Error("Unsupported table");const cells=(row,tag)=>"<tr>"+row.map(x=>block(tag,inline(x),tag==="th"?' scope="col"':"")).join("")+"</tr>";out.push('<div class="table-scroll" tabindex="0" role="region" aria-label="Scrollable table"><table><thead>'+cells(a[0],"th")+"</thead><tbody>"+a.slice(2).map(x=>cells(x,"td")).join("")+"</tbody></table></div>");continue;}
    if(k==="list"){const ordered=/^\d+\. /.test(l),tag=ordered?"ol":"ul";let a=[];while(i<lines.length&&kind(lines[i])==="list"&&/^\d+\. /.test(lines[i])===ordered)a.push(lines[i++].replace(/^(?:[-*+] |\d+\. )/,""));out.push(`<${tag}>`+a.map(x=>block("li",inline(x))).join("")+`</${tag}>`);continue;}
    let a=[];while(i<lines.length&&kind(lines[i])==="paragraph")a.push(lines[i++]);out.push(block("p",a.map((x,j)=>inline(x.trimEnd())+(j<a.length-1?(x.endsWith("  ")?"<br>":" "):"")).join("")));
  }
  return {html:out.join("\n"),toc,blocks};
}
export function generatePublications({catalog,read,write,copySource,readAsset=()=>null,copyAudio=()=>{}}){
  const e=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  const base="https://enormousbrain.com";
  const root="/publications/";
  const defaultCover = {
    image: '/img/social/publications-20261214-v2.png',
    alt: 'Publications by Jesse Barrueta. A stack of colorful books from Enormous Brain.',
  };
  function page(title, description, url, body, article) {
    const preview = article?.preview;
    const cover = preview?.image ? preview : defaultCover;
    const image = base + cover.image;
    const socialTitle = article ? title : "Publications by Jesse Barrueta";
    const summary = preview?.description || description;
    const alt = cover.alt || title;
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)} | Enormous Brain</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="${e(base+url)}">
<meta property="og:type" content="${article ? 'article' : 'website'}">
<meta property="og:site_name" content="Enormous Brain">
<meta property="og:title" content="${e(socialTitle)}">
<meta property="og:description" content="${e(summary)}">
<meta property="og:url" content="${e(base+url)}">
<meta property="og:image" content="${e(image)}">
<meta property="og:image:secure_url" content="${e(image)}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${e(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${e(socialTitle)}">
<meta name="twitter:description" content="${e(summary)}">
<meta name="twitter:image" content="${e(image)}">
<meta name="twitter:image:alt" content="${e(alt)}">
<meta name="theme-color" content="#f6f5f0"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/css/eb-brand.css?v=2"><link rel="stylesheet" href="/css/publications.css"></head><body>
<a class="skip" href="#content">Skip to content</a><header class="eb-header"><div class="eb-header-row"><a class="eb-brand" href="/" aria-label="Enormous Brain home"><span class="eb-brand-mark" aria-hidden="true"></span><span class="eb-wordmark"><strong>enormous brain</strong><small>Jesse Barrueta</small></span></a><nav class="eb-local-nav" aria-label="Site navigation"><a href="/#Selected-Work">Projects</a><a href="/publications/" aria-current="location">Publications</a><a href="/resources/">Resources</a><a href="/#Contact">Say hello</a></nav></div></header>
${body}
<footer class="publication-footer"><a href="/">Enormous Brain</a> · <a href="/publications/">Publications</a> · Jesse Barrueta</footer></body></html>`;
  }
  const slugs=new Set(), latestNarrations=new Map();
  for(const item of catalog){
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)||slugs.has(item.slug)||!["discussion","publication"].includes(item.mode))throw Error("Invalid publication metadata");
    slugs.add(item.slug);
    if(!item.versions.some(v=>v.version===item.latest))throw Error("Latest version missing");
    const path=root+item.slug+"/";
    for(const v of item.versions){
      if(!/^\d+(?:\.\d+)*$/.test(v.version)||v.source!==v.version+".md")throw Error("Invalid source or version");
      const md=read(item.slug+"/"+v.source);
      const rendered=renderMarkdown(md,{review:item.mode==="discussion"});
      if(!rendered.html.startsWith("<h1")||!rendered.toc.length)throw Error("Invalid document");
      copySource(item.slug+"/"+v.source,md);
      const versionPath=path+v.version+"/";
      const narration = getNarration({slug:item.slug,version:v.version,markdown:md,readAsset});
      if (narration) {
        copyAudio(narration.file, narration.bytes);
        if (v.version===item.latest) latestNarrations.set(item.slug,narration);
      }
      const audioUrl = narration ? root+narration.file : "";
      const player = narration ? `<section class="publication-narration" id="read-aloud" aria-label="Read aloud"><div class="narration-heading"><strong>Read aloud</strong><span>AI narration · ${e(durationLabel(narration.durationSeconds))} · v${e(v.version)}</span></div><audio controls preload="none" aria-label="Listen to ${e(item.title)}, version ${e(v.version)}" src="${e(audioUrl)}"><a href="${e(audioUrl)}">Listen to MP3</a></audio><a href="${e(audioUrl)}" download="${e(item.slug+'-v'+v.version+'.mp3')}">Download MP3</a></section>` : "";
      const versionLinks=item.versions.map(x=>`<a href="${path+x.version}/"${x.version===v.version?' aria-current="page"':""}>v${e(x.version)}</a>`).join(" ");
      const toc=rendered.toc.map(x=>`<li class="level-${x.level}"><a href="#${x.id}">${e(x.title)}</a></li>`).join("");
      const reviewing=item.mode==="discussion";
      if(reviewing)write(item.slug+"/"+v.version+"/review-blocks.json",JSON.stringify({slug:item.slug,version:v.version,discussion_open:true,blocks:rendered.blocks},null,2)+"\n");
      const toolbar=reviewing?`<section class="review-toolbar" id="review-root" data-slug="${e(item.slug)}" data-version="${e(v.version)}" aria-label="Publication review"><div><strong>Help me think through this.</strong><p>Select a passage to annotate it or propose a revision.</p></div><div class="review-actions"><button type="button" data-review-action="open">Discuss</button><button type="button" data-review-action="annotate" disabled>Annotate selection</button><button type="button" data-review-action="propose" disabled>Suggest an edit</button></div><p class="review-selection" id="review-selection" role="status" aria-live="polite"></p><noscript>Enable JavaScript to use passage selection, or email the author below.</noscript></section><script type="module" src="/js/publication-review.js"></script>`:"";
      const discussion=reviewing?`<aside class="discussion-note" aria-label="Discussion invitation"><p class="status">Open for discussion</p><h2>Help me think through this.</h2><p>We welcome evidence, counterexamples, critique, and suggested wording. Include the version and section or passage in your message. Please do not share identifiable information or private conversations involving children.</p><p><a class="publication-button" href="mailto:jesse@enormousbrain.com?subject=${encodeURIComponent(item.title+" v"+v.version+" — feedback")}">Send feedback or suggest an edit</a></p><small>Use the discussion controls above to participate; email remains available if collaborative review is unavailable.</small></aside>`:"";
      const body=`<main class="publication-layout" id="content"><div class="publication-rail"><a class="back" href="${root}">← All publications</a><p class="eyebrow">Contents</p><nav aria-label="Document contents"><ol>${toc}</ol></nav></div><article class="publication-article"><div class="publication-meta"><span>${item.mode==="discussion"?"Open for discussion":"Publication"}</span><span>Version ${e(v.version)}</span><span>${e(v.status||"Published")}</span></div><div class="version-nav"><span>Available versions:</span> ${versionLinks} · <a href="${path+v.source}" download>Download Markdown</a>${v.version!==item.latest?` · <a href="${path}">Latest version</a>`:""}</div>${player}${toolbar}<div class="publication-text" id="publication-text">${rendered.html}</div>${discussion}</article></main>`;
      const html=page(item.title+" (v"+v.version+")",item.description,versionPath,body,item);
      write(item.slug+"/"+v.version+"/index.html",html);
      if(v.version===item.latest)write(item.slug+"/index.html",html);
    }
  }
  const cards=catalog.map(item=>{const v=item.versions.find(x=>x.version===item.latest);return `<article class="publication-card"><p class="eyebrow">${item.mode==="discussion"?"Open for discussion":"Publication"}</p><h2><a href="${root+item.slug}/">${e(item.subtitle||item.title)}</a></h2>${item.subtitle?`<p class="publication-subtitle">${e(item.title)}</p>`:""}<p>${e(item.description)}</p><p class="publication-byline">${e(item.author)} · Version ${e(v.version)} · <time datetime="${e(v.date)}">${e(v.date)}</time></p><a class="read-link" href="${root+item.slug}/">Read publication →</a>${latestNarrations.has(item.slug)?` <a class="listen-link" href="${root+item.slug}/#read-aloud">Listen · ${e(durationLabel(latestNarrations.get(item.slug).durationSeconds))}</a>`:""}</article>`;}).join("");
  write("index.html",page("Publications","Essays and open research by Jesse Barrueta on AI, design, synthetic voices and the robots we invite into our lives.",root,`<main id="content" class="publication-index"><p class="eyebrow">Research &amp; writing</p><h1>Publications<span class="accent">.</span></h1><p class="index-lede">Sometimes I have an idea to share. Sometimes I'd like help thinking it through.</p><div class="publication-list">${cards}</div></main>`));
}
export function buildPublications(root, output) {
  const catalog = JSON.parse(readFileSync(join(root,'publications/catalog.json'),'utf8'));
  const write = (path, data) => { const dest=join(output,'publications',path); mkdirSync(dirname(dest),{recursive:true}); writeFileSync(dest,data,'utf8'); };
  const readAsset = path => {
    const source = join(root,'publications',path);
    return existsSync(source) ? readFileSync(source) : null;
  };
  generatePublications({catalog,read:path=>readFileSync(join(root,'publications',path),'utf8'),write,copySource:write,readAsset,copyAudio:write});
  const url=process.env.PUBLICATION_REVIEW_SUPABASE_URL||"",key=process.env.PUBLICATION_REVIEW_SUPABASE_KEY||"";
  const enabled=process.env.PUBLICATION_REVIEW_ENABLED==="true"&&/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)&&/^sb_publishable_[A-Za-z0-9_-]+$/.test(key);
  if(process.env.PUBLICATION_REVIEW_ENABLED==="true"&&!enabled)throw new Error("Review requires a Supabase project URL and a public publishable key; never use a secret key.");
  write("review-config.json",JSON.stringify(enabled?{enabled:true,url,key}:{enabled:false})+"\n");
}

