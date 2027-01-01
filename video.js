/* ভিডিও স্লাইড: Blogger Layout-এর "Video slides" গ্যাজেটের লিংক থেকে স্লাইডার বানায় */
(function(){
var list=document.querySelector('#video-slides .vlist');
if(!list||list.className.indexOf('vtrack')>-1)return;

function parse(url){
  var m=url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/);
  if(m)return{thumb:'https://i.ytimg.com/vi/'+m[1]+'/hqdefault.jpg',src:'https://www.youtube.com/embed/'+m[1]+'?autoplay=1&rel=0&playsinline=1'};
  m=url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]{20,})/);
  if(m)return{thumb:'https://drive.google.com/thumbnail?id='+m[1]+'&sz=w640',src:'https://drive.google.com/file/d/'+m[1]+'/preview'};
  return null;
}

// থাম্বনেইল দেখায়; চাপলে তবেই ভিডিও লোড হয়, তাই পেজ হালকা থাকে
function poster(box,v,title){
  box.textContent='';
  var img=document.createElement('img'),b=document.createElement('button');
  img.src=v.thumb;img.alt=title;img.loading='lazy';img.onerror=function(){img.remove()};
  b.type='button';b.setAttribute('aria-label','চালান: '+title);
  b.onclick=function(){
    stopAll();
    var f=document.createElement('iframe');
    f.title=title;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.src=v.src;
    box.textContent='';box.appendChild(f);
  };
  box.appendChild(img);box.appendChild(b);
}

var items=[];
function stopAll(){items.forEach(function(x){if(x.box.querySelector('iframe'))poster(x.box,x.v,x.title)})}

[].slice.call(list.children).forEach(function(li){
  var a=li.querySelector('a'),v=a&&parse(a.href);
  if(!v){li.remove();return}   // ইউটিউব বা ড্রাইভ ছাড়া অন্য লিংক বাদ
  var title=a.textContent.trim(),box=document.createElement('div'),t=document.createElement('span');
  box.className='vbox';t.className='vtitle';t.textContent=title;
  li.textContent='';li.appendChild(box);li.appendChild(t);
  items.push({li:li,box:box,v:v,title:title});
  poster(box,v,title);
});
if(!items.length){document.getElementById('video-sec').hidden=true;return}

list.className+=' vtrack';
var wrap=document.createElement('div');wrap.className='vwrap';
list.parentNode.insertBefore(wrap,list);wrap.appendChild(list);

function arrow(cls,label,text,dir){
  var b=document.createElement('button');b.type='button';b.className='varrow '+cls;
  b.setAttribute('aria-label',label);b.textContent=text;
  b.onclick=function(){stopAll();list.scrollBy({left:dir*(items[0].li.offsetWidth+14),behavior:'smooth'})};
  wrap.appendChild(b);return b;
}
var prev=arrow('prev','আগের ভিডিও','‹',-1),next=arrow('next','পরের ভিডিও','›',1);
function update(){
  prev.hidden=list.scrollLeft<5;
  next.hidden=list.scrollLeft+list.clientWidth>list.scrollWidth-5;
}
list.addEventListener('scroll',update);window.addEventListener('resize',update);
window.addEventListener('hashchange',stopAll);   // এডিটরে গেলে ভিডিও বন্ধ
update();

var quick=document.querySelector('.quick');
if(quick){var q=document.createElement('button');q.type='button';q.setAttribute('data-go','video-sec');q.textContent='ভিডিও';quick.appendChild(q)}
})();
