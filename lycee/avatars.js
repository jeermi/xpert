/* 100 avatars « stars » originaux (archétypes, aucune personne réelle), dessinés en SVG (aucune image externe).
   25 types × 4 variantes (teint, cheveux, couleurs). window.AVATARS = [{nom, svg}] */
(function(){
'use strict';
var PEAU=['#ffdbc4','#f1c19e','#d9a074','#b97a4f','#8d5a3b','#5e3b26'];
var CHEV={noir:'#2a1d18',brun:'#6b4226',chatain:'#a0663a',roux:'#d0582a',blond:'#f0c75e',blanc:'#eeeeee',rose:'#ff6fb5',bleu:'#4aa8ff',violet:'#9b5cff',vert:'#36c98e'};
function sh(c,f){var n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;f=f||-.18;
  var m=function(x){return Math.max(0,Math.min(255,Math.round(f<0?x*(1+f):x+(255-x)*f)))};
  return '#'+((1<<24)+(m(r)<<16)+(m(g)<<8)+m(b)).toString(16).slice(1)}

/* ---------- pièces ---------- */
function fond(c){return '<circle cx="50" cy="50" r="50" fill="'+c+'"/><circle cx="50" cy="50" r="50" fill="url(#lum)"/>'}
function corps(c,col){return '<path d="M14 104 Q16 80 50 77 Q84 80 86 104Z" fill="'+c+'"/>'+(col||'')+'<rect x="44" y="64" width="12" height="15" rx="5" fill="SKD"/>'}
function tete(p){return '<circle cx="28.5" cy="53" r="5.5" fill="'+p+'"/><circle cx="71.5" cy="53" r="5.5" fill="'+p+'"/><ellipse cx="50" cy="51" rx="22" ry="23.5" fill="'+p+'"/>'}
function joues(){return '<circle cx="36" cy="61" r="4" fill="#ff7a7a" opacity=".32"/><circle cx="64" cy="61" r="4" fill="#ff7a7a" opacity=".32"/>'}
var YEUX={
  ronds:function(){return oeil(41)+oeil(59)},
  joie:function(){return '<path d="M36.5 53 Q41 47.5 45.5 53 M54.5 53 Q59 47.5 63.5 53" stroke="#2b1b14" stroke-width="2.6" fill="none" stroke-linecap="round"/>'},
  clin:function(){return oeil(41)+'<path d="M54.5 53 Q59 48 63.5 53" stroke="#2b1b14" stroke-width="2.6" fill="none" stroke-linecap="round"/>'},
  malins:function(){return oeil(41,1)+oeil(59,1)+'<path d="M35 45.5 L46 47.5 M65 45.5 L54 47.5" stroke="#2b1b14" stroke-width="2.4" stroke-linecap="round"/>'},
  etoiles:function(){return etoile(41,52,'#ffd23f')+etoile(59,52,'#ffd23f')}
};
function oeil(x,demi){return '<ellipse cx="'+x+'" cy="52" rx="4.6" ry="'+(demi?4:5.4)+'" fill="#fff"/><circle cx="'+(x+.6)+'" cy="52.6" r="3" fill="#2b1b14"/><circle cx="'+(x+1.6)+'" cy="51.2" r="1.1" fill="#fff"/>'}
function etoile(x,y,c){var p=[];for(var i=0;i<10;i++){var a=Math.PI/5*i-Math.PI/2,r=i%2?2.4:5.6;p.push((x+r*Math.cos(a)).toFixed(1)+','+(y+r*Math.sin(a)).toFixed(1))}return '<polygon points="'+p.join(' ')+'" fill="'+c+'" stroke="#2b1b14" stroke-width=".8"/>'}
var BOUCHE={
  sourire:'<path d="M43 63 Q50 69 57 63" stroke="#2b1b14" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  grand:'<path d="M41.5 62 Q50 73 58.5 62Z" fill="#5a1f1f"/><path d="M43 62.4 L57 62.4 L56 64.6 L44 64.6Z" fill="#fff"/>',
  o:'<ellipse cx="50" cy="65" rx="3" ry="3.6" fill="#5a1f1f"/>',
  langue:'<path d="M42 63 Q50 69 58 63" stroke="#2b1b14" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M48 66 Q50 72 53.5 66Z" fill="#ff6f8b"/>',
  malin:'<path d="M43 64.5 Q51 67 58 61.5" stroke="#2b1b14" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  crocs:'<path d="M42 62.5 Q50 69 58 62.5" stroke="#2b1b14" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M45 64.5 L46.6 68.5 L48 65.5Z M52 65.5 L53.4 68.5 L55 64.5Z" fill="#fff"/>'
};
var CHEVEUX={ // [derrière la tête, devant]
  court:[ '', 'M27.5 50 Q26 25 50 24 Q74 25 72.5 50 Q69 38 58 35 Q50 40 38 35 Q30 39 27.5 50Z'],
  pics:['', 'M27 50 L26 36 L32 38 L31 25 L39 31 L43 19 L49 29 L55 18 L59 30 L67 24 L67 36 L74 35 L73 50 Q68 38 50 37 Q32 38 27 50Z'],
  afro:['M50 12 C76 12 86 30 82 50 C80 62 74 66 70 62 L30 62 C26 66 20 62 18 50 C14 30 24 12 50 12Z','M28 46 Q30 30 50 30 Q70 30 72 46 Q66 38 50 38 Q34 38 28 46Z'],
  long:['M24 46 Q24 22 50 22 Q76 22 76 46 L78 82 Q70 88 62 80 L38 80 Q30 88 22 82Z','M27.5 50 Q27 26 50 25 Q73 26 72.5 50 Q66 34 50 34 Q40 34 33 40 Q30 44 27.5 50Z'],
  chignon:['M50 9 a10 10 0 1 1 -.1 0Z','M27.5 50 Q26 25 50 24 Q74 25 72.5 50 Q68 34 50 33 Q32 34 27.5 50Z'],
  meche:['', 'M27.5 52 Q25 24 52 23 Q76 25 72.5 48 Q64 32 46 40 Q36 44 27.5 52Z'],
  crete:['', 'M43 36 Q44 10 50 6 Q56 10 57 36 Q50 32 43 36Z'],
  fou:['M50 16 L58 6 L62 18 L74 10 L72 24 L86 24 L77 34 L88 42 L75 46 L25 46 L12 42 L23 34 L14 24 L28 24 L26 10 L38 18 L42 6Z','M28 46 Q30 32 50 32 Q70 32 72 46 Q60 40 50 40 Q40 40 28 46Z'],
  tresses:['M26 44 Q24 22 50 22 Q76 22 74 44 L76 78 Q72 84 68 78 L68 56 L32 56 L32 78 Q28 84 24 78Z','M27.5 50 Q26 25 50 24 Q74 25 72.5 50 Q70 36 50 35 L50 30 L50 35 Q30 36 27.5 50Z'],
  aucun:['','']
};
function cheveux(t,c){var h=CHEVEUX[t];return [h[0]?'<path d="'+h[0]+'" fill="'+c+'"/>':'',h[1]?'<path d="'+h[1]+'" fill="'+c+'"/><path d="'+h[1]+'" fill="url(#brillance)"/>':'']}

/* ---------- accessoires (dessus) ---------- */
var ACC={
  casque:function(o){return '<circle cx="50" cy="50" r="31" fill="#bfe7ff" opacity=".28" stroke="#fff" stroke-width="3"/><path d="M30 36 Q36 26 46 24" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9" fill="none"/><path d="M22 74 Q50 88 78 74 L80 84 Q50 96 20 84Z" fill="#eef2f8"/><circle cx="50" cy="86" r="3.5" fill="'+o.c2+'"/>'},
  ninja:function(o){return '<path d="M26 52 Q24 24 50 24 Q76 24 74 52 L74 58 Q74 76 50 76 Q26 76 26 58Z" fill="'+o.c2+'"/><rect x="31" y="45" width="38" height="13" rx="6.5" fill="SK"/>'+oeil(41,1)+oeil(59,1)+'<path d="M35 44 L46 46.5 M65 44 L54 46.5" stroke="#2b1b14" stroke-width="2.4" stroke-linecap="round"/><path d="M72 40 Q84 38 88 30 M72 44 Q84 46 90 42" stroke="'+o.c2+'" stroke-width="4" stroke-linecap="round" fill="none"/><rect x="26" y="38" width="48" height="5" fill="'+sh(o.c2,.25)+'"/>'},
  pirate:function(o){return '<path d="M26 42 Q28 24 50 23 Q72 24 74 42Z" fill="'+o.c2+'"/><circle cx="36" cy="33" r="2" fill="#fff"/><circle cx="50" cy="30" r="2" fill="#fff"/><circle cx="63" cy="33" r="2" fill="#fff"/><path d="M73 40 L84 46 L78 50Z" fill="'+o.c2+'"/><path d="M30 44 L70 58" stroke="#1d1d1d" stroke-width="1.6"/><ellipse cx="59" cy="52.5" rx="6" ry="5.4" fill="#1d1d1d"/><circle cx="72" cy="61" r="2.4" fill="none" stroke="#ffd23f" stroke-width="1.6"/>'},
  sorcier:function(o){return '<path d="M24 38 Q50 30 76 38 Q72 42 50 41 Q28 42 24 38Z" fill="'+sh(o.c2,-.2)+'"/><path d="M28 38 Q44 30 50 2 Q58 18 70 22 Q62 26 72 38Z" fill="'+o.c2+'"/>'+etoile(52,24,'#ffd23f')+'<circle cx="62" cy="31" r="1.6" fill="#ffd23f"/><path d="M36 66 Q38 86 50 92 Q62 86 64 66 Q57 72 50 70 Q43 72 36 66Z" fill="#f2f2f2"/>'},
  couronne:function(o){return '<path d="M30 34 L32 16 L41 26 L50 12 L59 26 L68 16 L70 34Z" fill="#ffcf33" stroke="#e0a800" stroke-width="1.5"/><circle cx="50" cy="27" r="3" fill="'+o.c2+'"/><circle cx="38" cy="29" r="2" fill="#4fd1c5"/><circle cx="62" cy="29" r="2" fill="#4fd1c5"/>'},
  casquette:function(o){return '<path d="M27 42 Q27 22 50 22 Q73 22 73 42Z" fill="'+o.c2+'"/><path d="M27 41 L73 41 L74 44 L26 44Z" fill="'+sh(o.c2)+'"/><path d="M56 23 Q74 16 86 26 Q76 30 70 34Z" fill="'+sh(o.c2,-.3)+'"/><circle cx="50" cy="23" r="2" fill="'+sh(o.c2,-.3)+'"/>'},
  dj:function(o){return '<path d="M25 52 Q24 18 50 18 Q76 18 75 52" stroke="#2b2b3a" stroke-width="5" fill="none"/><rect x="18" y="44" width="11" height="18" rx="5" fill="'+o.c2+'"/><rect x="71" y="44" width="11" height="18" rx="5" fill="'+o.c2+'"/>'+lunettes('#151522',1)},
  chef:function(){return '<path d="M30 40 L30 30 Q22 28 24 18 Q28 8 38 13 Q44 2 54 9 Q66 4 70 15 Q80 18 72 30 L70 40Z" fill="#fff" stroke="#e6e6e6" stroke-width="1.5"/><rect x="30" y="34" width="40" height="7" fill="#f2f2f2"/><path d="M40 64 Q45 61 50 64 Q55 61 60 64" stroke="#2b1b14" stroke-width="2.6" fill="none" stroke-linecap="round"/>'},
  viking:function(o){return '<path d="M27 42 Q27 21 50 21 Q73 21 73 42Z" fill="#9aa7b8"/><rect x="26" y="38" width="48" height="6" rx="3" fill="#7b8797"/><path d="M28 36 Q16 30 16 12 Q22 26 32 28Z M72 36 Q84 30 84 12 Q78 26 68 28Z" fill="#fff4dc" stroke="#d9c7a0" stroke-width="1.2"/><path d="M34 64 Q36 88 50 92 Q64 88 66 64 Q58 70 50 69 Q42 70 34 64Z" fill="'+o.hc+'"/>'},
  chat:function(o){return '<path d="M28 36 L26 14 L42 28Z M72 36 L74 14 L58 28Z" fill="'+o.c2+'"/><path d="M30 31 L29 20 L38 28Z M70 31 L71 20 L62 28Z" fill="#ffb3c7"/><path d="M47.5 58 L52.5 58 L50 61Z" fill="#ff6f8b"/><path d="M34 60 L22 58 M34 63 L22 64 M66 60 L78 58 M66 63 L78 64" stroke="#2b1b14" stroke-width="1.2" stroke-linecap="round"/>'},
  sciences:function(){return lunettes('#2b1b14',0)},
  cowboy:function(o){return '<ellipse cx="50" cy="38" rx="34" ry="6" fill="'+sh(o.c2,-.15)+'"/><path d="M32 38 Q30 18 40 16 Q50 20 60 16 Q70 18 68 38Z" fill="'+o.c2+'"/><rect x="32" y="31" width="36" height="4" fill="'+sh(o.c2,-.45)+'"/>'},
  beret:function(o){return '<ellipse cx="46" cy="30" rx="25" ry="10" fill="'+o.c2+'" transform="rotate(-10 46 30)"/><circle cx="44" cy="20" r="2.5" fill="'+o.c2+'"/><path d="M41 61 Q45 57 50 60 Q55 57 59 61 Q55 62 50 61 Q45 62 41 61Z" fill="#2b1b14"/>'},
  diplome:function(o){return '<path d="M28 36 Q28 28 50 28 Q72 28 72 36 L72 40 L28 40Z" fill="#1d1d2b"/><path d="M50 14 L84 26 L50 38 L16 26Z" fill="#26263a"/><path d="M76 28 L78 44" stroke="'+o.c2+'" stroke-width="2"/><circle cx="78" cy="46" r="2.6" fill="'+o.c2+'"/>'},
  gamer:function(o){return '<path d="M25 52 Q24 20 50 20 Q76 20 75 52" stroke="'+o.c2+'" stroke-width="5" fill="none"/><rect x="18" y="44" width="11" height="18" rx="5" fill="#222"/><rect x="71" y="44" width="11" height="18" rx="5" fill="#222"/><path d="M24 60 Q26 72 40 70" stroke="#222" stroke-width="2" fill="none"/><circle cx="41" cy="70" r="2.4" fill="'+o.c2+'"/>'},
  zombie:function(){return '<path d="M58 34 L66 42 M60 38 L64 36 M62 41 L66 39" stroke="#3b4a3a" stroke-width="1.6" stroke-linecap="round"/><path d="M34 66 L38 64" stroke="#3b4a3a" stroke-width="1.4"/>'},
  ange:function(){return '<ellipse cx="50" cy="16" rx="16" ry="4.5" fill="none" stroke="#ffd23f" stroke-width="3.5"/><path d="M16 70 Q4 58 10 46 Q18 56 24 62Z M84 70 Q96 58 90 46 Q82 56 76 62Z" fill="#fff" opacity=".9"/>'},
  diable:function(){return '<path d="M33 32 Q26 22 30 10 Q36 22 41 27Z M67 32 Q74 22 70 10 Q64 22 59 27Z" fill="#e8364f"/>'},
  explo:function(o){return '<ellipse cx="50" cy="36" rx="31" ry="7" fill="'+sh(o.c2,-.15)+'"/><path d="M30 36 Q30 18 50 17 Q70 18 70 36Z" fill="'+o.c2+'"/><rect x="30" y="30" width="40" height="4" fill="#6b4226"/>'},
  elfe:function(o){return '<path d="M29 52 L12 40 L28 58Z M71 52 L88 40 L72 58Z" fill="SK"/><circle cx="34" cy="30" r="3.4" fill="'+o.c2+'"/><circle cx="42" cy="26" r="3.4" fill="#fff"/><circle cx="50" cy="24.5" r="3.4" fill="'+o.c2+'"/><circle cx="58" cy="26" r="3.4" fill="#fff"/><circle cx="66" cy="30" r="3.4" fill="'+o.c2+'"/>'},
  rock:function(){return lunettes('#151522',1)+'<path d="M36 82 L40 92 M64 82 L60 92" stroke="#c0c0c0" stroke-width="2"/>'},
  heros:function(o){return '<path d="M30 48 Q40 42 50 48 Q60 42 70 48 L68 56 Q60 60 50 54 Q40 60 32 56Z" fill="'+o.c2+'"/>'+'<ellipse cx="41" cy="51" rx="3.6" ry="3" fill="#fff"/><ellipse cx="59" cy="51" rx="3.6" ry="3" fill="#fff"/><circle cx="41.5" cy="51.4" r="1.8" fill="#2b1b14"/><circle cx="59.5" cy="51.4" r="1.8" fill="#2b1b14"/><path d="M50 82 L44 90 L50 98 L56 90Z" fill="#ffd23f"/>'},
  vampire:function(o){return '<path d="M18 104 L26 74 L40 82 L50 78 L60 82 L74 74 L82 104Z" fill="#1d1d2b"/><path d="M26 74 L40 82 L34 88Z M74 74 L60 82 L66 88Z" fill="'+o.c2+'"/>'},
  robot:function(o){return ''},
  alien:function(o){return '<path d="M40 30 Q36 16 30 12 M60 30 Q64 16 70 12" stroke="'+sh(o.peau,-.2)+'" stroke-width="2.4" fill="none"/><circle cx="30" cy="12" r="4" fill="'+o.c2+'"/><circle cx="70" cy="12" r="4" fill="'+o.c2+'"/>'}
};
function lunettes(c,soleil){return '<g fill="'+(soleil?c:'rgba(255,255,255,.25)')+'" stroke="'+c+'" stroke-width="2.4"><rect x="33" y="46" width="15" height="11" rx="5"/><rect x="52" y="46" width="15" height="11" rx="5"/></g><path d="M48 50 L52 50" stroke="'+c+'" stroke-width="2.4"/>'+(soleil?'<path d="M36 49 L40 47 M55 49 L59 47" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>':'<circle cx="40.5" cy="52" r="2.6" fill="#2b1b14"/><circle cx="59.5" cy="52" r="2.6" fill="#2b1b14"/>')}

/* robot et alien ont leur propre tête */
function teteRobot(o){var m=o.peau;return '<rect x="44" y="64" width="12" height="15" fill="#7b8797"/><path d="M50 22 L50 14" stroke="#7b8797" stroke-width="2.4"/><circle cx="50" cy="12" r="3.6" fill="'+o.c2+'"/><rect x="22" y="44" width="6" height="16" rx="2" fill="'+sh(m,-.25)+'"/><rect x="72" y="44" width="6" height="16" rx="2" fill="'+sh(m,-.25)+'"/><rect x="26" y="22" width="48" height="48" rx="12" fill="'+m+'"/><rect x="26" y="22" width="48" height="48" rx="12" fill="url(#brillance)"/><rect x="32" y="40" width="36" height="16" rx="8" fill="#1b2433"/><circle cx="42" cy="48" r="4" fill="'+o.c2+'"/><circle cx="58" cy="48" r="4" fill="'+o.c2+'"/><path d="M40 62 L60 62" stroke="#1b2433" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 3"/>'}
function teteAlien(o){var p=o.peau;return '<rect x="44" y="64" width="12" height="15" rx="5" fill="'+sh(p)+'"/><path d="M50 22 C74 22 78 40 72 56 C66 70 58 76 50 76 C42 76 34 70 28 56 C22 40 26 22 50 22Z" fill="'+p+'"/><ellipse cx="40" cy="50" rx="7.5" ry="9.5" fill="#141428" transform="rotate(-20 40 50)"/><ellipse cx="60" cy="50" rx="7.5" ry="9.5" fill="#141428" transform="rotate(20 60 50)"/><circle cx="38" cy="46" r="2.2" fill="#fff"/><circle cx="58" cy="46" r="2.2" fill="#fff"/><path d="M45 66 Q50 69 55 66" stroke="#141428" stroke-width="2" fill="none" stroke-linecap="round"/>'}

function dessin(o){
  var peau=o.peau,ch=cheveux(o.hair||'aucun',o.hc||'#000'),s='';
  s+=fond(o.bg)+(typeof BACK!=='undefined'&&BACK[o.type]?BACK[o.type](o):'');
  if(o.type==='robot'||o.type==='alien'){
    s+=corps(o.shirt,'').replace('<rect x="44" y="64" width="12" height="15" rx="5" fill="SKD"/>','');
    s+=o.type==='robot'?teteRobot(o):teteAlien(o);
    s+=ACC[o.type](o);
  }else{
    s+=ch[0]+corps(o.shirt,o.col||'')+tete(peau)+(o.type==='zombie'?'':joues());
    var sans=o.type==='ninja'||o.type==='heros';
    if(!sans&&o.type!=='sciences'&&o.type!=='rock'&&o.type!=='dj'&&o.yeux!=='aucun')s+=YEUX[o.yeux||'ronds']();
    if(o.type==='sciences'||o.type==='rock'||o.type==='dj'){}
    if(o.type!=='ninja')s+=(o.type==='chef'?'':BOUCHE[o.bouche||'sourire']);
    if(o.type!=='ninja'&&o.type!=='pirate'&&o.type!=='casque'||o.type==='casque')s+=ch[1];
    if(o.barbe)s+='<path d="M33 60 Q34 80 50 82 Q66 80 67 60 Q60 68 50 66 Q40 68 33 60Z" fill="'+o.hc+'"/>'+BOUCHE[o.bouche||'sourire'];
    s+=ACC[o.type](o);
  }
  s=s.replace(/SKD/g,sh(peau,-.12)).replace(/SK/g,peau);
  return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="lum" cx=".3" cy=".25" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><linearGradient id="brillance" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="rond"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#rond)">'+s+'</g></svg>';
}

/* ---------- 25 archétypes « stars » × 4 variantes (aucune personne réelle) ---------- */
function coeur(x,y,c){return '<path d="M'+x+' '+(y+6)+' L'+(x-7)+' '+(y-1)+' Q'+(x-9)+' '+(y-7)+' '+(x-3.5)+' '+(y-7)+' Q'+(x-1)+' '+(y-7)+' '+x+' '+(y-3.5)+' Q'+(x+1)+' '+(y-7)+' '+(x+3.5)+' '+(y-7)+' Q'+(x+9)+' '+(y-7)+' '+(x+7)+' '+(y-1)+'Z" fill="'+c+'"/>'}
function medaille(c){return '<path d="M39 78 L50 92 L61 78" stroke="'+c+'" stroke-width="4" fill="none"/><circle cx="50" cy="93" r="6" fill="#ffd23f" stroke="#c99a00" stroke-width="1.4"/><path d="M50 89.5 L51.2 92 L53.6 92.3 L51.8 94 L52.3 96.5 L50 95.3 L47.7 96.5 L48.2 94 L46.4 92.3 L48.8 92Z" fill="#fff3b0"/>'}
function bonnet(c){return '<path d="M27 44 Q26 18 50 17 Q74 18 73 44Z" fill="'+c+'"/><rect x="26" y="37" width="48" height="8" rx="4" fill="'+sh(c,-.25)+'"/><circle cx="50" cy="15" r="5" fill="#fff"/>'}
function texte(x,y,t,c,s){return '<text x="'+x+'" y="'+y+'" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="'+s+'" fill="'+c+'" text-anchor="middle">'+t+'</text>'}
function micro(){return '<path d="M29.5 57 Q32 68 42 67.5" stroke="#333" stroke-width="1.6" fill="none"/><circle cx="43" cy="67.4" r="2.2" fill="#333"/>'}
function creoles(c){return '<circle cx="28.5" cy="62" r="2.6" fill="none" stroke="'+c+'" stroke-width="1.4"/><circle cx="71.5" cy="62" r="2.6" fill="none" stroke="'+c+'" stroke-width="1.4"/>'}
function etoileG(x,y,r1,r2,c,op){var p=[];for(var i=0;i<10;i++){var a=Math.PI/5*i-Math.PI/2,r=i%2?r2:r1;p.push((x+r*Math.cos(a)).toFixed(1)+','+(y+r*Math.sin(a)).toFixed(1))}return '<polygon points="'+p.join(' ')+'" fill="'+c+'" opacity="'+(op||1)+'"/>'}
var BACK={
  surf:function(o){return '<g transform="rotate(14 84 60)"><ellipse cx="84" cy="60" rx="9" ry="36" fill="'+o.c2+'"/><path d="M84 26 V94" stroke="#fff" stroke-width="2"/></g>'},
  cine:function(){return etoileG(50,46,52,22,'#ffd23f',.45)},
  pop:function(o){return etoileG(16,26,7,3,'#fff',.9)+etoileG(86,20,5,2,'#fff',.9)+etoileG(84,40,3,1.2,'#fff',.8)},
  kpop:function(){return coeur(17,30,'#ff8fc7')+coeur(85,24,'#ffffff')}
};
Object.assign(ACC,{
  foot:function(o){return '<path d="M41 78 L50 87 L59 78" stroke="#fff" stroke-width="2.6" fill="none"/>'+texte(50,99,o.num,'#fff',12)+'<g transform="translate(82 84)"><circle r="10" fill="#fff" stroke="#222" stroke-width="1.2"/><polygon points="0,-4 3.8,-1.2 2.4,3.2 -2.4,3.2 -3.8,-1.2" fill="#222"/><path d="M0 -4 L0 -10 M3.8 -1.2 L9.5 -3 M2.4 3.2 L6 8 M-2.4 3.2 L-6 8 M-3.8 -1.2 L-9.5 -3" stroke="#222" stroke-width="1.2"/></g>'},
  basket:function(o){return '<path d="M14 104 Q16 84 30 80 L35 104Z M86 104 Q84 84 70 80 L65 104Z" fill="SK"/><path d="M31 80 Q50 90 69 80" stroke="'+o.c2+'" stroke-width="2.5" fill="none"/>'+texte(50,99,o.num,o.c2,12)+'<rect x="27" y="35" width="46" height="6" rx="3" fill="'+o.c2+'"/><g transform="translate(82 85)"><circle r="10" fill="#f77f00" stroke="#7a3b00" stroke-width="1.2"/><path d="M-10 0 H10 M0 -10 V10 M-7 -7 Q-2 0 -7 7 M7 -7 Q2 0 7 7" stroke="#7a3b00" stroke-width="1.2" fill="none"/></g>'},
  rap:function(o){return '<path d="M27 42 Q27 22 50 22 Q73 22 73 42Z" fill="'+o.c2+'"/><path d="M27 41 L73 41 L74 44 L26 44Z" fill="'+sh(o.c2)+'"/><rect x="43" y="33" width="14" height="6" rx="2" fill="'+sh(o.c2,-.35)+'"/><path d="M32 28 Q18 26 12 34 Q22 36 30 34Z" fill="'+sh(o.c2,-.3)+'"/>'+lunettes('#151522',1)+'<path d="M35 79 Q50 99 65 79" stroke="#ffd23f" stroke-width="3" fill="none" stroke-dasharray="3 1.4"/><circle cx="50" cy="91" r="5" fill="#ffd23f" stroke="#c99a00" stroke-width="1.2"/>'},
  pop:function(o){return micro()+creoles('#ffd23f')+'<g fill="#fff" opacity=".85"><circle cx="34" cy="88" r="1.3"/><circle cx="42" cy="95" r="1.3"/><circle cx="58" cy="90" r="1.3"/><circle cx="66" cy="96" r="1.3"/><circle cx="50" cy="98" r="1.3"/></g>'+etoileG(68,30,5,2.2,o.c2)},
  video:function(o){return '<rect x="39" y="86" width="22" height="14" rx="4" fill="'+o.c2+'"/><path d="M47 89.5 L47 96.5 L54 93Z" fill="#fff"/><g transform="translate(82 24)"><path d="M-10 -8 H10 Q13 -8 13 -5 V5 Q13 8 10 8 H-2 L-7 13 L-6 8 H-10 Q-13 8 -13 5 V-5 Q-13 -8 -10 -8Z" fill="#fff"/>'+coeur(0,0,'#ff2d55').replace('M0 6','M0 5')+'</g>'},
  stream:function(o){return '<path d="M25 52 Q24 18 50 18 Q76 18 75 52" stroke="#2b2b3a" stroke-width="5" fill="none"/><path d="M31 30 L28 12 L42 22Z M69 30 L72 12 L58 22Z" fill="'+o.c2+'"/><path d="M32 26 L30.5 17 L38 22Z M68 26 L69.5 17 L62 22Z" fill="#fff" opacity=".6"/><rect x="18" y="44" width="11" height="18" rx="5" fill="'+o.c2+'"/><rect x="71" y="44" width="11" height="18" rx="5" fill="'+o.c2+'"/><path d="M24 60 Q26 72 40 70" stroke="#222" stroke-width="2" fill="none"/><circle cx="41" cy="70" r="2.4" fill="#222"/><rect x="64" y="84" width="24" height="10" rx="2.5" fill="#ff2d55"/>'+texte(76,91.6,'LIVE','#fff',7.5)},
  esport:function(o){return '<path d="M20 94 L50 84 L80 94" stroke="'+o.c2+'" stroke-width="4" fill="none"/><path d="M25 52 Q24 20 50 20 Q76 20 75 52" stroke="'+o.c2+'" stroke-width="5" fill="none"/><rect x="18" y="44" width="11" height="18" rx="5" fill="#222"/><rect x="71" y="44" width="11" height="18" rx="5" fill="#222"/><path d="M24 60 Q26 72 40 70" stroke="#222" stroke-width="2" fill="none"/><circle cx="41" cy="70" r="2.4" fill="'+o.c2+'"/><g transform="translate(84 80)"><path d="M-6 -8 H6 V-2 Q6 4 0 4 Q-6 4 -6 -2Z" fill="#ffd23f"/><path d="M-6 -6 Q-10 -6 -9 -2 Q-8 1 -5 1 M6 -6 Q10 -6 9 -2 Q8 1 5 1" stroke="#ffd23f" stroke-width="1.6" fill="none"/><rect x="-1.5" y="4" width="3" height="4" fill="#e0a800"/><rect x="-5" y="8" width="10" height="3" rx="1" fill="#e0a800"/></g>'},
  skate:function(o){return bonnet(o.c2)+'<g transform="rotate(-25 80 88)"><rect x="64" y="83" width="32" height="7" rx="3.5" fill="'+sh(o.shirt,-.35)+'"/><circle cx="70" cy="92.5" r="2.6" fill="#eee"/><circle cx="90" cy="92.5" r="2.6" fill="#eee"/></g>'},
  influ:function(o){return coeur(41,52,o.c2)+coeur(59,52,o.c2)+'<path d="M48 49 L52 49" stroke="'+o.c2+'" stroke-width="2"/><circle cx="78" cy="90" r="5" fill="SK"/><rect x="72" y="68" width="13" height="22" rx="3" fill="#222"/><rect x="73.5" y="70" width="10" height="17" rx="1.5" fill="#bde0fe"/>'+coeur(78.5,78.5,'#ff2d55').replace(/(\d+\.?\d*)/g,function(m){return m})+creoles('#ffd23f')},
  pilote:function(o){return '<path fill-rule="evenodd" d="M50 17 C72 17 82 33 82 52 C82 70 72 82 50 82 C28 82 18 70 18 52 C18 33 28 17 50 17Z M50 36 C64 36 69 44 69 56 C69 70 60 76 50 76 C40 76 31 70 31 56 C31 44 36 36 50 36Z" fill="'+o.c2+'"/><path d="M50 17 V36" stroke="#fff" stroke-width="5"/><path d="M31 40 Q50 27 69 40 L70 33 Q50 20 30 33Z" fill="#1b1b2b" opacity=".85"/><rect x="38" y="86" width="9" height="5" rx="1" fill="#fff"/><rect x="54" y="86" width="9" height="5" rx="1" fill="'+o.c2+'"/>'},
  tennis:function(o){return '<rect x="27" y="35" width="46" height="6" rx="3" fill="'+o.c2+'"/><ellipse cx="50" cy="42" rx="19" ry="4.2" fill="'+sh(o.c2,-.2)+'"/><g transform="translate(82 86)"><circle r="8" fill="#d4f53c"/><path d="M-7 -4 Q0 0 -7 4 M7 -4 Q0 0 7 4" stroke="#fff" stroke-width="1.5" fill="none"/></g><path d="M40 78 L50 84 L60 78" stroke="#fff" stroke-width="2" fill="none"/>'},
  kpop:function(o){return micro()+creoles('#e0e0e0')+etoileG(64,31,4.5,2,'#ffd23f')+'<path d="M31 86 L69 86" stroke="#fff" stroke-width="1.2" opacity=".6"/><path d="M50 80 V104" stroke="'+sh(o.shirt,-.3)+'" stroke-width="2"/>'},
  hiphop:function(o){return '<path d="M30 82 Q50 92 70 82 Q66 76 50 78 Q34 76 30 82Z" fill="'+sh(o.shirt,-.15)+'"/><path d="M44 84 L43 97 M56 84 L57 97" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M30 38 Q30 19 50 19 Q70 19 70 38Z" fill="'+o.c2+'"/><path d="M21 40 Q50 31 79 40 Q77 47 50 42 Q23 47 21 40Z" fill="'+sh(o.c2,-.2)+'"/>'},
  surf:function(o){var c=['#ff4d6d','#ffd23f','#ffffff','#ff9f1c'],s='',pts=[[33,80],[38,85],[44,88],[50,89],[56,88],[62,85],[67,80]];pts.forEach(function(p,i){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.3" fill="'+c[i%4]+'"/>'});return s},
  boxe:function(o){return '<path d="M27 50 Q26 24 50 23 Q74 24 73 50 L73 64 Q70 66 68 62 L68 44 Q50 36 32 44 L32 62 Q30 66 27 64Z" fill="'+o.c2+'"/><g fill="'+o.c2+'" stroke="'+sh(o.c2,-.35)+'" stroke-width="1.2"><path d="M10 97 Q7 79 20 77 Q31 77 31 88 Q31 98 20 99Z"/><path d="M90 97 Q93 79 80 77 Q69 77 69 88 Q69 98 80 99Z"/></g><path d="M12 92 Q20 94 28 92 M88 92 Q80 94 72 92" stroke="#fff" stroke-width="2" fill="none"/>'},
  sprint:function(o){return '<rect x="27" y="35" width="46" height="5" rx="2.5" fill="'+o.c2+'"/><path d="M66 84 L60 94 L65 94 L60 103" stroke="#ffd23f" stroke-width="2.6" fill="none" stroke-linejoin="round"/>'+medaille(o.c2)},
  bmx:function(o){return '<path d="M25 46 Q24 17 50 16 Q76 17 75 46Z" fill="'+o.c2+'"/><path d="M38 19 L36 29 M50 17 V27 M62 19 L64 29" stroke="'+sh(o.c2,-.35)+'" stroke-width="2.5"/><rect x="31" y="34" width="38" height="9" rx="4.5" fill="#222"/><rect x="33" y="35.5" width="15" height="6" rx="3" fill="#7fdbff"/><rect x="52" y="35.5" width="15" height="6" rx="3" fill="#7fdbff"/><path d="M28 50 Q32 73 50 75 Q68 73 72 50" stroke="#222" stroke-width="1.4" fill="none"/>'},
  cine:function(o){return '<g transform="translate(0 -15)">'+lunettes('#151522',1)+'</g><path d="M40 77 L50 90 L60 77Z" fill="#fff"/><path d="M42 79 L50 83 L42 87Z M58 79 L50 83 L58 87Z" fill="'+o.c2+'"/><circle cx="50" cy="83" r="2.2" fill="'+o.c2+'"/>'},
  magie:function(o){return '<rect x="34" y="4" width="32" height="28" rx="2" fill="#151522"/><rect x="34" y="24" width="32" height="5" fill="'+o.c2+'"/><ellipse cx="50" cy="32" rx="26" ry="5" fill="#151522"/><path d="M42 79 L50 83 L42 87Z M58 79 L50 83 L58 87Z" fill="'+o.c2+'"/><path d="M70 99 L87 72" stroke="#151522" stroke-width="3.5" stroke-linecap="round"/><path d="M85 75 L87 72" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>'+etoileG(90,65,6,2.6,'#ffd23f')},
  snow:function(o){return bonnet(o.c2)+'<rect x="29" y="31" width="42" height="11" rx="5.5" fill="#222"/><rect x="31" y="32.5" width="38" height="8" rx="4" fill="#ff9f1c"/><path d="M34 34 L44 34" stroke="#fff" stroke-width="1.4" opacity=".7"/><path d="M36 78 Q50 84 64 78 L64 86 Q50 90 36 86Z" fill="'+sh(o.shirt,-.2)+'"/><path d="M50 86 V102" stroke="'+sh(o.shirt,-.4)+'" stroke-width="1.6"/>'},
  nage:function(o){return '<path d="M27 46 Q25 20 50 19 Q75 20 73 46 Q62 37 50 37 Q38 37 27 46Z" fill="'+o.c2+'"/><path d="M33 26 Q40 22 46 22" stroke="#fff" stroke-width="2.5" opacity=".5" fill="none" stroke-linecap="round"/><rect x="32" y="33" width="15" height="7" rx="3.5" fill="#222"/><rect x="53" y="33" width="15" height="7" rx="3.5" fill="#222"/><rect x="34" y="34.3" width="11" height="4.4" rx="2.2" fill="#4cc9f0"/><rect x="55" y="34.3" width="11" height="4.4" rx="2.2" fill="#4cc9f0"/><path d="M47 36.5 H53" stroke="#222" stroke-width="2"/>'+medaille('#3a86ff')},
  rock:function(o){return lunettes('#151522',1)+'<path d="M74 102 L93 60" stroke="#6b4226" stroke-width="4"/><rect x="90" y="54" width="6" height="8" rx="1.5" fill="#3b2314" transform="rotate(24 93 58)"/><path d="M68 86 Q78 80 84 88 Q92 92 86 100 Q78 106 70 100 Q64 94 68 86Z" fill="'+o.c2+'"/><circle cx="77" cy="93" r="2.4" fill="#222"/>'}
});

var T=[
 ['Star du foot','foot',[['#2ec4b6','#e63946','',3,'court','noir','joie','grand'],['#8ecae6','#1d3557','',1,'long','blond','ronds','sourire'],['#b8f28a','#ffd23f','',4,'afro','noir','clin','grand'],['#ffd6a5','#ffffff','',2,'pics','brun','malins','malin']]],
 ['Star du basket','basket',[['#ffbe0b','#5a189a','#ffd23f',5,'court','noir','ronds','grand'],['#a2d2ff','#e63946','#ffffff',1,'tresses','noir','joie','sourire'],['#caffbf','#06d6a0','#1b4332',3,'afro','noir','clin','malin'],['#ffc8dd','#1d3557','#ff006e',0,'chignon','roux','ronds','grand']]],
 ['Star du rap','rap',[['#ffd23f','#111111','#e63946',4,'aucun','','aucun','malin'],['#c77dff','#2b2d42','#ffd23f',1,'tresses','noir','aucun','sourire'],['#4cc9f0','#ffffff','#111111',5,'aucun','','aucun','grand'],['#ff9e80','#3a0ca3','#06d6a0',2,'long','violet','aucun','malin']]],
 ['Popstar','pop',[['#ff70a6','#9d4edd','#ffd23f',0,'long','blond','joie','grand'],['#7209b7','#ff006e','#4cc9f0',3,'chignon','rose','clin','sourire'],['#3a86ff','#ffbe0b','#ffffff',5,'afro','noir','ronds','grand'],['#06d6a0','#2b2d42','#ff70a6',1,'meche','bleu','etoiles','sourire']]],
 ['Vidéaste','video',[['#ffe5ec','#2b2d42','#ff2d55',1,'meche','brun','clin','grand'],['#d8f3dc','#ffffff','#ff2d55',4,'afro','noir','joie','langue'],['#e0c3fc','#3a86ff','#ff2d55',0,'long','roux','ronds','sourire'],['#fff3b0','#e76f51','#ff2d55',2,'pics','blond','etoiles','grand']]],
 ['Streameuse','stream',[['#240046','#7209b7','#ff70a6',0,'long','rose','ronds','sourire'],['#03045e','#00b4d8','#90f1ef',3,'long','noir','clin','langue'],['#3c096c','#ff006e','#ffd23f',1,'tresses','violet','joie','grand'],['#1b263b','#06d6a0','#ff9f1c',4,'chignon','noir','ronds','malin']]],
 ['Pro de l\'e-sport','esport',[['#001219','#0a9396','#ee9b00',2,'pics','bleu','malins','malin'],['#240046','#5a189a','#00f5d4',0,'meche','noir','ronds','sourire'],['#370617','#9d0208','#ffba08',4,'court','noir','etoiles','grand'],['#03071e','#3a0ca3','#ff006e',1,'long','violet','clin','langue']]],
 ['Skateur','skate',[['#ffd23f','#3a86ff','#ff006e',1,'long','blond','clin','langue'],['#8ecae6','#fb5607','#2b2d42',3,'aucun','','malins','malin'],['#cdb4db','#06d6a0','#ffbe0b',0,'long','roux','ronds','grand'],['#ffafcc','#264653','#e76f51',5,'tresses','noir','joie','sourire']]],
 ['Influenceuse mode','influ',[['#ffd6e0','#ff8fab','#ff2d55',0,'long','blond','aucun','sourire'],['#e2ece9','#2b2d42','#ff70a6',4,'afro','noir','aucun','grand'],['#fde2e4','#cdb4db','#9d4edd',2,'chignon','brun','aucun','langue'],['#cdeffd','#ffffff','#ff006e',1,'long','rose','aucun','sourire']]],
 ['Pilote de course','pilote',[['#adb5bd','#e63946','#e63946',1,'aucun','','ronds','grand'],['#8ecae6','#0077b6','#0077b6',3,'aucun','','malins','malin'],['#ffd6a5','#2b9348','#2b9348',0,'aucun','','clin','sourire'],['#e0aaff','#ff9f1c','#ff9f1c',5,'aucun','','ronds','grand']]],
 ['Star du tennis','tennis',[['#b7e4c7','#ffffff','#2a9d8f',0,'long','blond','ronds','sourire'],['#ffd6a5','#ff006e','#ffffff',4,'tresses','noir','joie','grand'],['#a9def9','#3a86ff','#ffd23f',2,'court','brun','clin','sourire'],['#fff1e6','#264653','#e76f51',1,'chignon','chatain','ronds','grand']]],
 ['DJ','dj',[['#7209b7','#f72585','#4cc9f0',4,'crete','noir','','grand'],['#03045e','#00b4d8','#ff006e',1,'pics','rose','','malin'],['#ff595e','#1d3557','#ffca3a',2,'afro','violet','','sourire'],['#2d6a4f','#ffb703','#ff006e',0,'meche','bleu','','langue']]],
 ['Idole K-pop','kpop',[['#ffc8dd','#ffffff','',1,'meche','rose','clin','sourire'],['#bde0fe','#2b2d42','',1,'court','blanc','ronds','sourire'],['#cdb4db','#7209b7','',0,'long','bleu','joie','grand'],['#a2d2ff','#ff006e','',2,'meche','violet','etoiles','sourire']]],
 ['Danseur hip-hop','hiphop',[['#ff9f1c','#2b2d42','#ffd23f',4,'tresses','noir','malins','malin'],['#3a86ff','#ff006e','#ffffff',1,'long','noir','clin','grand'],['#06d6a0','#ffbe0b','#111111',5,'aucun','','joie','sourire'],['#e63946','#f1faee','#1d3557',2,'meche','roux','ronds','langue']]],
 ['Surfeur','surf',[['#48cae4','#ffffff','#ff9f1c',2,'long','blond','joie','grand'],['#90e0ef','#0077b6','#ffd23f',4,'tresses','noir','clin','sourire'],['#ffd6a5','#06d6a0','#ff006e',1,'meche','blond','ronds','langue'],['#caf0f8','#ff595e','#3a86ff',3,'afro','brun','joie','grand']]],
 ['Champion de boxe','boxe',[['#ffd23f','#e63946','#e63946',4,'aucun','','malins','malin'],['#a8dadc','#1d3557','#1d3557',1,'aucun','','ronds','grand'],['#ffcad4','#ffffff','#ff006e',0,'aucun','','malins','sourire'],['#caffbf','#2b2d42','#2b9348',5,'aucun','','clin','malin']]],
 ['Reine du sprint','sprint',[['#ff595e','#ffd23f','#3a86ff',5,'tresses','noir','joie','grand'],['#3a86ff','#ffffff','#e63946',4,'chignon','noir','malins','malin'],['#06d6a0','#ff006e','#ffd23f',1,'long','blond','ronds','grand'],['#9b5de5','#00f5d4','#ff006e',2,'court','noir','etoiles','sourire']]],
 ['Rider BMX','bmx',[['#ffbe0b','#2b2d42','#fb5607',1,'aucun','','malins','grand'],['#b8f28a','#3a0ca3','#06d6a0',4,'aucun','','clin','langue'],['#a2d2ff','#e63946','#ffd23f',0,'long','roux','ronds','grand'],['#ffcad4','#264653','#ff006e',3,'tresses','noir','joie','sourire']]],
 ['Chef star','chef',[['#ffe5d9','#ffffff','#e63946',1,'aucun','','joie','sourire'],['#d8f3dc','#ffffff','#2a9d8f',4,'aucun','','ronds','sourire'],['#fde2e4','#ffffff','#6d597a',0,'aucun','','clin','sourire'],['#e2ece9','#ffffff','#f4a261',3,'aucun','','ronds','sourire']]],
 ['Star de cinéma','cine',[['#9d0208','#111111','#111111',0,'meche','blond','clin','sourire'],['#370617','#c1121f','#111111',4,'long','noir','ronds','grand'],['#14213d','#2b2d42','#e63946',2,'court','brun','malins','malin'],['#3c096c','#ffd23f','#111111',1,'chignon','roux','joie','sourire']]],
 ['Illusionniste','magie',[['#26215a','#1d1d2b','#e63946',1,'court','noir','malins','malin'],['#3b1d4a','#5a189a','#ffd23f',4,'long','noir','clin','sourire'],['#14394a','#1d1d2b','#06d6a0',0,'long','roux','ronds','sourire'],['#40220f','#9d0208','#ffd23f',3,'pics','brun','etoiles','grand']]],
 ['Astronaute','casque',[['#2b2d6e','#e8eef7','#ff5a36',0,'court','brun','ronds','grand'],['#14324f','#e8eef7','#3ec1ff',3,'afro','noir','joie','sourire'],['#3a1f5d','#e8eef7','#ffd23f',1,'chignon','roux','ronds','langue'],['#0f3d3e','#e8eef7','#7cff6b',5,'pics','noir','clin','grand']]],
 ['Snowboardeur','snow',[['#caf0f8','#e63946','#3a86ff',0,'long','blond','joie','grand'],['#e0fbfc','#3a0ca3','#ffd23f',3,'aucun','','clin','langue'],['#d8e2dc','#06d6a0','#ff006e',1,'tresses','chatain','ronds','sourire'],['#bde0fe','#ff9f1c','#2b2d42',4,'aucun','','malins','grand']]],
 ['Champion de natation','nage',[['#48cae4','#023e8a','#ff006e',1,'aucun','','joie','grand'],['#90e0ef','#e63946','#ffffff',4,'aucun','','ronds','sourire'],['#caf0f8','#2b2d42','#ffd23f',0,'aucun','','clin','grand'],['#00b4d8','#ff9f1c','#3a0ca3',3,'aucun','','joie','sourire']]],
 ['Rockeuse','rock',[['#1a1a2e','#16213e','#e94560',1,'crete','rose','','grand'],['#2b2d42','#3d0066','#ffd23f',4,'long','noir','','langue'],['#0b090a','#660708','#f5f3f4',0,'long','rouge','','malin'],['#22223b','#4a4e69','#ff9f1c',3,'crete','violet','','grand']]]
];
CHEV.rouge='#c1121f';
var NUM=['10','7','9','11'],BB=['23','30','8','13'];
var L=[];
T.forEach(function(t){t[2].forEach(function(v,i){
  var o={type:t[1],bg:v[0],shirt:v[1],c2:v[2],peau:PEAU[v[3]],hair:v[4],hc:CHEV[v[5]]||'#000',yeux:v[6]||'ronds',bouche:v[7]};
  if(t[1]==='foot')o.num=NUM[i];
  if(t[1]==='basket')o.num=BB[i];
  L.push({nom:t[0],svg:dessin(o)});
})});
window.AVATARS=L;
})();
