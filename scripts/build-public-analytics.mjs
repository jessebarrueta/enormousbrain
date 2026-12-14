import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
// Instrument only the public landing page and generated publications.
// Privacy page receives preference controls, but its views are not collected.
export function addPublicAnalytics(output,configString=process.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG){
  let config={};
  try{config=JSON.parse(configString||'{}').analytics||{};}catch{}
  function safe(value,suffix){
    return typeof value==='string'&&new RegExp('^/[a-zA-Z0-9_/-]+/'+suffix+'$').test(value)&&!value.includes('//')?value:'';
  }
  const src=safe(config.scriptSrc,'script\\.js')||'/_vercel/insights/script.js';
  const view=safe(config.viewEndpoint,'view'),event=safe(config.eventEndpoint,'event');
  const tag='<link rel="stylesheet" href="/css/public-privacy.css"><meta name="referrer" content="strict-origin"><script type="module" src="/js/public-analytics.mjs" data-eb-analytics data-script-src="'+src+'"'+(view?' data-view-endpoint="'+view+'"':'')+(event?' data-event-endpoint="'+event+'"':'')+'></script>';
  function add(file){
    const html=readFileSync(file,'utf8');
    if(!html.includes('</head>')||!html.includes('</footer>')||html.includes('data-eb-analytics'))throw Error('Unexpected analytics target: '+file);
    writeFileSync(file,html.replace('</head>',tag+'</head>').replace('</footer>','<div class="eb-privacy-footer" data-eb-privacy-controls><a href="/privacy/">Privacy &amp; cookies</a><noscript> · Optional analytics is off without JavaScript.</noscript></div></footer>'),'utf8');
  }
  add(join(output,'index.html'));
  add(join(output,'privacy','index.html'));
  function visit(dir){
    for(const item of readdirSync(dir,{withFileTypes:true})){
      const path=join(dir,item.name);
      if(item.isDirectory())visit(path);
      else if(item.name==='index.html')add(path);
    }
  }
  visit(join(output,'publications'));
}
