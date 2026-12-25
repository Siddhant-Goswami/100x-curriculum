/* The Cohort 9 schedule. The map (/c9) and the calendar (/c9/calendar) both read this file: change a date in the sheet, refresh SHEET_SNAPSHOT here, and both follow. */
var SHEET_ID = '1LOH4ucb0FJwFDQDVX_dqm_AQ9Cs9LW63QPe1fOXVzv8';
var SHEET_URL = 'https://docs.google.com/spreadsheets/d/'+SHEET_ID+'/gviz/tq?tqx=out:csv&headers=0';
/* One tab per module. Module 1 is the "Template to be filled" tab. When Module 2 gets a tab, add {mod:2,gid:'...'} here:
   its rows fill the Module 2 stops by lecture number, and those stops get their dates. */
var SHEET_TABS = [{mod:1,gid:'1374510349'}];
/* If the sheet cannot be read (it has to be shared as "anyone with the link can view"), this copy of each tab is used. Refresh it before a deploy. */
var SHEET_SNAPSHOT = {1:"\"C9 Module 1  |  Curriculum Calendar\",\"\",\"\",\"\",\"\",\"\",\"\",\"\",\"\",\"\",\"\"\n\"Date\",\"Lecture title\",\"Type\",\"Tools\",\"Arc/Milestone\",\"Students can\",\"Done Equals / milestone\",\"Prep notes\",\"Owner\",\"Status\",\"Learning Outcomes\"\n\"Sun 06 Dec 2026\",\"1. Intro to Magnific Image, Video and Magnific Spaces\",\"Combined\",\"Magnific (Image, Video, Spaces)\",\"\",\"Find their way around Magnific and choose the right area and model for a given job.\",\"\",\"\",\"Pranay\",\"Planned\",\"• Describe what image generation, video generation and the Spaces canvas are each for.\n• Choose a suitable model for a task.\n• Explain how credits work and plan usage around them.\"\n\"Fri 11 Dec 2026\",\"2. Creating Image Workflows on Magnific\",\"Combined\",\"Magnific Spaces\",\"\",\"Build a node-based image pipeline in Spaces that gives consistent, repeatable results.\",\"\",\"\",\"Pranay\",\"Planned\",\"• Build a node-based image pipeline in Spaces, from prompt to final image.\n• Use reference images to keep results consistent.\n• Edit and upscale generated images within the workflow.\n• Re-run a workflow and get repeatable results.\"\n\"Sat 12 Dec 2026\",\"3. Creating Video Workflows on Magnific\",\"Combined\",\"Magnific Spaces (Video)\",\"\",\"Turn an idea or image into video and join several shots into one sequence.\",\"\",\"\",\"Pranay\",\"Planned\",\"• Generate video from text and from images.\n• Use start and end frames and references to steer a shot.\n• Connect video nodes into a workflow.\n• Combine multiple shots into one sequence.\"\n\"Fri 18 Dec 2026\",\"4. Turning Magnific Spaces into Reusable Workflows\",\"Combined\",\"Magnific Spaces\",\"\",\"Convert a working Space into a simple tool that someone else can run.\",\"\",\"\",\"Pranay\",\"Planned\",\"• Choose which inputs users can change and lock the rest.\n• Test a workflow before sharing it.\n• Share a reusable workflow with a team or client.\"\n\"Sat 19 Dec 2026\",\"5. AI UGC Workflows and Their Different Types\",\"Combined\",\"Magnific Spaces (Image, Video)\",\"\",\"Create a UGC-style ad video with a consistent AI creator and product.\",\"\",\"\",\"Pranay\",\"Planned\",\"• Tell apart UGC types: talking-head testimonials, product demos, unboxings, try-ons and podcast-style clips.\n• Keep the AI creator and the product consistent across shots.\n• Make the video feel natural rather than staged.\"\n\"Fri 08 Jan 2027\",\"6. Working with Audio in AI Video Models\",\"Combined\",\"Magnific Spaces (Video, Audio)\",\"\",\"Add dialogue, voiceover, sound effects and music to AI video, and fix common audio problems.\",\"\",\"\",\"Pranay\",\"Planned\",\"• Use native audio generation and prompt dialogue.\n• Add voiceovers, lip sync, sound effects and music.\n• Fix common problems such as changing voices or poor sync.\"\n\"Sat 09 Jan 2027\",\"7. Building 3D Blockouts and Depth Maps for AI Video\",\"Combined\",\"3D blockout tools, Magnific Spaces (Video)\",\"\",\"Plan a shot with simple 3D shapes and use it as a reference to control the final video.\",\"\",\"\",\"Pranay\",\"Planned\",\"• Set up a layout, characters and camera movement with simple 3D shapes.\n• Use blockouts and depth maps as references for AI video.\n• Get more control over the final shot than prompting alone.\"\n\"Fri 15 Jan 2027\",\"8. Magnific with AI Agents (MCP)\",\"Combined\",\"Magnific, Claude, MCP\",\"\",\"Run Magnific from an AI agent using plain-language instructions.\",\"\",\"\",\"Pranay\",\"Planned\",\"• Connect Magnific to an AI agent such as Claude using MCP.\n• Generate images and videos and build Spaces through the agent.\n• Run multi-step tasks with plain-language instructions.\n• Keep an eye on credit use while the agent works.\"\n"};
/* The Module 2 build sprint, agreed on 25 Dec 2026. The calendar reads it from here until Module 2 has its own tab in the sheet. Dates as in the sheet. */
var C9_SPRINT = [
  {kind:'cls', date:'Fri 29 Jan 2027', title:'Class 1: What is worth building?', short:'Class 1', sm:'C1', note:'6 to 8 PM. You leave with a card: one real person, one job.'},
  {kind:'cls', date:'Sat 30 Jan 2027', title:'Class 2: What does that person see and press?', short:'Class 2', sm:'C2', note:'6 to 8 PM. You leave with a link that opens on a phone.'},
  {kind:'cls', date:'Fri 5 Feb 2027', title:'Class 3: How does it remember?', short:'Class 3', sm:'C3', note:'6 to 8 PM. Your app keeps its data.'},
  {kind:'cls', date:'Sat 6 Feb 2027', title:'Class 4: Does it work without you?', short:'Class 4', sm:'C4', note:'6 to 8 PM. A classmate uses your app while you stay silent.'},
  {kind:'build', date:'Sun 7 Feb 2027', end:'Mon 22 Feb 2027', title:'Build', short:'Build', sm:'', note:'Help hours on Mondays and Wednesdays, 7 to 8 PM.', help:[1,3]},
  {kind:'live', date:'Fri 12 Feb 2027', title:'Send Night', short:'Send Night', sm:'Send', note:'6 to 8 PM. Everyone sends their app to a real person, together.'},
  {kind:'due', date:'Mon 22 Feb 2027', title:'Hand in what you have', short:'Hand in, 9 PM', sm:'9 PM', note:'By 9 PM, finished or not.'},
  {kind:'live', date:'Tue 23 Feb 2027', end:'Wed 24 Feb 2027', title:'Show rooms', short:'Show rooms', sm:'Show', note:'7 to 8 PM. Everyone who handed in shows their app, on one of the two evenings.'},
  {kind:'demo', date:'Fri 26 Feb 2027', title:'Demo day', short:'Demo day', sm:'Demo', note:'6 to 8 PM. Twelve present, everyone comes.'}
];
function parseCSV(text){
  var rows=[], row=[], cell='', q=false, i=0, c;
  text = text.replace(/^﻿/,'');
  for(; i<text.length; i++){
    c = text[i];
    if(q){ if(c==='"'){ if(text[i+1]==='"'){ cell+='"'; i++; } else q=false; } else cell+=c; }
    else if(c==='"') q=true;
    else if(c===','){ row.push(cell); cell=''; }
    else if(c==='\n'||c==='\r'){ if(c==='\r'&&text[i+1]==='\n') i++; row.push(cell); rows.push(row); row=[]; cell=''; }
    else cell+=c;
  }
  if(cell!==''||row.length){ row.push(cell); rows.push(row); }
  return rows;
}
function parseSheet(text){
  var rows = parseCSV(text), hi=-1;
  for(var i=0;i<rows.length;i++){ if(/^lecture title$/i.test((rows[i][1]||'').trim())){ hi=i; break; } }
  if(hi<0) return null;
  var start=null; for(var j=0;j<hi;j++){ if(/\d{4}/.test(rows[j][0]||'')){ start=rows[j][0].trim(); break; } }
  var out={start:start, lectures:[], events:[]};
  rows.slice(hi+1).forEach(function(r){
    var g=function(k){ return (r[k]||'').trim(); };
    var title=g(1); if(!title) return;
    var rec={date:g(0), title:title, type:g(2), tools:g(3), arc:g(4), can:g(5), done:g(6), prep:g(7), owner:g(8), status:g(9), lo:g(10)};
    var m=title.match(/^(\d+)\.\s*(.+)$/);
    if(m){ rec.n=+m[1]; rec.title=m[2].trim(); out.lectures.push(rec); } else out.events.push(rec);
  });
  return out;
}
function loadSheet(){
  var Q = new URLSearchParams(location.search), out = {live:true};
  function snap(t){ return SHEET_SNAPSHOT[t.mod] ? parseSheet(SHEET_SNAPSHOT[t.mod]) : null; }
  if(Q.get('sheet')==='0' || !window.fetch){ out.live=false; SHEET_TABS.forEach(function(t){ out[t.mod]=snap(t); }); return Promise.resolve(out); }
  var ctl = window.AbortController ? new AbortController() : null;
  var tm = setTimeout(function(){ if(ctl) ctl.abort(); }, 7000);
  function get(url){ return fetch(url+'&_='+Date.now(), {signal: ctl?ctl.signal:undefined, cache:'no-store'})
    .then(function(r){ if(!r.ok) throw new Error('sheet '+r.status); return r.text(); })
    .then(parseSheet); }
  return Promise.all(SHEET_TABS.map(function(t){
    return get(SHEET_URL+'&gid='+t.gid).catch(function(e){ console.warn('Module '+t.mod+' tab of the schedule sheet is unavailable, using the built-in copy.', e); return null; });
  })).then(function(v){ clearTimeout(tm);
    SHEET_TABS.forEach(function(t,i){ if(v[i] && v[i].lectures.length) out[t.mod]=v[i]; else { out[t.mod]=snap(t); out.live=false; } });
    return out; });
}
