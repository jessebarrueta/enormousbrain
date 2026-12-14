import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
function renderMarkdown(md) {
  const escape = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  const inline = s => escape(s).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,'<a href="$2" rel="noopener noreferrer">$1</a>').replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>").replace(/\*([^*\n]+)\*/g,"<em>$1</em>").replace(/`([^`\n]+)`/g,"<code>$1</code>");
  const slug = s => s.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const lines=md.replace(/\r\n/g,"\n").split("\n"), out=[], toc=[], ids=new Set();
  const kind=l=>!l.trim()?"blank":/^#{1,6} /.test(l)?"heading":/^---+$/.test(l.trim())?"rule":/^>/.test(l)?"quote":/^\|.*\|$/.test(l)?"table":/^(?:[-*+] |\d+\. )/.test(l)?"list":"paragraph";
  for(let i=0;i<lines.length;){
    const l=lines[i],k=kind(l);
    if(k==="blank"){i++;continue;}
    if(k==="heading"){const [,hash,title]=l.match(/^(#{1,6}) (.*)$/);let id=slug(title),base=id,n=2;while(ids.has(id))id=base+"-"+n++;ids.add(id);const level=hash.length; if(level===2||level===3)toc.push({id,title,level});out.push(`<h${level} id="${id}">${inline(title)}${level>1?` <a class="section-anchor" href="#${id}" aria-label="Link to ${escape(title)}">#</a>`:""}</h${level}>`);i++;continue;}
    if(k==="rule"){out.push("<hr>");i++;continue;}
    if(k==="quote"){let a=[];while(i<lines.length&&kind(lines[i])==="quote")a.push(lines[i++].replace(/^> ?/,""));out.push("<blockquote>"+a.join("\n").split(/\n\s*\n/).map(p=>"<p>"+inline(p).replace(/\n/g,"<br>")+"</p>").join("")+"</blockquote>");continue;}
    if(k==="table"){let a=[];while(i<lines.length&&kind(lines[i])==="table")a.push(lines[i++].slice(1,-1).split("|").map(s=>s.trim()));if(a.length<2||!a[1].every(x=>/^:?-+:?$/.test(x)))throw Error("Unsupported table");const cells=(row,tag)=>"<tr>"+row.map(x=>`<${tag}${tag==="th"?' scope="col"':""}>${inline(x)}</${tag}>`).join("")+"</tr>";out.push('<div class="table-scroll" tabindex="0" role="region" aria-label="Scrollable table"><table><thead>'+cells(a[0],"th")+"</thead><tbody>"+a.slice(2).map(x=>cells(x,"td")).join("")+"</tbody></table></div>");continue;}
    if(k==="list"){const ordered=/^\d+\. /.test(l),tag=ordered?"ol":"ul";let a=[];while(i<lines.length&&kind(lines[i])==="list"&&/^\d+\. /.test(lines[i])===ordered)a.push(lines[i++].replace(/^(?:[-*+] |\d+\. )/,""));out.push(`<${tag}>`+a.map(x=>"<li>"+inline(x)+"</li>").join("")+`</${tag}>`);continue;}
    let a=[];while(i<lines.length&&kind(lines[i])==="paragraph")a.push(lines[i++]);out.push("<p>"+a.map((x,j)=>inline(x.trimEnd())+(j<a.length-1?(x.endsWith("  ")?"<br>":" "):"")).join("")+"</p>");
  }
  return {html:out.join("\n"),toc};
}
function generatePublications({catalog,read,write,copySource}){
  const e=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  const base="https://enormousbrain.com";
  const root="/publications/";
  function page(title,description,url,body,type="website"){
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)} | Enormous Brain</title><meta name="description" content="${e(description)}"><link rel="canonical" href="${e(base+url)}"><meta property="og:type" content="${type}"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}"><meta property="og:url" content="${e(base+url)}"><meta property="og:site_name" content="Enormous Brain"><meta name="theme-color" content="#f6f5f0"><link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/css/eb-brand.css"><link rel="stylesheet" href="/css/publications.css"></head><body>
<a class="skip" href="#content">Skip to content</a><header class="eb-header"><div class="eb-header-row"><a class="eb-brand" href="/" aria-label="Enormous Brain home"><span class="eb-brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="eb-wordmark"><strong>enormous brain</strong><small>Jesse Barrueta</small></span></a><nav class="eb-local-nav" aria-label="Site navigation"><a href="/#Selected-Work">Projects</a><a href="/publications/" aria-current="location">Publications</a><a href="/#Contact">Say hello</a></nav></div></header>
${body}
<footer class="publication-footer"><a href="/">Enormous Brain</a> · <a href="/publications/">Publications</a> · Jesse Barrueta</footer></body></html>`;
  }
  const slugs=new Set();
  for(const item of catalog){
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)||slugs.has(item.slug)||!["discussion","publication"].includes(item.mode))throw Error("Invalid publication metadata");
    slugs.add(item.slug);
    if(!item.versions.some(v=>v.version===item.latest))throw Error("Latest version missing");
    const path=root+item.slug+"/";
    for(const v of item.versions){
      if(!/^\d+(?:\.\d+)*$/.test(v.version)||v.source!==v.version+".md")throw Error("Invalid source or version");
      const md=read(item.slug+"/"+v.source);
      const rendered=renderMarkdown(md);
      if(!rendered.html.startsWith("<h1")||!rendered.toc.length)throw Error("Invalid document");
      copySource(item.slug+"/"+v.source,md);
      const versionPath=path+v.version+"/";
      const versionLinks=item.versions.map(x=>`<a href="${path+x.version}/"${x.version===v.version?' aria-current="page"':""}>v${e(x.version)}</a>`).join(" ");
      const toc=rendered.toc.map(x=>`<li class="level-${x.level}"><a href="#${x.id}">${e(x.title)}</a></li>`).join("");
      const discussion=item.mode==="discussion"?`<aside class="discussion-note" aria-label="Discussion invitation"><p class="status">Open for discussion</p><h2>Help me think through this.</h2><p>We welcome evidence, counterexamples, critique, and suggested wording. Include the version and section or passage in your message. Please do not share identifiable information or private conversations involving children.</p><p><a class="publication-button" href="mailto:jesse@enormousbrain.com?subject=${encodeURIComponent(item.title+" v"+v.version+" — feedback")}">Send feedback or suggest an edit</a></p><small>On-site annotation and discussion threads are planned; for now, feedback goes to the author by email.</small></aside>`:"";
      const body=`<main class="publication-layout" id="content"><div class="publication-rail"><a class="back" href="${root}">← All publications</a><p class="eyebrow">Contents</p><nav aria-label="Document contents"><ol>${toc}</ol></nav></div><article class="publication-article"><div class="publication-meta"><span>${item.mode==="discussion"?"Open for discussion":"Publication"}</span><span>Version ${e(v.version)}</span><span>${e(v.status||"Published")}</span></div><div class="version-nav"><span>Available versions:</span> ${versionLinks} · <a href="${path+v.source}" download>Download Markdown</a>${v.version!==item.latest?` · <a href="${path}">Latest version</a>`:""}</div>${rendered.html}${discussion}</article></main>`;
      const html=page(item.title+" (v"+v.version+")",item.description,versionPath,body,"article");
      write(item.slug+"/"+v.version+"/index.html",html);
      if(v.version===item.latest)write(item.slug+"/index.html",html);
    }
  }
  const cards=catalog.map(item=>{const v=item.versions.find(x=>x.version===item.latest);return `<article class="publication-card"><p class="eyebrow">${item.mode==="discussion"?"Open for discussion":"Publication"}</p><h2><a href="${root+item.slug}/">${e(item.subtitle||item.title)}</a></h2>${item.subtitle?`<p class="publication-subtitle">${e(item.title)}</p>`:""}<p>${e(item.description)}</p><p class="publication-byline">${e(item.author)} · Version ${e(v.version)} · <time datetime="${e(v.date)}">${e(v.date)}</time></p><a class="read-link" href="${root+item.slug}/">Read publication →</a></article>`;}).join("");
  write("index.html",page("Publications","Research, writing, and open discussion from Enormous Brain.",root,`<main id="content" class="publication-index"><p class="eyebrow">Research &amp; writing</p><h1>Publications<span class="accent">.</span></h1><p class="index-lede">Sometimes I have an idea to share. Sometimes I'd like help thinking it through.</p><div class="publication-list">${cards}</div></main>`));
}
export function buildPublications(root, output) {
  const catalog = JSON.parse(readFileSync(join(root,'publications/catalog.json'),'utf8'));
  const write = (path, data) => { const dest=join(output,'publications',path); mkdirSync(dirname(dest),{recursive:true}); writeFileSync(dest,data,'utf8'); };
  generatePublications({catalog,read:path=>readFileSync(join(root,'publications',path),'utf8'),write,copySource:write});
}
