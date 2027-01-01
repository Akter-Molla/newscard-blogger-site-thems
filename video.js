/* ভিডিও গ্যালারি v2: Blogger-এর "Video slides" গ্যাজেটের লিংক থেকে তৈরি হয়।
   শিরোনাম "বিভাগ | নাম" আকারে লিখলে বিভাগ ফিল্টার দেখাবে। */
(function(){
var list=document.querySelector('#video-slides .vlist'),sec=document.getElementById('video-sec');
if(!list||sec.getAttribute('data-ready'))return;
sec.setAttribute('data-ready','1');

function parse(url){
  var m=url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/);
  if(m)return{id:m[1],type:'YouTube',thumb:'https://i.ytimg.com/vi/'+m[1]+'/hqdefault.jpg',src:'https://www.youtube.com/embed/'+m[1]+'?autoplay=1&rel=0&playsinline=1'};
  m=url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]{20,})/);
  if(m)return{id:m[1],type:'Drive',thumb:'https://drive.google.com/thumbnail?id='+m[1]+'&sz=w1280',src:'https://drive.google.com/file/d/'+m[1]+'/preview'};
  return null;
}
var all=[].map.call(list.querySelectorAll('a'),function(a){
  var v=parse(a.href);if(!v)return null;
  var p=a.textContent.split('|');
  v.cat=p.length>1?p.shift().trim():'';v.title=p.join('|').trim()||'ভিডিও';v.url=a.href;
  return v;
}).filter(Boolean);
if(!all.length){sec.hidden=true;return}

var css=
'#video-sec .vg{margin:36px 0 16px;padding:22px;border-radius:24px;color:#fff;background:radial-gradient(500px 300px at 100% 0,rgba(225,29,72,.35),transparent 70%),linear-gradient(145deg,#0b1020,#1b1230)}'+
'#video-sec h2{color:#fff;margin:0 0 14px;text-align:center;font-size:clamp(21px,3vw,30px)}'+
'.vg button,.vg a{font:inherit;cursor:pointer;color:#fff;text-decoration:none}'+
'.vg-cats,.vg-strip{display:flex;overflow-x:auto;scrollbar-width:none}.vg-cats{gap:8px;justify-content:safe center;margin-bottom:14px}'+
'.vg-chip{flex:none;border:1px solid rgba(255,255,255,.28);background:transparent;border-radius:99px;padding:5px 16px;font-size:14px}.vg-chip.on{background:#e11d48;border-color:#e11d48}'+
'.vg-stage{position:relative;max-width:820px;margin:0 auto;aspect-ratio:16/9;border-radius:16px;overflow:hidden;background:#000;box-shadow:0 18px 44px rgba(0,0,0,.5)}'+
'.vg-stage>*,.vg-stage img{position:absolute;top:0;left:0;width:100%;height:100%;border:0}.vg-stage img{object-fit:cover}'+
'.vg-play{background:linear-gradient(transparent 50%,rgba(0,0,0,.6))}.vg-play:after{content:"▶";position:absolute;top:50%;left:50%;width:74px;height:74px;margin:-37px 0 0 -37px;border-radius:50%;background:#e11d48;font-size:28px;line-height:74px;text-indent:5px;box-shadow:0 0 0 10px rgba(225,29,72,.28)}'+
'.vg-info{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;max-width:820px;margin:12px auto}'+
'.vg-title{font-weight:700;font-size:18px}.vg-meta{font-size:13px;color:#b9bfd3}'+
'.vg-acts{display:flex;flex-wrap:wrap;gap:6px}.vg-acts>*{border:0;border-radius:10px;background:rgba(255,255,255,.12);padding:7px 12px;font-size:13px}'+
'.vg-row{display:flex;align-items:center;gap:8px}.vg-arrow{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.14);font-size:22px}'+
'.vg-strip{position:relative;flex:1;min-width:0;gap:10px;scroll-behavior:smooth;padding:4px}'+
'.vg-item{flex:0 0 172px;text-align:left;border:0;background:none;padding:0;opacity:.72}.vg-item:hover,.vg-item.on{opacity:1}'+
'.vg-pic{display:block;position:relative;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#222a45}.vg-pic img{width:100%;height:100%;object-fit:cover}'+
'.vg-item.on .vg-pic{outline:3px solid #ff4d6d}.vg-seen{position:absolute;right:5px;bottom:5px;background:rgba(0,0,0,.75);border-radius:99px;font-size:11px;padding:1px 8px}'+
'.vg-name{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;line-height:1.45;margin-top:6px}'+
'@media(max-width:600px){#video-sec .vg{padding:16px 10px;border-radius:18px}.vg-arrow{display:none}.vg-item{flex-basis:138px}.vg-play:after{transform:scale(.75)}.vg-info{justify-content:center;text-align:center}.vg-acts{justify-content:center}}';
var style=document.createElement('style');style.textContent=css;document.head.appendChild(style);

function el(tag,cls,text,parent){
  var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;
  if(tag==='button')e.type='button';if(parent)parent.appendChild(e);return e;
}
function picture(v,parent){
  var i=el('img','',null,parent);i.alt='';i.loading='lazy';i.onerror=function(){i.remove()};i.src=v.thumb;
}
var seen=[];
try{seen=JSON.parse(localStorage.getItem('ncpSeen'))||[]}catch(e){}

var head=list.parentNode.querySelector('h2'),root=el('div','vg');
if(head)root.appendChild(head);
var catBar=el('div','vg-cats',null,root),stage=el('div','vg-stage',null,root),info=el('div','vg-info',null,root);
var text=el('div','',null,info),title=el('div','vg-title',null,text),meta=el('div','vg-meta',null,text),acts=el('div','vg-acts',null,info);
var row=el('div','vg-row',null,root),prev=el('button','vg-arrow','‹',row),strip=el('div','vg-strip',null,row),next=el('button','vg-arrow','›',row);
prev.setAttribute('aria-label','আগের ভিডিও');next.setAttribute('aria-label','পরের ভিডিও');
list.parentNode.insertBefore(root,list);list.remove();

var shown=all,cur=0,playing=false;
var wa=el('a','','WhatsApp',acts),fb=el('a','','Facebook',acts),copy=el('button','','লিংক কপি',acts),open=el('a','','মূল লিংক ↗',acts);
[wa,fb,open].forEach(function(a){a.target='_blank';a.rel='noopener'});
copy.onclick=function(){
  var done=function(t){copy.textContent=t;setTimeout(function(){copy.textContent='লিংক কপি'},1800)};
  if(!navigator.clipboard)return done('কপি হয়নি');
  navigator.clipboard.writeText(shown[cur].url).then(function(){done('কপি হয়েছে ✓')},function(){done('কপি হয়নি')});
};

function mark(){
  [].forEach.call(strip.children,function(b,i){
    var on=i===cur,pic=b.firstChild,tag=pic.querySelector('.vg-seen');
    b.className='vg-item'+(on?' on':'');b.setAttribute('aria-current',on);
    if(!tag&&seen.indexOf(shown[i].id)>-1)el('span','vg-seen','✓ দেখেছেন',pic);
  });
}
function play(){
  var v=shown[cur];stage.textContent='';
  var f=el('iframe','',null,stage);f.title=v.title;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.src=v.src;playing=true;
  if(seen.indexOf(v.id)<0){seen.push(v.id);try{localStorage.setItem('ncpSeen',JSON.stringify(seen.slice(-100)))}catch(e){}}
  mark();
}
function show(i){
  cur=(i+shown.length)%shown.length;playing=false;
  var v=shown[cur];stage.textContent='';picture(v,stage);
  var b=el('button','vg-play',null,stage);b.setAttribute('aria-label','চালান: '+v.title);b.onclick=play;
  title.textContent=v.title;
  meta.textContent=(v.cat?v.cat+' · ':'')+v.type+' · '+(cur+1).toLocaleString('bn-BD')+'/'+shown.length.toLocaleString('bn-BD');
  var u=encodeURIComponent(v.url);
  wa.href='https://wa.me/?text='+encodeURIComponent(v.title+' '+v.url);
  fb.href='https://www.facebook.com/sharer/sharer.php?u='+u;open.href=v.url;
  mark();
  var t=strip.children[cur];
  strip.scrollLeft=t.offsetLeft-(strip.clientWidth-t.offsetWidth)/2;   // পেজ না নড়িয়ে শুধু স্লাইডার সরে
}
function fill(items){
  shown=items;strip.textContent='';
  items.forEach(function(v,i){
    var b=el('button','vg-item',null,strip),pic=el('span','vg-pic',null,b);picture(v,pic);
    el('span','vg-name',v.title,b);b.onclick=function(){show(i);play()};
  });
  row.hidden=items.length<2;prev.hidden=next.hidden=items.length<2;
  show(0);
}
prev.onclick=function(){show(cur-1)};next.onclick=function(){show(cur+1)};
root.tabIndex=0;
root.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)});
window.addEventListener('hashchange',function(){if(playing)show(cur)});   // এডিটরে গেলে ভিডিও বন্ধ

var cats=all.map(function(v){return v.cat}).filter(function(c,i,a){return c&&a.indexOf(c)===i});
if(cats.length){
  ['সব'].concat(cats).forEach(function(c,i){
    var b=el('button','vg-chip'+(i?'':' on'),c,catBar);
    b.onclick=function(){
      [].forEach.call(catBar.children,function(x){x.className='vg-chip'+(x===b?' on':'')});
      fill(i?all.filter(function(v){return v.cat===c}):all);
    };
  });
}else catBar.remove();
fill(all);

var quick=document.querySelector('.quick');
if(quick){var q=el('button','','ভিডিও',quick);q.setAttribute('data-go','video-sec')}
})();
