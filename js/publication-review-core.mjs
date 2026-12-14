// Version-scoped text anchors use Unicode code-point offsets, not UTF-16 indexes.
export function makeAnchor(block, start, end) {
  const chars=Array.from(block.passage);
  if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<=start||end>chars.length||end-start>2400) throw Error('Select 1–2400 characters in one passage.');
  const quote=chars.slice(start,end).join('');
  if(!quote.trim())throw Error('Select some text first.');
  return {block_id:block.block_id,start_offset:start,end_offset:end,quote,prefix:chars.slice(Math.max(0,start-80),start).join(''),suffix:chars.slice(end,end+80).join('')};
}
export function matchesAnchor(block, anchor) {
  if(!block||block.block_id!==anchor.block_id)return false;
  try{
    const actual=makeAnchor(block,anchor.start_offset,anchor.end_offset);
    return actual.quote===anchor.quote&&actual.prefix===anchor.prefix&&actual.suffix===anchor.suffix;
  }catch{return false;}
}
export function draftFeedback({slug,version,kind,section,anchor,body,replacement}) {
  const url='https://enormousbrain.com/publications/'+encodeURIComponent(slug)+'/'+encodeURIComponent(version)+'/'+(section?'#'+encodeURIComponent(section):'');
  return [url,'Version: '+version,'Type: '+kind,section?'Section: '+section:'',anchor?.quote?'Passage: “'+anchor.quote+'”':'',replacement?'Proposed replacement:\n'+replacement:'','Feedback:\n'+body].filter(Boolean).join('\n\n');
}
export function acceptedRevisionNotes(threads, slug, version) {
  return '# Accepted amendments — '+slug+' v'+version+'\n\n'+threads.filter(t=>t.kind==='proposal'&&t.moderation==='published'&&t.decision==='accepted').map(t=>'## '+t.id+'\n\nBlock: '+t.block_id+'\n\nOriginal:\n'+t.quote+'\n\nReplacement:\n'+t.replacement+'\n\nEditorial rationale:\n'+t.decision_note+'\n').join('\n---\n\n');
}
