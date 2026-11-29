(() => {
'use strict';
const page = document.body.dataset.page;
let data;
let selectedLiveYear = null;
let lang = sessionStorage.getItem('hy-lang') === 'ja' ? 'ja' : 'en';
const t = (en,ja) => lang === 'ja' ? ja : en;
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url = s => {if(typeof s!=='string'||!s.trim())return '';try {let u = new URL(s.trim(),location.href); return ['https:','http:'].includes(u.protocol) ? u.href : '';}catch{return '';}};
const mediaSrc = s => { if(/^assets\/[\w./-]+$/.test(s||'')) return s;return url(s); };
const videoEmbed = s => {try {const u=new URL(s);if(u.protocol!=='https:')return '';let id='';if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)&&u.pathname==='/watch')id=u.searchParams.get('v')||'';if(u.hostname==='youtu.be')id=u.pathname.slice(1);if(!/^[A-Za-z0-9_-]{11}$/.test(id))return '';return `https://www.youtube-nocookie.com/embed/${id}`;}catch{return '';}};
function renderAttachments(items){if(!Array.isArray(items)||!items.length)return '';return `<div class="attachments">${items.map(item=>{const src=mediaSrc(item?.src),kind=item?.type,caption=e(item?.caption||'');if(!src)return '';if(kind==='image')return `<figure><img loading="lazy" src="${e(src)}" alt="${caption}">${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`;if(kind==='audio')return `<figure><audio controls preload="none" src="${e(src)}">Audio unavailable.</audio>${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`;if(kind==='video')return `<figure><video controls preload="none" playsinline src="${e(src)}">Video unavailable.</video>${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`;if(kind==='youtube'){const embed=videoEmbed(src);return embed?`<figure><iframe loading="lazy" src="${e(embed)}" title="${caption||'YouTube video'}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`:'';}return '';}).join('')}</div>`;}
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
      r.innerHTML=entries.length ? entries.map(x=>`<article class="entry"><img src="${e(image(x.cover))}" alt="${e(x.title)} — cover" loading="lazy"><div><h3>${e(x.title)}</h3><p class="meta">${[x.artist,x.releaseDate||x.year,x.label,x.format].filter(Boolean).map(e).join(' · ')}</p>${localized(x.notes)?`<p>${e(localized(x.notes))}</p>`:''}${link(x.url,t('Listen / Details','試聴・詳細'))}${renderAttachments(x.attachments)}</div></article>`).join('') : `<p class="muted">${t('No entries yet.','まだ登録がありません。')}</p>`;
      f.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.filter;draw();}));
    }
    draw();
  } else if(['media','news','blog'].includes(page)){
    const labels={media:t('Media / Press','メディア掲載・出演'),news:t('News','ニュース'),blog:t('Blog','ブログ')};
    const list=(data[page]||[]).filter(x=>!String(x.id).startsWith('live-archive-images-')).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    const article=x=>`<article class="project"><h3>${e(x.title)}</h3><p class="meta">${e([x.date,x.outlet].filter(Boolean).join(' · '))}</p>${localized(x.body)?e(localized(x.body)).split(/\n\n+/).map(v=>`<p>${v.replace(/\n/g,'<br>')}</p>`).join(''):''}${page==='blog'?'':link(x.url,t('Read / Listen / Details','記事・音源・詳細'))}${renderAttachments(x.attachments)}</article>`;
    const empty=`<p class="muted">${t('No entries yet.','現在、掲載記事はありません。')}</p>`;
    if(page!=='blog'||!list.length){c.innerHTML=`<h2>${labels[page]}</h2>${list.length?list.map(article).join(''):empty}`;}
    else{
      const groups=new Map();
      for(const x of list){const match=String(x.date||'').match(/^(\d{4})-(0[1-9]|1[0-2])(?:-|$)/);const year=match?match[1]:'unknown',month=match?match[2]:'unknown';if(!groups.has(year))groups.set(year,new Map());const months=groups.get(year);if(!months.has(month))months.set(month,[]);months.get(month).push(x);}
      c.innerHTML=`<h2>${labels[page]}</h2><div id="blog-archive"></div>`;
      const root=document.getElementById('blog-archive');
      let firstYear=true;
      for(const [year,months] of groups){const y=document.createElement('details');y.className='blog-year';const ys=document.createElement('summary');ys.style.cursor='pointer';ys.style.padding='12px 0';ys.textContent=(year==='unknown'?t('Undated','日付不明'):year+t('','年'))+' ('+[...months.values()].reduce((n,a)=>n+a.length,0)+')';y.append(ys);root.append(y);let firstMonth=true;
        for(const [month,posts] of months){const m=document.createElement('details');m.className='blog-month';m.style.marginLeft='1em';const ms=document.createElement('summary');ms.style.cursor='pointer';ms.style.padding='8px 0';ms.textContent=(month==='unknown'?t('Undated','日付不明'):t(year+'-'+month,Number(month)+'月'))+' ('+posts.length+')';const body=document.createElement('div');m.append(ms,body);y.append(m);const update=()=>{if(y.open&&m.open){if(!body.hasChildNodes())body.innerHTML=posts.map(article).join('');}else body.replaceChildren();};m.addEventListener('toggle',update);y.addEventListener('toggle',update);if(firstYear&&firstMonth)m.open=true;firstMonth=false;}
        if(firstYear)y.open=true;firstYear=false;
      }
    }
  } else if(page==='projects'){
    c.innerHTML=`<h2>${t('Projects','プロジェクト')}</h2>${(data.projects||[]).map(x=>`<section class="project"><h3>${e(x.name)}</h3><p>${e(localized(x.description))}</p>${link(x.url,t('Website','ウェブサイト'))}${renderAttachments(x.attachments)}</section>`).join('')}`;
  } else if(page==='live'||page==='pastLive'){
    const live=(data[page]||[]).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)));
    const entry=x=>`<article class="project live-entry"><h3>${e(x.date)}${x.title&&x.title!=='公演情報未確認'?' — '+e(x.title):''}</h3>${x.venue||x.city?`<p>${e(x.venue||'')}${x.city?' · '+e(x.city):''}</p>`:''}${x.performers?`<p class="live-performers">${e(x.performers)}</p>`:''}${x.status==='告知のみ'?`<p class="live-status">${t('Announcement record','告知記録')}</p>`:''}${x.status==='中止'||x.status==='出演辞退'?`<p class="live-status">${e(x.status)}</p>`:''}${x.url?link(x.url,t('Details','詳細')):''}${renderAttachments(x.attachments)}</article>`;
    const years=[...new Set(live.map(x=>String(x.date||'').slice(0,4)))].filter(y=>/^\d{4}$/.test(y));
    if(page==='pastLive' && years.length){
      if(!years.includes(selectedLiveYear)) selectedLiveYear=years[0];
      c.innerHTML=`<h2>${t('Past Live','過去のライブ')}</h2><label for="live-year-select">${t('Year','年を選択')}</label> <select id="live-year-select">${years.map(y=>`<option value="${e(y)}" ${y===selectedLiveYear?'selected':''}>${e(y)}</option>`).join('')}</select><div id="live-year-content"></div>`;
      const drawYear=()=>{
        const subset=live.filter(x=>String(x.date||'').slice(0,4)===selectedLiveYear);
        const target=document.getElementById('live-year-content');
        target.innerHTML=`<h3 class="live-year">${e(selectedLiveYear)} <span class="live-status">${subset.length} ${t('records','件')}</span></h3>${subset.map(entry).join('')}`;
        const gallery=(data.media||[]).filter(x=>x.id==='live-archive-images-'+selectedLiveYear).flatMap(x=>x.attachments||[]);
        if(gallery.length)target.insertAdjacentHTML('beforeend',`<section class="project archive-gallery"><h3>${t('Archive images','アーカイブ画像')} (${gallery.length})</h3><p class="muted">${t('Images from posts in this year; event dates may differ.','この年の投稿画像です。公演日とは異なる場合があります。')}</p>${renderAttachments(gallery)}</section>`);
        target.querySelectorAll('.attachments figure img').forEach(img=>{const a=document.createElement('a');a.href=img.src;a.target='_blank';a.rel='noopener noreferrer';img.replaceWith(a);a.append(img);});
      };
      document.getElementById('live-year-select').onchange=ev=>{selectedLiveYear=ev.target.value;drawYear();}; drawYear();
    }else c.innerHTML=`<h2>${page==='pastLive'?t('Past Live','過去のライブ'):t('Live','ライブ')}</h2>${live.length?live.map(entry).join(''):`<p>${t('No performances currently listed.','現在掲載中の公演情報はありません。')}</p>`}`;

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
