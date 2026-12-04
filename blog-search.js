(() => {
'use strict';
const page=document.body.dataset.page;
let lang=sessionStorage.getItem('hy-lang')==='ja'?'ja':'en', db=null, year='',month='';
const t=(en,ja)=>lang==='ja'?ja:en;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const loc=x=>x&&typeof x==='object'?(x[lang]||x.ja||x.en||''):(x||'');
const safeURL=s=>{try{const u=new URL(s,location.href);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
const safeMedia=s=>/^assets\/[\w./-]+$/.test(s||'')&&!s.includes('..')?s:safeURL(s);
// Accept common YouTube video URL forms, but never embed a non-YouTube host.
const youtube=s=>{try{
  const u=new URL(String(s||'').trim());
  if(u.protocol!=='https:')return '';
  const host=u.hostname.toLowerCase();
  let id='';
  if(host==='youtu.be')id=u.pathname.split('/')[1]||'';
  else if(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','www.youtube-nocookie.com','youtube-nocookie.com'].includes(host)){
    if(u.pathname==='/watch')id=u.searchParams.get('v')||'';
    else if(/^\/(shorts|live|embed|v)\//.test(u.pathname))id=u.pathname.split('/')[2]||'';
  }
  return /^[A-Za-z0-9_-]{11}$/.test(id)?'https://www.youtube-nocookie.com/embed/'+id:'';
}catch{return '';}};
// Hide captions that are only upload filenames; preserve user-written descriptions.
const displayCaption = item => {
  const raw = String(item?.caption || '').trim();
  if (!raw) return '';
  const source = String(item?.src || '').split(/[?#]/, 1)[0].split('/').pop() || '';
  let decoded = source;
  try { decoded = decodeURIComponent(source); } catch {}
  const isFilename = /\.(?:jpe?g|png|webp|gif|heic|heif|avif|bmp|tiff?|svg|mp3|m4a|wav|flac|aac|ogg|opus|mp4|m4v|mov|webm)$/i;
  // Includes Japanese filenames like スクリーンショット 2026-11-29 21.33.50.png.
  // Hand-written captions without an extension are kept.
  if (raw === source || raw === decoded || isFilename.test(raw)) return '';
  return raw;
};
// Render an article's Details link only for a real HTTP(S) destination.
// This is an editorial link, never a generated link to the uploaded media file.
const detailsLink = input => {
  if (typeof input !== 'string' || !/^https?:\/\//i.test(input.trim())) return '';
  try {
    const target = new URL(input.trim());
    if (!['https:', 'http:'].includes(target.protocol)) return '';
    return `<p class="external-details"><a href="${esc(target.href)}" target="_blank" rel="noopener noreferrer">${t('Details','詳細')}</a></p>`;
  } catch { return ''; }
};
const attach=items=>!Array.isArray(items)?'':items.map(a=>{let u=safeMedia(a?.src||''),cap=esc(displayCaption(a));if(!u)return '';let tag='';if(a.type==='link')tag=`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${cap||t('Details','詳細')}</a>`;if(a.type==='image')tag=`<img loading="lazy" src="${esc(u)}" alt="${cap}">`;if(a.type==='audio')tag=`<audio controls preload="none" src="${esc(u)}"></audio>`;if(a.type==='video'&&!youtube(u))tag=`<video controls preload="none" playsinline src="${esc(u)}"></video>`;if(a.type==='youtube'||(a.type==='video'&&youtube(u))){const v=youtube(u);if(v)tag=`<iframe loading="lazy" src="${esc(v)}" title="${cap||'YouTube video'}" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;}return tag?`<figure>${tag}${cap?`<figcaption>${cap}</figcaption>`:''}</figure>`:'';}).filter(Boolean).join('');
const cleanDate=s=>String(s||'').trim();
const time=s=>{const m=cleanDate(s).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);return m?`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`:''};
const yearmonth=s=>time(s).slice(0,7);
const entries=()=>((db?.blog||[]).filter(x=>!String(x.id||'').startsWith('live-archive-images-')).map((item,index)=>({item,index,sortDate:time(item.date)}))).sort((a,b)=>b.sortDate.localeCompare(a.sortDate)||a.index-b.index);
function post(r){
 const x=r.item, body=String(loc(x.body)||'');
 // The article URL is primarily an editorial Details link. If it also points
 // to a YouTube video, embed it automatically, including on older posts.
 // Do not show it twice when it was already added as an attachment.
 const attachments=Array.isArray(x.attachments)?[...x.attachments]:[];
 const featured=youtube(x.url);
 const alreadyIncluded=featured && attachments.some(a=>youtube(a?.src)===featured);
 if(featured&&!alreadyIncluded)attachments.push({type:'youtube',src:x.url,caption:''});
 return `<article class="project hy-post" id="post-${r.index}"><h3>${esc(x.title)}</h3><p class="meta">${esc([x.date,x.outlet].filter(Boolean).join(' · '))}</p>${body?body.split(/\n\n+/).map(v=>`<p>${esc(v).replace(/\n/g,'<br>')}</p>`).join(''):''}${detailsLink(x.url)}${attachments.length?`<div class="attachments">${attach(attachments)}</div>`:''}</article>`;
}
function blog(){const c=document.getElementById('content'), list=entries(), dated=list.filter(x=>x.sortDate), noDate=list.filter(x=>!x.sortDate);
 const years=[...new Set(dated.map(x=>x.sortDate.slice(0,4)))].sort().reverse();
 const qs=new URLSearchParams(location.search), qry=qs.get('year'), qm=qs.get('month');
 if(!year){year=years.includes(qry)?qry:years[0]||'';}
 if(!years.includes(year))year=years[0]||'';
 const months=[...new Set(dated.filter(x=>x.sortDate.startsWith(year+'-')).map(x=>x.sortDate.slice(5,7)))].sort().reverse();
 if(!month){month=(qry===year&&months.includes(qm))?qm:months[0]||'';}
 if(!months.includes(month))month=months[0]||'';
 const showing=dated.filter(x=>x.sortDate.startsWith(`${year}-${month}`));
 c.innerHTML=`<h2>${t('Blog','ブログ')}</h2>`+(years.length?`<div class="archive-label">${t('Year','年')}</div><div class="archive-tabs">${years.map(y=>`<button type="button" data-year="${y}" aria-pressed="${y===year}">${y}</button>`).join('')}</div><div class="archive-label">${t('Month','月')}</div><div class="archive-tabs">${months.map(m=>`<button type="button" data-month="${m}" aria-pressed="${m===month}">${Number(m)}${t('','月')}</button>`).join('')}</div><p class="archive-count">${year}/${month} — ${showing.length} ${t('posts','件')}</p>${showing.map(post).join('')}`:'')+(noDate.length?`<details class="hy-undated"><summary>${t('Posts without a date','日付未設定の記事')} (${noDate.length})</summary>${noDate.map(post).join('')}</details>`:'')+(!list.length?`<p>${t('No posts yet.','記事はまだありません。')}</p>`:'');
 c.querySelectorAll('[data-year]').forEach(b=>b.onclick=()=>{year=b.dataset.year;month='';history.replaceState(null,'',location.pathname);blog();});
 c.querySelectorAll('[data-month]').forEach(b=>b.onclick=()=>{month=b.dataset.month;history.replaceState(null,'',location.pathname);blog();});
 if(location.hash.startsWith('#post-'))requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
}
function search(){const c=document.getElementById('content'),q=(new URLSearchParams(location.search).get('q')||'').trim().slice(0,120);const found=[];
 function add(section,obj,href,index){const fields=[obj.title,obj.name,obj.artist,obj.venue,obj.city,obj.outlet,obj.label,obj.releaseDate,obj.year,obj.date,obj.body,obj.description,obj.notes];const txt=fields.map(x=>x&&typeof x==='object'?Object.values(x).join(' '):String(x||'')).join(' ').toLocaleLowerCase();if(q&&txt.includes(q.toLocaleLowerCase()))found.push({section,title:obj.title||obj.name||section,date:obj.date||obj.releaseDate||obj.year||'',href,index});}
 (db.releases||[]).forEach((x,i)=>add(t('Discography','作品一覧'),x,'discography.html',i));
 (db.projects||[]).forEach((x,i)=>add(t('Projects','プロジェクト'),x,'projects.html',i));
 const types={live:['live.html',t('Live','ライブ')],pastLive:['past-live.html',t('Past Live','過去のライブ')],media:['media.html',t('Media','メディア')],news:['news.html',t('News','ニュース')],blog:['blog.html',t('Blog','ブログ')]};
 for(const [k,[file,label]] of Object.entries(types))(db[k]||[]).forEach((x,i)=>{let href=file;if(k==='blog'&&yearmonth(x.date))href+=`?year=${yearmonth(x.date).slice(0,4)}&month=${yearmonth(x.date).slice(5,7)}`;if(['blog','media','news'].includes(k))href+=`#post-${i}`;add(label,x,href,i);});
 const s=db.site||{};add(t('Biography','略歴'),{name:s.name||'Hikaru Yamada',body:s.bio,notes:s.professionalCredits},'index.html',0);
 found.sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const resultHTML=found.length?found.map(x=>`<article class="search-result"><p class="meta">${esc(x.section)} · ${esc(x.date)}</p><h3><a href="${esc(x.href)}">${esc(x.title)}</a></h3></article>`).join(''):`<p>${t('No matches found.','該当する項目はありません。')}</p>`;
 const summary=q?`<p class="archive-count">${found.length} ${t('results','件')}</p>${resultHTML}`:`<p class="muted">${t('Enter a keyword to search articles, performances and music.','記事、ライブ、作品などを検索できます。')}</p>`;
 c.innerHTML=`<h2>${t('Search','サイト内検索')}</h2><form class="search-form" action="search.html" method="get"><label for="search-query">${t('Search the website','サイト全体を検索')}</label><div><input type="search" name="q" id="search-query" required maxlength="120" value="${esc(q)}" placeholder="${t('Keyword','キーワード')}"><button>${t('Search','検索')}</button></div></form>${summary}`;
}
function update(){document.documentElement.lang=lang;document.querySelector('#lang-en').setAttribute('aria-pressed',String(lang==='en'));document.querySelector('#lang-ja').setAttribute('aria-pressed',String(lang==='ja'));for(const a of document.querySelectorAll('[data-nav]')){if(a.dataset.nav===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}const nav=document.querySelector('[data-nav="search"]');if(nav)nav.textContent=t('Search','検索');if(page==='blog')blog();else search();}
document.querySelector('#lang-en').onclick=()=>{lang='en';sessionStorage.setItem('hy-lang',lang);update();};document.querySelector('#lang-ja').onclick=()=>{lang='ja';sessionStorage.setItem('hy-lang',lang);update();};
fetch('data.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(d=>{db=d;update();}).catch(err=>{document.getElementById('content').textContent=t('Could not load data: ','データを読み込めません: ')+err.message;});
})();
