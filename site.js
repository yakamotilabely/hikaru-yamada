(() => {
'use strict';
const page = document.body.dataset.page;
let data;
let lang = sessionStorage.getItem('hy-lang') === 'ja' ? 'ja' : 'en';
let blogYear = null, blogMonth = null;
let pastLiveOpenYears = null;
const t = (en,ja) => lang === 'ja' ? ja : en;
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url = s => {if(typeof s !== 'string' || !/^https?:\/\//i.test(s.trim()))return '';try {let u = new URL(s.trim()); return ['https:','http:'].includes(u.protocol) ? u.href : '';}catch{return '';}};
const mediaSrc = s => { if(/^assets\/[\w./-]+$/.test(s||'')) return s;return url(s); };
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
const videoEmbed = s => {try {
  const u = new URL(String(s||'').trim());
  if(u.protocol!=='https:') return '';
  const host=u.hostname.toLowerCase();
  let id='';
  if(host==='youtu.be') id=u.pathname.split('/')[1]||'';
  else if(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com'].includes(host)) {
    if(u.pathname==='/watch') id=u.searchParams.get('v')||'';
    else if(/^\/(shorts|live|embed|v)\//.test(u.pathname)) id=u.pathname.split('/')[2]||'';
  }
  return /^[A-Za-z0-9_-]{11}$/.test(id)?`https://www.youtube-nocookie.com/embed/${id}`:'';
}catch{return '';}};
function renderAttachments(items){
  if(!Array.isArray(items)||!items.length)return '';
  const rendered=items.map(item=>{
    const src=mediaSrc(item?.src), kind=item?.type, rawCaption=displayCaption(item), caption=e(rawCaption);
    if(!src)return '';
    if(kind==='link') return `<div class="attachment-external-link">${link(src,rawCaption||t('Details','詳細'))}</div>`;
    if(kind==='image')return `<figure><img loading="lazy" src="${e(src)}" alt="${caption}">${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`;
    if(kind==='audio')return `<figure><audio controls preload="none" src="${e(src)}">Audio unavailable.</audio>${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`;
    if(kind==='video'&&videoEmbed(src))return `<figure><iframe loading="lazy" src="${e(videoEmbed(src))}" title="${caption||'YouTube video'}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`;
    if(kind==='video')return `<figure><video controls preload="none" playsinline src="${e(src)}">Video unavailable.</video>${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`;
    if(kind==='youtube'){const embed=videoEmbed(src);return embed?`<figure><iframe loading="lazy" src="${e(embed)}" title="${caption||'YouTube video'}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`:'';}
    return '';
  }).filter(Boolean);
  return rendered.length?`<div class="attachments">${rendered.join('')}</div>`:'';
}
// A YouTube link entered as the item's main URL is also an inline video.
// Avoid duplicating it when the same video is already in attachments.
function renderLinkedAttachments(entry){
  const items=Array.isArray(entry?.attachments)?entry.attachments:[];
  const embed=videoEmbed(entry?.url);
  const included=embed && items.some(a=>['youtube','video'].includes(a?.type)&&videoEmbed(a?.src)===embed);
  return renderAttachments(embed&&!included?[...items,{type:'youtube',src:entry.url,caption:''}]:items);
}

const image = s => {if(!s)return 'assets/cover-placeholder.svg'; if(/^assets\/[\w./-]+$/.test(s))return s; return url(s) || 'assets/cover-placeholder.svg';};
const localized = v => typeof v === 'object' && v !== null ? (v[lang] || v.en || v.ja || '') : (v || '');
const link = (u,label) => url(u) ? `<a href="${e(url(u))}" target="_blank" rel="noopener noreferrer">${e(label)}</a>` : '';
function render(){
  document.documentElement.lang=lang;
  document.querySelector('#lang-en').setAttribute('aria-pressed',String(lang==='en'));
  document.querySelector('#lang-ja').setAttribute('aria-pressed',String(lang==='ja'));
  document.querySelectorAll('[data-nav]').forEach(x=>{x.removeAttribute('aria-current');if(x.dataset.nav===page)x.setAttribute('aria-current','page');});
  document.querySelector('[data-nav="bio"]').textContent=t('Biography','略歴');
  document.querySelector('[data-nav="discography"]').textContent=t('Discography','作品一覧');
  document.querySelector('[data-nav="projects"]').textContent=t('Projects','プロジェクト');
  document.querySelector('[data-nav="live"]').textContent=t('Live','ライブ');
  document.querySelector('[data-nav="pastLive"]').textContent=t('Past Live','過去のライブ');
  document.querySelector('[data-nav="media"]').textContent=t('Media','メディア');
  document.querySelector('[data-nav="news"]').textContent=t('News','ニュース');
  document.querySelector('[data-nav="blog"]').textContent=t('Blog','ブログ');
  const searchNav=document.querySelector('[data-nav="search"]');if(searchNav)searchNav.textContent=t('Search','検索');
  const c=document.getElementById('content'),s=data.site||{};
  if(page==='bio'){
    c.innerHTML=`<figure class="portraitfigure"><img class="portrait" src="${e(image(s.photo))}" alt="Hikaru Yamada"><figcaption>${e(s.photoCredit||'')}</figcaption></figure>
      <h2>${t('Biography','略歴')}</h2>
      ${e(localized(s.bio)).split(/\n\n+/).map(x=>`<p>${x.replace(/\n/g,'<br>')}</p>`).join('')}
      ${renderAttachments(s.attachments)}<div class="clear"></div><h2 id="contact" style="margin-top:35px">${t('Contact','お問い合わせ')}</h2>
      ${s.contact?`<p><a href="mailto:${e(s.contact)}">${e(s.contact)}</a></p>`:`<p class="muted">${t('Contact details to be added.','連絡先は準備中です。')}</p>`}
      ${(s.links||[]).map(x=>link(x.url,x.label)).filter(Boolean).join(' · ')}<div class="clear"></div><section class="professional-credits"><h3>${t('Other professional credits','その他の制作クレジット')}</h3><p>${e(localized(s.professionalCredits))} ${link(s.professionalLink,'VGMdb')}</p></section>`;
  } else if(page==='discography'){
    c.innerHTML=`<h2>${t('Discography','作品一覧')}</h2><div class="filter" id="filters"></div><div id="releases"></div>`;
    const categories=[['all',t('All','すべて')],['leader',t('Leader / Group','リーダー・グループ')],['sideman',t('Appearances','参加作品')],['production',t('Production','プロデュース')]];
    let selected='all';
    const f=document.getElementById('filters'),r=document.getElementById('releases');
    function draw(){
      f.innerHTML=categories.map(([key,label])=>`<button type="button" data-filter="${key}" class="${key===selected?'active':''}">${label}</button>`).join('');
      const entries=(data.releases||[]).filter(x=>selected==='all'||x.category===selected).sort((a,b)=>String(b.releaseDate||b.year||'').localeCompare(String(a.releaseDate||a.year||'')));
      r.innerHTML=entries.length ? entries.map(x=>`<article class="entry"><img src="${e(image(x.cover))}" alt="${e(x.title)} — cover" loading="lazy"><div><h3>${e(x.title)}</h3><p class="meta">${[x.artist,x.releaseDate||x.year,x.label,x.format].filter(Boolean).map(e).join(' · ')}</p>${localized(x.notes)?`<p>${e(localized(x.notes))}</p>`:''}${link(x.url,t('Listen','試聴'))}${renderAttachments(x.attachments)}</div></article>`).join('') : `<p class="muted">${t('No entries yet.','まだ登録がありません。')}</p>`;
      f.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.filter;draw();}));
    }
    draw();
  } else if(['media','news','blog'].includes(page)){
    const labels={media:t('Media / Press','メディア掲載・出演'),news:t('News','ニュース'),blog:t('Blog','ブログ')};
    const all=data[page]||[];
    const list=all.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    const renderPost=x=>`<article class="project" id="post-${all.indexOf(x)}"><h3>${e(x.title)}</h3><p class="meta">${e([x.date,x.outlet].filter(Boolean).join(' · '))}</p>${localized(x.body)?e(localized(x.body)).split(/\n\n+/).map(v=>`<p>${v.replace(/\n/g,'<br>')}</p>`).join(''):''}${link(x.url,t('Details','詳細'))}${renderLinkedAttachments(x)}</article>`;
    if(page==='blog'){
      // Render ONLY the selected month: older posts (and their attachments) stay out of the DOM.
      const dated=list.filter(x=>/^\d{4}-\d{2}/.test(String(x.date||'')));
      const years=[...new Set(dated.map(x=>String(x.date).slice(0,4)))].sort().reverse();
      const query=new URLSearchParams(location.search);
      const requestedYear=query.get('year'), requestedMonth=query.get('month');
      if(blogYear===null)blogYear=years.includes(requestedYear)?requestedYear:(years[0]||'');
      if(!years.includes(blogYear))blogYear=years[0]||'';
      const months=[...new Set(dated.filter(x=>String(x.date).startsWith(blogYear+'-')).map(x=>String(x.date).slice(5,7)))].sort().reverse();
      if(blogMonth===null)blogMonth=(requestedYear===blogYear&&months.includes(requestedMonth))?requestedMonth:(months[0]||'');
      if(!months.includes(blogMonth))blogMonth=months[0]||'';
      const active=dated.filter(x=>String(x.date).startsWith(blogYear+'-'+blogMonth));
      const undated=list.filter(x=>!/^\d{4}-\d{2}/.test(String(x.date||'')));
      c.innerHTML=`<h2>${labels[page]}</h2>${years.length?`<div class="archive-label">${t('Year','年')}</div><div class="archive-tabs" id="blog-years" role="group" aria-label="${t('Year','年')}">${years.map(y=>`<button type="button" data-year="${y}" aria-pressed="${y===blogYear}">${y}</button>`).join('')}</div><div class="archive-label">${t('Month','月')}</div><div class="archive-tabs" id="blog-months" role="group" aria-label="${t('Month','月')}">${months.map(m=>`<button type="button" data-month="${m}" aria-pressed="${m===blogMonth}">${Number(m)}${t('','月')}</button>`).join('')}</div><p class="archive-count">${blogYear}/${blogMonth} — ${active.length} ${t('posts','件')}</p>${active.map(renderPost).join('')}`:''}${undated.length?`<h3 class="archive-undated">${t('Undated posts','日付未設定の記事')}</h3>${undated.map(renderPost).join('')}`:''}${!list.length?`<p class="muted">${t('No entries yet.','現在、掲載記事はありません。')}</p>`:''}`;
      c.querySelectorAll('[data-year]').forEach(b=>b.onclick=()=>{blogYear=b.dataset.year;blogMonth=null;history.replaceState(null,'',location.pathname);render();});
      c.querySelectorAll('[data-month]').forEach(b=>b.onclick=()=>{blogMonth=b.dataset.month;history.replaceState(null,'',location.pathname);render();});
      if(location.hash.startsWith('#post-'))requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
    }else{
      c.innerHTML=`<h2>${labels[page]}</h2>${list.length?list.map(renderPost).join(''):`<p class="muted">${t('No entries yet.','現在、掲載記事はありません。')}</p>`}`;
    }
  } else if(page==='search'){
    const params=new URLSearchParams(location.search),q=(params.get('q')||'').trim().slice(0,120);
    const items=[];
    const add=(type,heading,x,href,extra='')=>{
      const textParts=[x.title,x.name,x.artist,x.venue,x.city,x.outlet,x.label,x.format,x.year,x.releaseDate,x.date,x.notes,x.body,x.description,extra];
      const plain=textParts.map(v=>typeof v==='object'&&v!==null?Object.values(v).join(' '):String(v||'')).join(' ');
      if(q && plain.toLocaleLowerCase().includes(q.toLocaleLowerCase()))items.push({heading,title:x.title||x.name||heading,date:x.date||x.releaseDate||x.year||'',href,plain});
    };
    (data.releases||[]).forEach(x=>add('releases',t('Discography','作品一覧'),x,'discography.html'));
    (data.projects||[]).forEach(x=>add('projects',t('Projects','プロジェクト'),x,'projects.html'));
    ['live','pastLive','media','news','blog'].forEach(k=>(data[k]||[]).forEach((x,i)=>{
      let href=({live:'live.html',pastLive:'past-live.html',media:'media.html',news:'news.html',blog:'blog.html'})[k];
      if(k==='blog'&&/^\d{4}-\d{2}/.test(String(x.date||'')))href+=`?year=${x.date.slice(0,4)}&month=${x.date.slice(5,7)}`;
      if(['blog','media','news'].includes(k))href+=`#post-${i}`;
      if(k==='pastLive'||k==='live')href+=`#event-${i}`;
      add(k,({live:t('Live','ライブ'),pastLive:t('Past Live','過去のライブ'),media:t('Media','メディア'),news:t('News','ニュース'),blog:t('Blog','ブログ')})[k],x,href);
    }));
    const s=data.site||{};
    add('site',t('Biography','略歴'),{name:s.name,body:s.bio,notes:s.professionalCredits},'index.html');
    const results=items.sort((a,b)=>String(b.date).localeCompare(String(a.date)));
    c.innerHTML=`<h2>${t('Search','サイト内検索')}</h2><form class="search-form" id="search-form" action="search.html" method="get"><label for="site-query">${t('Search the website','サイト全体を検索')}</label><div><input id="site-query" name="q" type="search" value="${e(q)}" maxlength="120" placeholder="${t('Keyword','キーワード')}" required><button type="submit">${t('Search','検索')}</button></div></form>${q?`<p class="archive-count">${results.length} ${t('results for','件の検索結果：')} “${e(q)}”</p>${results.map(x=>`<article class="search-result"><p class="meta">${e(x.heading)}${x.date?' · '+e(x.date):''}</p><h3><a href="${e(x.href)}">${e(x.title)}</a></h3></article>`).join('')||`<p class="muted">${t('No matches found.','一致する項目がありません。')}</p>`}`:`<p class="muted">${t('Enter a keyword to search releases, live dates, articles and more.','作品・ライブ・記事などを横断検索できます。')}</p>`}`;
  } else if(page==='projects'){
    c.innerHTML=`<h2>${t('Projects','プロジェクト')}</h2>${(data.projects||[]).map(x=>`<section class="project"><h3>${e(x.name)}</h3><p>${e(localized(x.description))}</p>${link(x.url,t('Website','ウェブサイト'))}${renderLinkedAttachments(x)}</section>`).join('')}`;
  } else if(page==='live'||page==='pastLive'){
    const live=(data[page]||[]).map((item,index)=>({item,index})).sort((a,b)=>String(b.item.date||'').localeCompare(String(a.item.date||''))||a.index-b.index);
    const performance=({item:x,index})=>`<article class="project live-entry" id="event-${index}"><h3>${e(x.date||'')} — ${e(x.title||'')}</h3><p>${e(x.venue||'')}${x.city?' · '+e(x.city):''}</p>${x.performers?`<p class="live-performers">${e(x.performers).replace(/\n/g,'<br>')}</p>`:''}${link(x.url,t('Details','詳細'))}${renderLinkedAttachments(x)}</article>`;
    const heading=`<h2>${page==='pastLive'?t('Past Live','過去のライブ'):t('Live','ライブ')}</h2>`;
    if(page==='live'){
      c.innerHTML=heading+(live.length?live.map(performance).join(''):`<p>${t('No performances currently listed.','現在掲載中の公演情報はありません。')}</p>`);
    }else{
      // One expandable section per year; latest year is expanded on the first load.
      const groups=new Map();
      for(const entry of live){const match=String(entry.item.date||'').match(/^(\d{4})/);const y=match?match[1]:'undated';if(!groups.has(y))groups.set(y,[]);groups.get(y).push(entry);}
      const years=[...groups.keys()].sort((a,b)=>a==='undated'?1:b==='undated'?-1:b.localeCompare(a));
      if(pastLiveOpenYears===null)pastLiveOpenYears=new Set(years.length?[years[0]]:[]);
      c.innerHTML=heading+(years.length?years.map(y=>`<details class="past-live-year" data-live-year="${e(y)}" ${pastLiveOpenYears.has(y)?'open':''}><summary>${y==='undated'?t('Date unknown','日付未設定'):e(y)} <span class="archive-year-count">(${groups.get(y).length})</span></summary><div class="past-live-year-content">${groups.get(y).map(performance).join('')}</div></details>`).join(''):`<p>${t('No past performances listed.','過去の公演情報はまだありません。')}</p>`);
      c.querySelectorAll('.past-live-year').forEach(el=>el.addEventListener('toggle',()=>{const y=el.dataset.liveYear;if(el.open)pastLiveOpenYears.add(y);else pastLiveOpenYears.delete(y);}));
      if(/^#event-\d+$/.test(location.hash)){
        const target=document.getElementById(location.hash.slice(1));
        if(target){const parent=target.closest('.past-live-year');if(parent){parent.open=true;pastLiveOpenYears.add(parent.dataset.liveYear);}requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}
      }
    }
  }
}
function setLang(l){lang=l;sessionStorage.setItem('hy-lang',lang);render();}
document.querySelector('#lang-en').onclick=()=>setLang('en');
document.querySelector('#lang-ja').onclick=()=>setLang('ja');
fetch('data.json',{cache:'no-store'})
 .then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();})
 .then(d=>{data=d;render();if(location.hash==='#contact')document.getElementById('contact')?.scrollIntoView();})
 .catch(err=>document.getElementById('content').innerHTML=`<p class="error">${t('Could not load data.json. Open via a local server or published site (not file://).','data.jsonを読み込めませんでした。ローカルサーバーか公開サイトで開いてください。')} (${e(err.message)})</p>`);
})();
