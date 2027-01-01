/* layer-tools.js : সব দিক থেকে রিসাইজ, ঘোরানো, লেয়ার ও সাজানোর টুল
   এটি app.js-এর ভেতরে (শেষ })(); এর আগে) বসে চলে */
;(function(){
if(typeof tpl==='undefined'||typeof draw!=='function'){console.warn('layer-tools: app.js-এর ভেতরে বসেনি');return}
var ratio=true,act=null,sig='',box,wrap,listEl,tools;
function mk(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
function cur(){return tpl&&sel!=null?tpl.layers.filter(function(l){return l.id===sel})[0]:null}
function rect(l){
  var t=l.type==='text';
  return{x:l.x,y:t&&!l.h?(l._top==null?l.y:l._top):l.y,w:l.w,h:l.h||l._h||(l.size||40)*1.35};
}
function redo(save){draw();if(save){panel();commit()}}

var css=mk('style');css.textContent=
'.lt-box{position:absolute;border:1.5px dashed #0ea5e9;pointer-events:none;z-index:4;box-sizing:border-box}'+
'.lt-h{position:absolute;width:26px;height:26px;margin:-13px;pointer-events:auto;touch-action:none}'+
'.lt-h:after{content:"";position:absolute;inset:7px;background:#fff;border:2px solid #0ea5e9;border-radius:3px}'+
'.lt-rot:after{border-radius:50%;background:#0ea5e9}'+
'.lt{border:1px solid #cbd5e1;border-radius:12px;padding:8px;margin:0 0 10px;background:#fff;color:#0f172a}'+
'.lt summary{cursor:pointer;font-weight:700}.lt-row{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0;align-items:center}'+
'.lt button{font:inherit;font-size:13px;min-height:36px;min-width:36px;padding:4px 8px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;color:#0f172a;cursor:pointer}'+
'.lt-list{max-height:220px;overflow:auto}.lt-item{display:flex;gap:4px;margin:3px 0}.lt-item .lt-name{flex:1;text-align:left;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}'+
'.lt .lt-on{background:#e0f2fe;border-color:#0ea5e9}.lt input[type=range]{flex:1;min-width:90px}';
document.head.appendChild(css);

/* ---------- ৮টি হ্যান্ডেল + ঘোরানোর হ্যান্ডেল ---------- */
box=mk('div','lt-box');box.hidden=true;
[[-1,-1,'nwse'],[0,-1,'ns'],[1,-1,'nesw'],[-1,0,'ew'],[1,0,'ew'],[-1,1,'nesw'],[0,1,'ns'],[1,1,'nwse'],[0,0,'grab']].forEach(function(d){
  var h=mk('div','lt-h'),rot=d[2]==='grab';
  if(rot)h.className+=' lt-rot';
  h.style.left=rot?'50%':(d[0]+1)*50+'%';
  h.style.top=rot?'-30px':(d[1]+1)*50+'%';
  h.style.cursor=rot?'grab':d[2]+'-resize';
  h.onpointerdown=function(e){
    var l=cur();if(!l||l.locked)return;
    e.preventDefault();e.stopPropagation();h.setPointerCapture(e.pointerId);
    var r=rect(l),cr=cv.getBoundingClientRect();
    act={l:l,r:r,hx:d[0],hy:d[1],rot:rot,px:e.clientX,py:e.clientY,k:tpl.width/cr.width,
      a:(l.rot||0)*Math.PI/180,size:l.size,radius:l.radius,
      cx:cr.left+(r.x+r.w/2)*cr.width/tpl.width,cy:cr.top+(r.y+r.h/2)*cr.height/tpl.height};
  };
  h.onpointermove=function(e){
    if(!act)return;
    var s=act,l=s.l,r=s.r;
    if(s.rot){
      var deg=Math.round(Math.atan2(e.clientY-s.cy,e.clientX-s.cx)*180/Math.PI+90);
      if(Math.abs(deg-Math.round(deg/45)*45)<4)deg=Math.round(deg/45)*45;
      l.rot=(deg+360)%360;redo();return;
    }
    var dx=(e.clientX-s.px)*s.k,dy=(e.clientY-s.py)*s.k,c=Math.cos(s.a),n=Math.sin(s.a);
    var w=Math.max(20,r.w+s.hx*(dx*c+dy*n)),h2=Math.max(12,r.h+s.hy*(-dx*n+dy*c));
    var corner=s.hx&&s.hy,keep=corner&&(ratio||l.type==='deco')&&!e.shiftKey;
    if(keep){
      var f=Math.abs(w/r.w-1)>Math.abs(h2/r.h-1)?w/r.w:h2/r.h;
      f=Math.max(f,20/r.w,12/r.h);w=r.w*f;h2=r.h*f;
    }
    var ox=s.hx*(w-r.w)/2,oy=s.hy*(h2-r.h)/2;
    l.w=w;l.h=h2;
    l.x=r.x+r.w/2+ox*c-oy*n-w/2;
    l.y=r.y+r.h/2+ox*n+oy*c-h2/2;
    var g=Math.min(w/r.w,h2/r.h);
    if(l.type==='text'&&corner)l.size=Math.max(10,s.size*g);
    if(l.type==='deco')l.size=Math.min(w,h2);
    if(l.radius)l.radius=s.radius*g;
    redo();
  };
  h.onpointerup=h.onpointercancel=function(){if(act){act=null;redo(true)}};
  box.appendChild(h);
});

/* ---------- কাজগুলো ---------- */
function move(l,to){
  var a=tpl.layers,i=a.indexOf(l);if(i<0)return;
  a.splice(i,1);a.splice(Math.max(0,Math.min(a.length,to(i,a.length))),0,l);
}
function on(fn,free){return function(){var l=cur();if(!l||(l.locked&&!free))return;fn(l);redo(true);sig=''}}
function align(ax,p){return on(function(l){
  var r=rect(l),d=(ax==='x'?tpl.width-r.w:tpl.height-r.h)*p-r[ax];l[ax]+=d;
})}
function nudge(ax,d){return on(function(l){l[ax]+=d})}
function dup(l){
  var n=copy(l);n.id='copy'+Date.now();n.x+=30;n.y+=30;delete n.slot;
  tpl.layers.splice(tpl.layers.indexOf(l)+1,0,n);sel=n.id;
}
function del(l){tpl.layers.splice(tpl.layers.indexOf(l),1);sel=null}

/* ---------- প্যানেল ---------- */
wrap=mk('details','lt');wrap.open=window.innerWidth>800;
wrap.appendChild(mk('summary','','🗂️ লেয়ার ও সাজানোর টুল'));
tools=mk('div');wrap.appendChild(tools);
function row(items){
  var r=mk('div','lt-row');
  items.forEach(function(i){var b=mk('button','',i[0]);b.type='button';b.title=i[1];b.setAttribute('aria-label',i[1]);b.onclick=i[2];r.appendChild(b)});
  tools.appendChild(r);return r;
}
row([['⤒','সবার উপরে',on(function(l){move(l,function(i,n){return n})},true)],
  ['▲','এক ধাপ উপরে',on(function(l){move(l,function(i){return i+1})},true)],
  ['▼','এক ধাপ নিচে',on(function(l){move(l,function(i){return i-1})},true)],
  ['⤓','সবার নিচে',on(function(l){move(l,function(){return 0})},true)],
  ['⧉','কপি',on(dup,true)],['🗑️','মুছুন',on(del)]]);
row([['←','বামে সরান',nudge('x',-10)],['→','ডানে সরান',nudge('x',10)],['↑','উপরে সরান',nudge('y',-10)],['↓','নিচে সরান',nudge('y',10)]]);
row([['⇤ বাম','বাম কিনারে',align('x',0)],['↔ মাঝে','আড়াআড়ি মাঝে',align('x',.5)],['ডান ⇥','ডান কিনারে',align('x',1)],
  ['⤒ উপর','উপরের কিনারে',align('y',0)],['↕ মাঝে','লম্বালম্বি মাঝে',align('y',.5)],['নিচ ⤓','নিচের কিনারে',align('y',1)]]);
row([['↺ ১৫°','বামে ঘোরান',on(function(l){l.rot=((l.rot||0)+345)%360})],['↻ ১৫°','ডানে ঘোরান',on(function(l){l.rot=((l.rot||0)+15)%360})],
  ['০°','সোজা করুন',on(function(l){l.rot=0})],['⇋ উল্টান','ছবি আয়নার মতো উল্টান',on(function(l){if(l.type==='image')l.flip=!l.flip})],
  ['পুরো পাতা','পুরো পাতা জুড়ে',on(function(l){l.x=0;l.y=0;l.w=tpl.width;l.h=tpl.height;l.rot=0;l.radius=0})]]);
var op=row([]);op.appendChild(mk('span','','স্বচ্ছতা'));
var range=mk('input');range.type='range';range.min=5;range.max=100;
range.oninput=function(){var l=cur();if(l&&!l.locked){l.opacity=range.value/100;draw()}};
range.onchange=function(){commit()};op.appendChild(range);
var lab=mk('label','lt-row'),ck=mk('input');ck.type='checkbox';ck.checked=true;ck.onchange=function(){ratio=ck.checked};
lab.appendChild(ck);lab.appendChild(document.createTextNode('কোনা ধরে টানলে অনুপাত ঠিক থাকুক'));tools.appendChild(lab);
listEl=mk('div','lt-list');tools.appendChild(listEl);

var NAMES={text:'লেখা',image:'ছবি',logo:'লোগো',rect:'বক্স',deco:'স্টিকার',vector:'আইকন',path:'আঁকা'};
function list(){
  listEl.textContent='';
  tpl.layers.slice().reverse().forEach(function(l){
    var it=mk('div','lt-item');
    function b(t,title,fn,cls){var x=mk('button',cls,t);x.type='button';x.title=title;x.setAttribute('aria-label',title);x.onclick=fn;it.appendChild(x)}
    b(l.hidden?'🚫':'👁️','দেখান/লুকান',function(){l.hidden=!l.hidden;sig='';redo(true)});
    b(l.locked?'🔒':'🔓','লক/আনলক',function(){l.locked=!l.locked;sig='';redo(true)});
    b(l.label||(l.type==='text'&&String(l.text).slice(0,24))||NAMES[l.type]||l.type,'এই লেয়ার বাছুন',
      function(){sel=l.id;sig='';redo();panel()},'lt-name'+(l.id===sel?' lt-on':''));
    listEl.appendChild(it);
  });
}

/* কিবোর্ড: তীর চিহ্নে ১px, Shift সহ ১০px */
document.addEventListener('keydown',function(e){
  var l=cur(),k={ArrowLeft:['x',-1],ArrowRight:['x',1],ArrowUp:['y',-1],ArrowDown:['y',1]}[e.key];
  if(!l||l.locked||!k||!cv.offsetParent||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  e.preventDefault();e.stopImmediatePropagation();l[k[0]]+=k[1]*(e.shiftKey?10:1);draw();commit();
},true);

/* ---------- ক্যানভাসের সাথে মিলিয়ে রাখা ---------- */
function tick(){
  requestAnimationFrame(tick);
  var f=document.getElementById('fields');
  if(!tpl||!cv||!cv.offsetParent){box.hidden=true;return}
  var host=cv.parentNode;
  if(box.parentNode!==host){if(getComputedStyle(host).position==='static')host.style.position='relative';host.appendChild(box)}
  if(f&&wrap.nextSibling!==f)f.parentNode.insertBefore(wrap,f);
  var now=sel+'|'+tpl.layers.map(function(l){return l.id+(l.hidden?'h':'')+(l.locked?'k':'')}).join();
  if(now!==sig){sig=now;list();var s=cur();if(s)range.value=(s.opacity==null?1:s.opacity)*100}
  var l=cur();
  if(!l||l.hidden||l.locked){box.hidden=true;return}
  var r=rect(l),c=cv.getBoundingClientRect(),p=host.getBoundingClientRect(),k=c.width/tpl.width;
  box.hidden=false;
  box.style.left=c.left-p.left-host.clientLeft+host.scrollLeft+r.x*k+'px';
  box.style.top=c.top-p.top-host.clientTop+host.scrollTop+r.y*k+'px';
  box.style.width=r.w*k+'px';box.style.height=r.h*k+'px';
  box.style.transform='rotate('+(l.rot||0)+'deg)';
}
tick();
})();
