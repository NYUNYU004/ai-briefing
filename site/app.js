"use strict";

const $ = (id) => document.getElementById(id);
const paths = {
  all:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  home:'<path d="m3 11 9-8 9 8M6 10v10h12V10m-8 10v-6h4v6"/>',
  news:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 7h4v4H7Zm7 0h3m-3 4h3M7 15h10M7 18h7"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-8z"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 3 3-4 6 5"/>',
  youtube:'<path fill="#f02720" stroke="none" d="M22 7q.5 5 0 10a3.1 3.1 0 0 1-3 2.6q-7 .6-14 0A3.1 3.1 0 0 1 2 17q-.5-5 0-10a3.1 3.1 0 0 1 3-2.6q7-.6 14 0A3.1 3.1 0 0 1 22 7Z"/><path fill="white" stroke="none" d="m10 8 6 4-6 4z"/>',
  instagram:'<rect stroke="#cb4384" x="3" y="3" width="18" height="18" rx="5"/><circle stroke="#a64bac" cx="12" cy="12" r="4"/><circle fill="#ed8658" stroke="none" cx="17" cy="7" r="1.2"/>',
  adobe:'<path fill="#eb342b" stroke="none" d="M2 3h8L2 21zm12 0h8v18zm-2 7 5 11h-4l-1.5-4H8z"/>',
  chat:'<path d="M21 11a8.7 8.7 0 0 1-9 9 10 10 0 0 1-3.8-.7L3 21l1.5-4.9A9 9 0 1 1 21 11Z"/>',
  community:'<circle cx="12" cy="8" r="3"/><path d="M6 20v-2a6 6 0 0 1 12 0v2M4 6a3 3 0 0 0 0 6m16-6a3 3 0 0 1 0 6M3 15a4 4 0 0 0-1 3m19-3a4 4 0 0 1 1 3"/>',
  gift:'<path d="M3 10h18v4H3zm2 4v7h14v-7M12 10v11m0-11C2 10 5 1 9 5l3 5Zm0 0c10 0 7-9 3-5l-3 5Z"/>',
  layers:'<path d="m12 3 10 5-10 5L2 8zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  refresh:'<path d="M20 8a8 8 0 1 0 .5 7M20 3v5h-5"/>',
  moon:'<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>',
  settings:'<path d="m10 3-.8 2.7-2 .9-2.6-.9-2 3.4 1.9 2v2l-1.9 2 2 3.4 2.6-.9 2 .9.8 2.5h4l.8-2.5 2-.9 2.6.9 2-3.4-1.9-2v-2l1.9-2-2-3.4-2.6.9-2-.9L14 3z"/><circle cx="12" cy="12" r="3"/>',
  more:'<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
  bookmark:'<path d="M6 4h12v16l-6-4-6 4z"/>',
  star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>'
};
const icon = (name, size = 18) => '<svg aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (paths[name] || paths.all) + '</svg>';
const categories = [
  ['news','주목받는 AI 뉴스','news','news'],
  ['updates','신기능 업데이트','bolt','news','var(--violet)'],
  ['visual','영상·이미지 AI','image','news','var(--violet)'],
  ['youtube','YouTube','youtube','sns'],
  ['instagram','Instagram','instagram','sns'],
  ['design','Adobe·디자인','adobe','news'],
  ['dc','특이점이 온다 인기 개념글','chat','community'],
  ['community','AI 커뮤니티','community','community','var(--violet)'],
  ['benefits','무료 AI·혜택','gift','news','#a67a1c'],
  ['focus','집중 보도','layers','news','var(--violet)']
];
const tabs = [['all','전체','all'],['news','뉴스','news'],['sns','SNS','chat'],['community','커뮤니티','community']];
const personal = [['favorites','즐겨찾기','star'],['read','읽은 항목','check'],['later','나중에 읽기','clock']];
const gallery = 'https://gall.dcinside.com/mgallery/board/lists/?id=thesingularity&exception_mode=recommend';
const labels = {midnight:'미드나잇 블루',obsidian:'옵시디언',light:'라이트',system:'시스템'};
const ints = (value, min, max, fallback) => Number.isInteger(Number(value)) && Number(value) >= min && Number(value) <= max ? Number(value) : fallback;
const escapeText = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const safeURL = (value) => {
  try { const url = new URL(value); return url.protocol === 'https:' || url.protocol === 'http:' ? url : null; }
  catch { return null; }
};
const number = (value) => Number.isFinite(value) ? value.toLocaleString('ko-KR') : '';
const dateFormat = new Intl.DateTimeFormat('ko-KR',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Seoul'});
const dateOnlyFormat = new Intl.DateTimeFormat('ko-KR',{dateStyle:'medium',timeZone:'Asia/Seoul'});
const dayFormat = new Intl.DateTimeFormat('ko-KR',{dateStyle:'full',timeZone:'Asia/Seoul'});
const formatted = (value) => value && Number.isFinite(Date.parse(value)) ? dateFormat.format(new Date(value)) : '';
const keys = categories.map(([key]) => key);
const positions = (data) => [...new Set([...(Array.isArray(data) ? data.filter(key => keys.includes(key)) : []), ...keys])];
const list = (value) => Array.isArray(value) ? [...new Set(value.filter(item => typeof item === 'string'))] : [];
const orders = ['latest','popular','likes','comments','views'];
function normalize(data = {}) {
  if (!data || typeof data !== 'object') throw new Error('잘못된 설정');
  const sort = Object.fromEntries(Object.entries(data.sort || {}).filter(([key,value]) => keys.includes(key) && orders.includes(value)));
  const links = (Array.isArray(data.links) ? data.links : []).filter(item => item && typeof item.title === 'string' && safeURL(item.url))
    .map(item => cleanLink(item.title, item.url)).filter(Boolean);
  const saved = Object.fromEntries(Object.entries(data.saved || {}).filter(([key,item]) => safeURL(key) && item && safeURL(item.url) && key === item.url && typeof item.title === 'string')
    .map(([key,item]) => [key,{...item,related:Array.isArray(item.related) ? item.related.filter(Boolean) : []}]));
  return {theme:Object.hasOwn(labels,data.theme) ? data.theme : 'midnight',size:ints(data.size,12,19,14),density:ints(data.density,8,22,14),
    brightness:ints(data.brightness,0,24,0),glass:ints(data.glass,82,100,96),count:ints(data.count,1,10,5),thumbs:data.thumbs !== false,
    order:positions(data.order),hidden:list(data.hidden).filter(key => keys.includes(key)),folded:list(data.folded).filter(key => keys.includes(key)),
    favorites:list(data.favorites),read:list(data.read),later:list(data.later),sort,links,saved};
}
function cleanLink(title,raw) {
  const url = safeURL(raw);
  if (!url) return null;
  const host = url.hostname.replace(/^www\./,'');
  const youtube = host === 'youtube.com' || host === 'youtu.be';
  const instagram = host === 'instagram.com';
  const channel = youtube && /^\/(?:channel\/|@|c\/|user\/)/.test(url.pathname);
  url.hash = '';
  return {title:title.trim().slice(0,160) || host,url:url.href,source:instagram ? 'Instagram' : youtube ? 'YouTube' : host,
    categories:[instagram ? 'instagram' : youtube ? 'youtube' : 'community'],label:channel ? '관심 채널' : '직접 등록'};
}
const storageKey = 'ai-briefing.v1';
let prefs;
try { prefs = normalize(JSON.parse(localStorage.getItem(storageKey) || '{}')); }
catch { prefs = normalize(); }
let view = {tab:'all',card:'',personal:'',query:'',source:'',category:'',order:''};
let snapshot = {items:[],sources:[],intervalMinutes:60};
let loadingError = false;
let dialogState = '';
let filtersOpen = false;
let toastTimer;
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const root = document.documentElement;
  root.dataset.theme = prefs.theme === 'system' ? (systemTheme.matches ? 'obsidian' : 'light') : prefs.theme;
  for (const [key,value] of Object.entries({'--size':prefs.size + 'px','--row':prefs.density + 'px','--shift':prefs.brightness + '%','--glass':prefs.glass + '%'}))
    root.style.setProperty(key,value);
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
}
function persist() {
  try { localStorage.setItem(storageKey,JSON.stringify(prefs)); }
  catch { toast('브라우저에 설정을 저장할 수 없습니다. 설정을 JSON으로 내보낼 수 있습니다.'); }
  applyTheme();
}
function toast(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  toastTimer = setTimeout(() => {$('toast').textContent = '';},3500);
}
const button = (action, value, text, attrs = '') => '<button type="button" data-action="' + action + '" data-value="' + escapeText(value) + '" ' + attrs + '>' + text + '</button>';
const nav = (action,value,label,glyph,active,extra='') => button(action,value,icon(glyph) + '<span>' + escapeText(label) + '</span>' + extra,'class="nav-button" aria-current="' + active + '"');
const actionIcon = (action,value,label,glyph,extra='') => button(action,value,icon(glyph,17),'class="icon-button ' + extra + '" aria-label="' + escapeText(label) + '" title="' + escapeText(label) + '"');
const external = (value,label,attrs='') => {
  const url = safeURL(value);
  return url ? '<a href="' + escapeText(url.href) + '" target="_blank" rel="noopener noreferrer" ' + attrs + '>' + escapeText(label) + '</a>' : escapeText(label);
};
const isRecent = (value,hours) => Number.isFinite(Date.parse(value)) && Date.now() - Date.parse(value) <= hours * 3600000 && Date.parse(value) <= Date.now();
const hot = (item) => {
  if (item.categories?.includes('dc')) return item.recommendations != null && item.comments != null ? item.recommendations + item.comments : null;
  return item.score ?? item.views ?? item.related?.length ?? null;
};
const dateValue = (item) => Date.parse(item.date) || 0;
const scoreFor = (item,order) => ({popular:hot(item),likes:item.recommendations,comments:item.comments,views:item.views})[order] ?? -1;
const defaults = (key) => key === 'dc' || key === 'focus' ? 'popular' : 'latest';
function sortItems(items,order) {
  return [...items].sort((a,b) => (order === 'latest' ? 0 : scoreFor(b,order) - scoreFor(a,order)) || dateValue(b) - dateValue(a));
}
function itemsFor(key,items) {
  return items.filter(item => item.categories?.includes(key) && (key !== 'dc' || isRecent(item.date,72)) &&
    (key !== 'benefits' || ((!item.expires || Date.parse(item.expires) >= Date.now()) && (!item.reviewUntil || Date.parse(item.reviewUntil) >= Date.now()))));
}
function unique(items) {
  return Array.from(new Map(items.map(item => [item.url,item])).values());
}
function allItems() {
  return unique([...prefs.links,...snapshot.items]);
}
function renderNav(items) {
  $('sidebar').innerHTML = '<button class="brand" data-action="section" data-value="all"><img src="./icon.svg" alt=""><span>AI 브리핑<small>AI Briefing</small></span></button>'
    + '<div class="nav-group">' + nav('section','all','홈','home',view.tab === 'all' && !view.card && !view.personal)
    + personal.map(([key,label,glyph])=>nav('personal',key,label,glyph,view.personal===key)).join('') + '</div>'
    + '<div class="nav-group"><div class="nav-label">카테고리</div>'
    + categories.map(([key,label,glyph])=>nav('card',key,key==='dc'?'특이점이 온다':label,glyph,view.card===key,'<span class="count">' + itemsFor(key,items).length + '</span>')).join('') + '</div>'
    + '<div class="nav-group">' + nav('settings','','설정','settings',false) + '</div><div class="side-theme">'
    + button('theme','',icon('moon') + labels[prefs.theme]) + '</div>';
  const tabButtons = tabs.map(([key,label,glyph]) => button('section',key,icon(glyph) + '<span>' + label + '</span>',
    'class="tab" aria-current="' + (view.tab===key && !view.personal && !view.card) + '"')).join('');
  $('tabs').innerHTML = tabButtons;
  $('bottom').innerHTML = tabButtons + button('menu','',icon('settings') + '<span>내 메뉴</span>','aria-current="' + Boolean(view.personal) + '"');
}
function options(values,current) {
  return values.map(([key,label]) => '<option value="' + escapeText(key) + '"' + (key===current?' selected':'') + '>' + escapeText(label) + '</option>').join('');
}
function renderResults(items) {
  const sources = [...new Set(items.map(item => item.source))].sort((a,b)=>a.localeCompare(b,'ko'));
  const filterCount = [view.category,view.source,view.order].filter(Boolean).length;
  const filterButton = button('toggle-filters','','필터' + (filterCount ? ' · ' + filterCount : '') + (filtersOpen ? ' ▴' : ' ▾'),
    'class="filter-toggle" aria-controls="filter-fields" aria-expanded="' + filtersOpen + '"');
  const filters = '<div id="filter-fields" class="filters"' + (filtersOpen ? '' : ' hidden') + '><select aria-label="카테고리 필터" data-filter="category">' +
    options([['','모든 카테고리'],...categories.map(([key,label])=>[key,label])],view.category) + '</select><select aria-label="출처 필터" data-filter="source">' +
    options([['','모든 출처'],...sources.map(name=>[name,name])],view.source) + '</select><select aria-label="정렬" data-filter="order">' +
    options([['','카드 기본 정렬'],['latest','최신순'],['popular','인기순']],view.order) + '</select></div>';
  $('results').innerHTML = (view.card || view.personal ? button('section',view.tab,'← 대시보드','class="back"') : '<span></span>') + filterButton + filters;
}
function renderRow(item,index,key,order) {
  const isRead = prefs.read.includes(item.url);
  const fresh = !isRead && isRecent(item.date,24);
  const rank = key === 'dc' && order !== 'latest' && scoreFor(item,order) >= 0;
  const thumbnail = prefs.thumbs && safeURL(item.image) ? '<img src="' + escapeText(item.image) + '" loading="lazy" alt="">' : '';
  const metrics = [['추천',item.recommendations,'likes'],['댓글',item.comments,'comments'],['조회',item.views,'views'],['점수',item.score,''],['',item.duration,'']];
  const displayDate = item.dateOnly && formatted(item.date) ? dateOnlyFormat.format(new Date(item.date)) : formatted(item.date);
  const meta = [item.source,displayDate,item.label].filter(Boolean).map(value=>'<span>' + escapeText(value) + '</span>').join('<span class="meta-divider" aria-hidden="true">·</span>');
  const values = metrics.filter(([,value])=>value !== null && value !== undefined && value !== '').map(([label,value,css])=>
    '<span class="' + css + '">' + (label ? label + ' ' : '') + escapeText(typeof value === 'number' ? number(value) : value) + '</span>').join('');
  const official = item.officialRank && safeURL(item.officialRankUrl) ? external(item.officialRankUrl,'공식 ' + item.officialRank + '위') : '';
  const relatedItems = Array.isArray(item.related) ? item.related : [];
  const related = relatedItems.length ? '<details class="related"><summary>관련 기사 ' + relatedItems.length + '건</summary>' +
    relatedItems.map(link=>external(link.url,link.source + ' · ' + link.title,'data-action="visit" data-value="' + escapeText(link.url) + '"')).join('') + '</details>' : '';
  return '<article class="row' + (isRead ? ' read':'') + (fresh ? ' fresh':'') + '">'
    + (rank ? '<span class="rank">' + (index+1) + '위</span>' : '') + thumbnail + '<div class="row-main">'
    + (fresh ? '<span class="new-dot" aria-label="신규"></span>' : '')
    + external(item.url,item.title,'class="headline" data-action="visit" data-value="' + escapeText(item.url) + '"')
    + '<div class="meta">' + meta + values + official + '</div>'
    + (item.conditions ? '<p class="meta">' + escapeText(item.conditions) + (item.expires ? ' · 만료 ' + formatted(item.expires) : '') + '</p>' : '')
    + related + '</div>' + actionIcon('item',item.url,'항목 옵션','bookmark',prefs.favorites.includes(item.url)||prefs.later.includes(item.url)?'saved':'') + '</article>';
}
function cardNote(key) {
  if (key === 'dc') {
    const status = snapshot.sources.find(source=>source.id==='dc');
    return '디시인사이드 · 최근 3일 · ' + ({popular:'추천+댓글 자체 순위',likes:'추천순',comments:'댓글순',views:'조회순',latest:'최신순'})[view.order || prefs.sort.dc || 'popular']
      + (status && status.state !== 'ok' ? ' · ' + escapeText(status.detail) : '');
  }
  if (key === 'instagram') return '계정, 게시물, Reels 링크를 직접 등록할 수 있습니다.';
  if (key === 'focus') return '유사 제목 · 서로 다른 언론사 기사 묶음';
  if (key === 'youtube') return '공개 채널 피드 · 관심 채널은 내 메뉴에서 관리';
  return '';
}
function renderCard(key,label,glyph,color,items,full=false) {
  const order = view.order || prefs.sort[key] || defaults(key);
  const sorted = sortItems(items,order);
  const folded = !full && prefs.folded.includes(key);
  const count = full ? (key==='dc' ? 10 : sorted.length) : prefs.count;
  const note = cardNote(key);
  const rows = sorted.length ? sorted.slice(0,count).map((item,index)=>renderRow(item,index,key,order)).join('') : '<p class="empty">' +
    (view.query || view.source || view.category ? '조건에 맞는 항목이 없습니다.' : key==='dc' ? '최근 3일에 해당하는 수집 항목이 없습니다.' :
      key==='instagram' ? '등록한 Instagram 링크가 없습니다.' : key==='focus' ? '여러 언론사가 보도한 동일 이슈가 확인되면 표시됩니다.' : '표시할 항목이 없습니다. 수집 상태를 확인할 수 있습니다.') + '</p>';
  const first = key==='dc' ? external(gallery,'갤러리 바로가기 ↗') : key==='instagram'||key==='youtube' ? button('links',key,key==='instagram'?'링크 등록':'관심 채널') : '';
  const last = full ? '' : button('card',key,'전체 보기 →');
  return '<section class="card' + (folded?' collapsed':'') + '"><header class="card-head"><span class="category-icon"'
    + (color ? ' style="--category:' + color + '"' : '') + '>' + icon(glyph,27) + '</span><h2>' + escapeText(label) + '</h2><span class="count">' + sorted.length
    + '건</span>' + actionIcon('card-menu',key,label + ' 더보기','more') + '</header>'
    + (folded ? '' : (note ? '<p class="card-note">' + note + '</p>' : '') + '<div>' + rows + '</div>'
    + (first || last ? '<footer class="card-footer">' + first + last + '</footer>' : '')) + '</section>';
}
function renderStatus() {
  const last = formatted(snapshot.lastSuccess);
  const failed = snapshot.sources.filter(source=>source.state==='error');
  const required = snapshot.sources.filter(source=>source.state!=='manual');
  let label = '첫 수집 대기',state = 'warning';
  if (snapshot.preview) label = '원본 확인 자료';
  if (snapshot.attemptedAt) {
    if (!last || (required.length && required.every(source => source.state==='error'))) {label='수집 실패';state='error';}
    else if (Date.now()-Date.parse(snapshot.attemptedAt) > (snapshot.intervalMinutes + 25)*60000) label='예약 수집 지연';
    else if (failed.length) label='일부 출처 오류';
    else {label='자동 수집 정상';state='ok';}
  }
  if (loadingError) {label='데이터 로드 실패';state='error';}
  $('status').textContent = label + (last ? ' · ' + last.replace(/^.*[\s.](오전|오후)/,'$1') : '');
  const parent = $('status').parentElement;
  parent.dataset.state = state;
  parent.title = label + ' · 마지막 정상 수집 ' + (last || '기록 없음');
}
function render() {
  const items = allItems();
  renderNav(items);
  renderResults(items);
  renderStatus();
  const query = view.query.normalize('NFKC').toLocaleLowerCase('ko').trim().split(/\s+/).filter(Boolean);
  const match = (item) => {
    const haystack = [item.title,item.source,item.label,item.conditions,...(Array.isArray(item.keywords)?item.keywords:[]),
      ...(Array.isArray(item.related)?item.related.map(link=>link.title):[])].join(' ').normalize('NFKC').toLocaleLowerCase('ko');
    return query.every(word=>haystack.includes(word)) && (!view.source || item.source===view.source) &&
      (!view.category || itemsFor(view.category,[item]).length);
  };
  $('cards').classList.toggle('single',Boolean(view.card||view.personal));
  if (view.personal) {
    const personalItems = unique([...Object.values(prefs.saved),...items]).filter(item=>prefs[view.personal].includes(item.url) && match(item));
    const [,label,glyph] = personal.find(([key])=>key===view.personal);
    $('cards').innerHTML = '<section class="card"><header class="card-head"><span class="category-icon">' + icon(glyph,27) +
      '</span><h2>' + label + '</h2><span class="count">' + personalItems.length + '건</span></header>' +
      (personalItems.length ? sortItems(personalItems,view.order || 'latest').map((item,index)=>renderRow(item,index,'','latest')).join('') : '<p class="empty">저장된 항목이 없습니다.</p>') + '</section>';
    return;
  }
  const cards = prefs.order.map(key=>categories.find(category=>category[0]===key)).filter(([key,,,tab]) =>
    view.card ? key===view.card : (view.category === key || !prefs.hidden.includes(key)) && (!view.category || key===view.category) && (view.tab==='all'||tab===view.tab));
  $('cards').innerHTML = cards.map(([key,label,glyph,,color])=>renderCard(key,label,glyph,color,itemsFor(key,items).filter(match),Boolean(view.card))).join('') ||
    '<section class="card"><p class="empty">이 분류에 표시할 카드가 없습니다.</p>' + button('settings','','설정에서 카드 표시 변경','class="solid"') + '</section>';
}
function modal(title,html,state) {
  dialogState = state;
  $('dialog-title').textContent = title;
  $('dialog-body').innerHTML = html;
  if (!$('dialog').open) $('dialog').showModal();
}
const actions = (html) => '<div class="dialog-actions">' + html + '</div>';
function settings() {
  const row = (label, field) => '<label class="form-row"><span>' + label + '</span>' + field + '</label>';
  const range = (label,key,min,max) => row(label,'<input type="range" data-setting="' + key + '" min="' + min + '" max="' + max + '" value="' + prefs[key] + '">');
  modal('설정',row('테마','<select data-setting="theme">' + options(Object.entries(labels),prefs.theme) + '</select>')
    + row('카드당 게시물','<select data-setting="count">' + options(Array.from({length:10},(_,i)=>[String(i+1),i+1+'건']),String(prefs.count)) + '</select>')
    + range('글자 크기','size',12,19) + range('목록 밀도','density',8,22) + range('배경 밝기','brightness',0,24)
    + range('카드 불투명도','glass',82,100) + row('썸네일 표시','<input type="checkbox" data-setting="thumbs"' + (prefs.thumbs?' checked':'') + '>')
    + '<p class="notice">즐겨찾기와 설정은 이 브라우저에 저장됩니다. PC와 모바일 간 자동 동기화는 지원되지 않으며 JSON 내보내기·가져오기로 옮길 수 있습니다.</p>'
    + actions(button('cards-settings','','카드 표시 및 순서') + button('links','all','관심 채널 및 링크 관리') + button('export','','JSON 내보내기')
      + button('import','','JSON 가져오기') + button('install','','홈 화면에 추가')) + '<input type="file" id="import-file" accept=".json,application/json" hidden>', 'settings');
}
function cardsSettings() {
  modal('카드 표시 및 순서',prefs.order.map(key=>{
    const [,label] = categories.find(category=>category[0]===key);
    return '<div class="form-row"><span>' + label + '</span><span>' + button('move-up',key,'↑','aria-label="' + label + ' 위로"') + '　' +
      button('move-down',key,'↓','aria-label="' + label + ' 아래로"') + '　' + button('hide',key,prefs.hidden.includes(key)?'표시':'숨기기') + '</span></div>';
  }).join('') + actions(button('settings','','설정으로 돌아가기')),'cards-settings');
}
function links(filter='all') {
  const allowed = prefs.links.filter(item=>filter==='all'||item.categories.includes(filter));
  modal('관심 채널 및 링크', '<p class="notice">YouTube 관심 채널, Instagram 계정·게시물·Reels, X·Discord 링크를 이 브라우저에 저장합니다. 직접 등록한 채널은 공개 자동 수집 목록에 추가되지 않습니다.</p>'
    + '<form id="link-form" class="link-form" data-filter="' + filter + '"><input name="title" maxlength="160" placeholder="표시 이름 (선택)" aria-label="표시 이름">'
    + '<input name="url" type="url" placeholder="https://…" aria-label="원본 주소" required><button class="solid" type="submit">추가</button></form>'
    + allowed.map(item=>'<div class="form-row">' + external(item.url,item.title) + button('unlink',item.url,'삭제','aria-label="' + escapeText(item.title) + ' 삭제"') + '</div>').join(''),'links:' + filter);
}
function statusDialog() {
  const stateText = {ok:'정상 수집',error:'수집 실패',manual:'수동 등록',preview:'원본 확인',waiting:'수집 대기'};
  modal('자동 수집 상태','<p class="notice">마지막 정상 수집 ' + (formatted(snapshot.lastSuccess)||'기록 없음') + '<br>최근 시도 ' +
    (formatted(snapshot.attemptedAt)||'기록 없음') + ' · 배포 시 매 ' + snapshot.intervalMinutes + '분 예약<br>새로고침은 최신 저장 데이터를 다시 불러옵니다.</p>' +
    snapshot.sources.map(source=>'<div class="source-row"><strong>' + external(source.url,source.name) + '</strong><small>' +
    escapeText(stateText[source.state]||source.state) + (source.lastSuccess ? ' · ' + formatted(source.lastSuccess) : '') +
    (source.detail ? ' · ' + escapeText(source.detail) : '') + '</small></div>').join(''),'status');
}
function cardMenu(key) {
  const [,label] = categories.find(item=>item[0]===key);
  const sort = [['latest','최신순'],['popular',key==='dc'?'추천+댓글 합산순':'인기순']];
  if (key==='dc') sort.push(['likes','추천순'],['comments','댓글순'],['views','조회순']);
  modal(label,actions(sort.map(([value,title])=>button('sort',key+':'+value,title + ((prefs.sort[key]||defaults(key))===value?' ✓':''))).join('')
    + button('fold',key,prefs.folded.includes(key)?'펼치기':'접기') + button('hide',key,prefs.hidden.includes(key)?'표시':'숨기기')
    + button('move-up',key,'앞으로 이동') + button('move-down',key,'뒤로 이동')),'card-menu');
}
function itemByURL(url) {
  return allItems().find(item=>item.url===url) || prefs.saved[url] ||
    snapshot.items.flatMap(item=>item.related||[]).find(item=>item.url===url);
}
function itemMenu(url) {
  const item = itemByURL(url);
  if (!item) return;
  modal(item.title,actions(external(item.url,'원본 열기 ↗','data-action="visit" data-value="' + escapeText(item.url) + '"')
    + [['favorites','즐겨찾기'],['later','나중에 읽기'],['read','읽음']].map(([key,label]) =>
      button(key,url,label + (prefs[key].includes(url)?' 해제': key==='read'?' 표시':' 추가'))).join('')),'item');
}
function toggle(key,value) {
  prefs[key] = prefs[key].includes(value) ? prefs[key].filter(entry=>entry!==value) : [...prefs[key],value];
}
function mark(key,url,force=false) {
  const item = itemByURL(url);
  if (!item) return;
  if (!force || !prefs[key].includes(url)) toggle(key,url);
  if (['read','later','favorites'].some(field=>prefs[field].includes(url))) prefs.saved[url] = item;
  else delete prefs.saved[url];
  persist();
}
function navigate(updates) {
  view = {tab:'all',card:'',personal:'',query:'',source:'',category:'',order:'',...updates};
  $('query').value = '';
  if ($('dialog').open) $('dialog').close();
  render();
  window.scrollTo(0,0);
}
async function refresh(manual=false) {
  const control = document.querySelector('[data-action=refresh]');
  control.disabled = true;
  try {
    const response = await fetch('./data.json',{cache:'no-store'});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    if (!Array.isArray(data.items)||!Array.isArray(data.sources)) throw new Error('잘못된 데이터');
    snapshot = data;
    loadingError = false;
    if (manual) toast('저장된 데이터로 갱신했습니다.');
  } catch {
    loadingError = true;
    if (manual) toast('저장된 데이터를 불러오지 못했습니다.');
  } finally {
    control.disabled = false;
    render();
    if ($('dialog').open && dialogState==='status') statusDialog();
  }
}
let installPrompt;
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault(); installPrompt=event;});
function install() {
  if (installPrompt) { installPrompt.prompt(); installPrompt = null; return; }
  modal('홈 화면에 추가','<p>iPhone의 Safari에서 공유 메뉴 → 홈 화면에 추가를 선택하세요. Android의 Chrome에서는 메뉴 → 홈 화면에 추가 또는 앱 설치를 선택하세요.</p>','install');
}
document.querySelectorAll('[data-icon]').forEach(element=>{element.innerHTML=icon(element.dataset.icon);});
$('query').addEventListener('input',event=>{view.query=event.target.value;render();});
document.addEventListener('keydown',event=>{
  if ((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'&&!$('dialog').open) {event.preventDefault();$('query').focus();}
});
document.addEventListener('input',event=>{
  const {setting} = event.target.dataset;
  if (!['size','density','brightness','glass'].includes(setting)) return;
  prefs[setting] = Number(event.target.value);
  persist();
});
document.addEventListener('change',async event=>{
  const {setting,filter} = event.target.dataset;
  if (filter) {view[filter]=event.target.value;render();return;}
  if (setting) {
    prefs[setting] = setting==='thumbs' ? event.target.checked : setting==='theme' ? event.target.value : Number(event.target.value);
    persist();render();return;
  }
  if (event.target.id==='import-file' && event.target.files[0]) {
    try {
      const file = event.target.files[0];
      if (file.size > 5000000) throw new Error('크기 초과');
      const incoming = JSON.parse(await file.text());
      if (incoming.version!==1 || !incoming.preferences) throw new Error('설정 형식 오류');
      prefs = normalize(incoming.preferences);
      persist();render();settings();toast('설정을 가져왔습니다.');
    } catch {event.target.value='';toast('AI 브리핑에서 내보낸 JSON 파일을 선택하세요.');}
  }
});
document.addEventListener('submit',event=>{
  if (event.target.id!=='link-form') return;
  event.preventDefault();
  const fields = new FormData(event.target);
  const item = cleanLink(String(fields.get('title')),fields.get('url'));
  const filter = event.target.dataset.filter;
  if (!item || (filter!=='all' && !item.categories.includes(filter))) {toast('선택한 플랫폼의 올바른 주소를 입력하세요.');return;}
  prefs.links=unique([...prefs.links,item]);persist();render();links(filter);toast('링크를 추가했습니다.');
});
document.addEventListener('click',event=>{
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const {action,value=''} = target.dataset;
  switch(action) {
    case 'visit': mark('read',value,true); setTimeout(render,0); return;
    case 'section': navigate({tab:value});return;
    case 'card': navigate({tab:view.tab,card:value});return;
    case 'personal': navigate({personal:value});return;
    case 'settings': settings();return;
    case 'cards-settings':cardsSettings();return;
    case 'theme':modal('테마 변경',actions(Object.entries(labels).map(([key,label])=>button('select-theme',key,label + (prefs.theme===key?' ✓':''))).join('')),'theme');return;
    case 'select-theme':prefs.theme=value;persist();render();target.closest('dialog').close();return;
    case 'status':statusDialog();return;
    case 'refresh':refresh(true);return;
    case 'close':$('dialog').close();return;
    case 'menu':modal('내 메뉴',actions(personal.map(([key,label,glyph])=>nav('personal',key,label,glyph,false)).join('')
      + button('settings','','설정') + button('theme','','테마 변경') + button('links','all','관심 채널 및 링크')),'menu');return;
    case 'links':links(value);return;
    case 'unlink':prefs.links=prefs.links.filter(item=>item.url!==value);persist();render();links(dialogState.split(':')[1]);return;
    case 'card-menu':cardMenu(value);return;
    case 'toggle-filters':filtersOpen=!filtersOpen;renderResults(allItems());document.querySelector('.filter-toggle').focus();return;
    case 'item':itemMenu(value);return;
    case 'favorites':case 'read':case 'later':mark(action,value);render();itemMenu(value);return;
    case 'sort':{const [key,order]=value.split(':');prefs.sort[key]=order;persist();render();$('dialog').close();return;}
    case 'hide':case 'fold':
      toggle(action==='hide'?'hidden':'folded',value);
      if (action==='hide'&&prefs.hidden.includes(value)&&view.card===value) view.card='';
      if (action==='fold'&&view.card===value) view.card='';
      persist();render();if(dialogState==='cards-settings') cardsSettings();else $('dialog').close();return;
    case 'move-up':case 'move-down':{
      const index=prefs.order.indexOf(value);
      const next=index+(action==='move-up'?-1:1);
      if(next>=0&&next<prefs.order.length) [prefs.order[index],prefs.order[next]]=[prefs.order[next],prefs.order[index]];
      persist();render();if(dialogState==='cards-settings') cardsSettings();else $('dialog').close();return;}
    case 'import':$('import-file').click();return;
    case 'export':{
      const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,preferences:prefs},null,2)],{type:'application/json'}));
      const link=document.createElement('a');link.href=url;link.download='ai-briefing-settings.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}
    case 'install':install();return;
  }
});
document.addEventListener('error',event=>{if(event.target instanceof HTMLImageElement&&event.target.closest('.row'))event.target.remove();},true);
function updateClock() {
  $('today').textContent = dayFormat.format(new Date());
  renderStatus();
}
applyTheme();
systemTheme.addEventListener('change',applyTheme);
updateClock();
setInterval(updateClock,60000);
render();
refresh();
