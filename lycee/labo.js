/* v2.5 : LABO, les simulateurs des fiches de rappel. Tout fonctionne hors ligne (SVG + JavaScript, aucune ressource externe).
   Une page « Labo » est ajoutée au rappel des chapitres listés dans PAGES (fichier 9-pages.js) ; chaque <div class="sim" data-sim="nom">
   est monté automatiquement dès qu'il apparaît à l'écran. */
(function(){
'use strict';
var SIMS={},NS='http://www.w3.org/2000/svg';
function E(tag,at,par,html){var e=document.createElement(tag);if(at)for(var k in at){if(k==='cls')e.className=at[k];else if(k==='on')for(var ev in at.on)e.addEventListener(ev,at.on[ev]);else e.setAttribute(k,at[k])}
  if(html!=null)e.innerHTML=html;if(par)par.appendChild(e);return e}
function S(tag,at,par,txt){var e=document.createElementNS(NS,tag);if(at)for(var k in at)e.setAttribute(k==='cls'?'class':k,at[k]);if(txt!=null)e.textContent=txt;if(par)par.appendChild(e);return e}
function vide(e){while(e.firstChild)e.removeChild(e.firstChild);return e}
function svg(par,w,h,cls){return S('svg',{viewBox:'0 0 '+w+' '+h,cls:'lab-svg'+(cls?' '+cls:''),preserveAspectRatio:'xMidYMid meet'},par)}
/* nombres à la française */
function nf(x,d){if(d==null)d=2;if(!isFinite(x))return '∞';var s=(Math.round(x*Math.pow(10,d))/Math.pow(10,d)).toLocaleString('fr-FR',{maximumFractionDigits:d});return s.replace(/ | /g,' ').replace(/^-/,'−')}
function sg(x,d){return nf(x,d)}
function sup(n){return '<sup>'+String(n).replace(/^-/,'−')+'</sup>'}
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
/* curseur : libellé, min, max, pas, valeur, affichage */
function rng(box,lab,min,max,step,val,fmt,cb){
  var L=E('label',{cls:'lab-r'},box),t=E('span',{cls:'lab-rl'},L,lab),i=E('input',{type:'range',min:min,max:max,step:step,value:val},L),v=E('b',{cls:'lab-rv'},L);
  fmt=fmt||function(x){return nf(x,3)};
  function maj(){v.innerHTML=fmt(+i.value)}
  i.addEventListener('input',function(){maj();cb&&cb(+i.value)});maj();
  var o={el:i,get v(){return +i.value},set:function(x){i.value=x;maj()},lab:t,maj:maj};return o}
/* boutons à choix unique */
function chips(box,opts,val,cb){var r=E('div',{cls:'lab-chips'},box),bs=[];
  opts.forEach(function(o,k){var b=E('button',{type:'button',cls:'lab-chip'},r,o[1]);b.addEventListener('click',function(){sel(o[0]);cb&&cb(o[0])});bs.push([o[0],b])});
  function sel(x){bs.forEach(function(p){p[1].classList.toggle('on',p[0]===x)})}sel(val);return{sel:sel,el:r}}
function btn(box,lab,cb,cls){var b=E('button',{type:'button',cls:'lab-btn'+(cls?' '+cls:'')},box,lab);b.addEventListener('click',cb);return b}
function out(box,cls){return E('div',{cls:'lab-out'+(cls?' '+cls:'')},box)}
function ligne(box){return E('div',{cls:'lab-row'},box)}
/* animation qui s'arrête toute seule quand la fiche quitte l'écran */
function anim(el,f){var t0=null,run=true;function step(t){if(!run||!el.isConnected)return;if(t0==null)t0=t;f((t-t0)/1000,t);requestAnimationFrame(step)}requestAnimationFrame(step);return{stop:function(){run=false}}}
/* repère : renvoie des fonctions de conversion */
function repere(s,o){var W=o.w,H=o.h,m=o.m||24,x0=o.x0,x1=o.x1,y0=o.y0,y1=o.y1;
  var X=function(x){return m+(x-x0)/(x1-x0)*(W-2*m)},Y=function(y){return H-m-(y-y0)/(y1-y0)*(H-2*m)};
  var g=S('g',{cls:'lab-grid'},s);
  if(o.grille!==false){for(var x=Math.ceil(x0);x<=x1;x+=(o.px||1))S('line',{x1:X(x),x2:X(x),y1:Y(y0),y2:Y(y1),cls:'g'},g);
    for(var y=Math.ceil(y0);y<=y1;y+=(o.py||1))S('line',{x1:X(x0),x2:X(x1),y1:Y(y),y2:Y(y),cls:'g'},g)}
  if(y0<=0&&y1>=0)S('line',{x1:X(x0),x2:X(x1),y1:Y(0),y2:Y(0),cls:'ax'},g);
  if(x0<=0&&x1>=0)S('line',{x1:X(0),x2:X(0),y1:Y(y0),y2:Y(y1),cls:'ax'},g);
  if(o.lx){for(x=Math.ceil(x0/o.lx)*o.lx;x<=x1;x+=o.lx)if(x)S('text',{x:X(x),y:Y(Math.max(y0,Math.min(0,y1)))+13,cls:'t s','text-anchor':'middle'},g,nf(x))}
  if(o.ly){for(y=Math.ceil(y0/o.ly)*o.ly;y<=y1;y+=o.ly)if(y)S('text',{x:X(Math.max(x0,Math.min(0,x1)))-4,y:Y(y)+4,cls:'t s','text-anchor':'end'},g,nf(y))}
  return{X:X,Y:Y,g:g}}
function courbe(f,R,x0,x1,n){var d='',ok=false;n=n||200;for(var i=0;i<=n;i++){var x=x0+(x1-x0)*i/n,y=f(x);if(!isFinite(y)||Math.abs(y)>1e4){ok=false;continue}
  d+=(ok?'L':'M')+R.X(x).toFixed(1)+' '+R.Y(y).toFixed(1);ok=true}return d}
function fleche(s,x1,y1,x2,y2,cls,tete){var g=S('g',{cls:cls||''},s);S('line',{x1:x1,y1:y1,x2:x2,y2:y2},g);var a=Math.atan2(y2-y1,x2-x1),h=tete||8;
  if(Math.hypot(x2-x1,y2-y1)>2)S('path',{d:'M'+x2+' '+y2+'L'+(x2-h*Math.cos(a-0.45))+' '+(y2-h*Math.sin(a-0.45))+'L'+(x2-h*Math.cos(a+0.45))+' '+(y2-h*Math.sin(a+0.45))+'Z',cls:'tete'},g);return g}
/* glisser un point d'un SVG (doigt ou souris) ; cb reçoit les coordonnées du SVG */
function glisse(s,el,cb){var on=false;function pt(ev){var p=s.createSVGPoint(),e=ev.touches?ev.touches[0]:ev;p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(s.getScreenCTM().inverse())}
  el.addEventListener('pointerdown',function(ev){on=true;el.setPointerCapture&&el.setPointerCapture(ev.pointerId);ev.preventDefault()});
  el.addEventListener('pointermove',function(ev){if(on){var p=pt(ev);cb(p.x,p.y)}});
  ['pointerup','pointercancel'].forEach(function(t){el.addEventListener(t,function(){on=false})})}
function hasard(a,b){return a+Math.floor(Math.random()*(b-a+1))}

function monter(root){var l=(root||document).querySelectorAll('.sim:not([data-ok])');
  for(var i=0;i<l.length;i++){var el=l[i];el.setAttribute('data-ok','1');var f=SIMS[el.getAttribute('data-sim')];
    if(!f){el.innerHTML='<p class="lab-err">Simulateur indisponible.</p>';continue}
    try{f(el,el.dataset)}catch(e){vide(el);el.innerHTML='<p class="lab-err">Simulateur indisponible.</p>';if(window.console)console.error('LABO',e)}}}
function demarrer(){monter();try{new MutationObserver(function(){monter()}).observe(document.body,{childList:true,subtree:true})}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',demarrer);else demarrer();

window.LABO={SIMS:SIMS,E:E,S:S,svg:svg,nf:nf,sup:sup,rng:rng,chips:chips,btn:btn,out:out,ligne:ligne,anim:anim,repere:repere,courbe:courbe,
  fleche:fleche,glisse:glisse,vide:vide,clamp:clamp,hasard:hasard,monter:monter,
  /* ajoute les pages Labo d'une matière au rappel des chapitres (avant « Pour aller plus loin ») */
  pages:function(slug,M){window.LABO.M=M;var P=(window.LABO_PAGES||{})[slug];if(!P)return;
    P.forEach(function(p){var i=-1;for(var k=0;k<M.length;k++)if(M[k].name===p[0]||M[k].name.indexOf(p[0])>=0){i=k;break}
      if(i<0){if(window.console)console.error('LABO : chapitre introuvable',slug,p[0]);return}
      var html='<span class="plus-tag lab-tag">Labo</span><h2>'+p[2]+'</h2><p>'+p[3]+'</p><div class="sim" data-sim="'+p[1]+'"'+(p[4]?' data-v="'+p[4]+'"':'')+'></div>';
      var L=M[i].lesson,j=L.length;for(k=0;k<L.length;k++)if(String(L[k]).indexOf('class="plus-tag"')>=0){j=k;break}
      L.splice(j,0,html)})}};
})();
/* LABO : mathématiques (3e et 2de) */
(function(L){'use strict';
var R=L.SIMS,S=L.S,E=L.E,nf=L.nf,sup=L.sup,rng=L.rng,chips=L.chips,btn=L.btn,out=L.out,ligne=L.ligne,svg=L.svg,vide=L.vide,repere=L.repere,courbe=L.courbe,fleche=L.fleche,glisse=L.glisse,anim=L.anim;
function par(x){return x<0?'('+nf(x)+')':nf(x)}

/* (−a)^n et −a^n */
R.signe=function(el){
  var s=svg(el,320,90),a,n,o;
  function maj(){vide(s);var A=a.v,N=n.v,w=Math.min(44,300/Math.max(N,1));
    for(var i=0;i<N;i++){var x=10+i*w+w/2;S('circle',{cx:x,cy:34,r:w/2-3,cls:A<0?'f3':'f2'},s);S('text',{x:x,y:38,'text-anchor':'middle',cls:'b',fill:'#fff'},s,nf(A)).style.fill='#fff'}
    if(A<0)for(i=0;i+1<N;i+=2){var x1=10+i*w+w/2,x2=x1+w;S('path',{d:'M'+x1+' 60 Q'+(x1+w/2)+' 82 '+x2+' 60',cls:'c4'},s);S('text',{x:x1+w/2,y:86,'text-anchor':'middle',cls:'s'},s,'+')}
    var v=Math.pow(A,N),w2=Math.pow(Math.abs(A),N);
    o.innerHTML='<span class="big">'+par(A)+sup(N)+' = '+nf(v,0)+'</span>'+(A<0?'<span>mais −'+nf(-A)+sup(N)+' = −('+nf(-A)+sup(N)+') = '+nf(-w2,0)+'</span><small>'+(N%2?'Exposant impair : un signe « − » reste seul, le résultat est négatif.':'Exposant pair : les signes « − » vont par deux, le résultat est positif.')+'</small>':'<small>Base positive : le résultat est toujours positif.</small>')}
  a=rng(el,'Base',-6,6,1,-3,nf,maj);n=rng(el,'Exposant',0,7,1,4,nf,maj);o=out(el);maj()};

/* exposants négatifs : a^-n = 1/a^n */
R.expneg=function(el){
  var b=2,s=svg(el,320,120),o,n;
  chips(el,[[2,'Base 2'],[10,'Base 10']],2,function(v){b=v;maj()});
  function maj(){vide(s);var N=n.v,k=Math.pow(b,Math.abs(N));
    if(N<0){var parts=Math.min(k,b===2?64:100),cols=b===2?Math.min(parts,16):10,rows=Math.ceil(parts/cols),w=300/cols,h=Math.min(100/rows,40);
      for(var i=0;i<parts;i++)S('rect',{x:10+(i%cols)*w,y:10+Math.floor(i/cols)*h,width:w-1.5,height:h-1.5,rx:2,cls:i?'pl':'f1'},s);
      if(k>parts)S('text',{x:160,y:116,'text-anchor':'middle',cls:'s'},s,'(trop de parts pour toutes les dessiner : '+nf(k,0)+')');}
    else{var c=Math.min(k,b===2?64:100),cols2=b===2?16:20,w2=300/cols2;for(i=0;i<c;i++)S('rect',{x:10+(i%cols2)*w2,y:10+Math.floor(i/cols2)*w2,width:w2-1.5,height:w2-1.5,rx:2,cls:'f2'},s);
      if(k>c)S('text',{x:160,y:116,'text-anchor':'middle',cls:'s'},s,'… et ainsi de suite jusqu\'à '+nf(k,0))}
    o.innerHTML='<span class="big">'+b+sup(N)+' = '+(N<0?'1 / '+b+sup(-N)+' = 1 / '+nf(k,0)+' = '+nf(1/k,10):nf(k,0))+'</span><small>'+(N<0?'Un exposant négatif ne rend pas le nombre négatif : il le partage en '+nf(k,0)+' parts (la part colorée).':N===0?'Par convention, a'+sup(0)+' = 1.':'Le nombre de petits carrés vaut '+b+sup(N)+'.')+'</small>'}
  n=rng(el,'Exposant',-6,6,1,-3,function(x){return nf(x)},maj);o=out(el);maj()};

/* notation scientifique : échelle des tailles */
var OBJ=[[1.2e-15,'Noyau d\'atome'],[1e-10,'Atome d\'hydrogène'],[2e-9,'Molécule d\'ADN (largeur)'],[1e-7,'Virus de la grippe'],[2e-6,'Bactérie'],[7e-6,'Globule rouge'],[7e-5,'Cheveu (épaisseur)'],[5e-3,'Fourmi'],[1.7,'Élève'],[330,'Tour Eiffel'],[8849,'Everest'],[1.2742e7,'Diamètre de la Terre'],[3.84e8,'Distance Terre-Lune'],[1.496e11,'Distance Terre-Soleil'],[9.46e15,'Une année-lumière'],[1e21,'Diamètre de la Voie lactée']];
function nsci(x){var e=Math.floor(Math.log10(x)+1e-9),m=x/Math.pow(10,e);return nf(m,2)+' × 10'+sup(e)}
R.notsci=function(el){
  var s=svg(el,320,110),o,i;
  function maj(){vide(s);var k=i.v,x=OBJ[k][0],e=Math.log10(x),X=function(p){return 14+(p+16)/(22+16)*292};
    S('line',{x1:14,x2:306,y1:60,y2:60,cls:'ax'},s);
    for(var p=-15;p<=21;p+=3){S('line',{x1:X(p),x2:X(p),y1:55,y2:65,cls:'ax'},s);S('text',{x:X(p),y:80,'text-anchor':'middle',cls:'s'},s,'10'+(p<0?'⁻':'')+String(Math.abs(p)).split('').map(function(c){return '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]}).join(''))}
    OBJ.forEach(function(ob,j){S('circle',{cx:X(Math.log10(ob[0])),cy:60,r:j===k?8:3,cls:j===k?'f1':'f2'},s)});
    S('text',{x:Math.min(250,Math.max(70,X(e))),y:36,'text-anchor':'middle',cls:'b'},s,OBJ[k][1]);
    S('text',{x:160,y:102,'text-anchor':'middle',cls:'s'},s,'Chaque graduation : 1 000 fois plus grand');
    o.innerHTML='<span class="big">'+nsci(x)+' m</span><small>'+OBJ[k][1]+' : '+(x>=1?nf(x,1).replace(/,0$/,''):'0,'+'0'.repeat(Math.max(0,-Math.floor(e)-1))+'…')+' m. La puissance de 10 indique l\'ordre de grandeur.</small>'}
  i=rng(el,'Objet',0,OBJ.length-1,1,8,function(k){return (k+1)+'/'+OBJ.length},maj);o=out(el);maj()};

/* racine carrée : côté d'un carré d'aire donnée */
R.racine=function(el){
  var s=svg(el,320,180),o,a;
  function maj(){vide(s);var A=a.v,c=Math.sqrt(A),u=16,x0=160-c*u/2,y0=90-c*u/2;
    var n=Math.floor(c);for(var i=0;i<=Math.ceil(c);i++){var p=Math.min(i,c)*u;S('line',{x1:x0+p,x2:x0+p,y1:y0,y2:y0+c*u,cls:'g'},s);S('line',{x1:x0,x2:x0+c*u,y1:y0+p,y2:y0+p,cls:'g'},s)}
    S('rect',{x:x0,y:y0,width:c*u,height:c*u,cls:'c1'},s);S('text',{x:160,y:y0+c*u+15,'text-anchor':'middle',cls:'b'},s,'√'+A+' ≈ '+nf(c,3));
    var ok=n*n===A;o.innerHTML='<span class="big">Aire '+A+' → côté √'+A+(ok?' = '+n:' ≈ '+nf(c,3))+'</span><small>'+(ok?A+' est un carré parfait : '+n+' × '+n+' = '+A+'.':n+sup(2)+' = '+n*n+' < '+A+' < '+(n+1)*(n+1)+' = '+(n+1)+sup(2)+', donc '+n+' < √'+A+' < '+(n+1)+'.')+'</small>'}
  a=rng(el,'Aire',1,100,1,40,nf,maj);o=out(el);maj()};

/* crible d'Ératosthène */
R.crible=function(el){
  var g=E('div',{cls:'lab-grille'},el),bs=[],st={},p=1,o;g.style.gridTemplateColumns='repeat(10,1fr)';
  for(var i=1;i<=100;i++)(function(i){var b=E('button',{type:'button'},g,i);b.addEventListener('click',function(){dec(i)});bs[i]=b})(i);
  var r=ligne(el);btn(r,'Nombre premier suivant',suivant,'go');btn(r,'Recommencer',raz);o=out(el);
  function raz(){st={1:'x'};p=1;maj();o.innerHTML='<small>1 n\'est pas premier. Appuie sur « Nombre premier suivant » pour barrer les multiples.</small>'}
  function maj(){for(var i=1;i<=100;i++)bs[i].className=st[i]||''}
  function suivant(){var q=p+1;while(q<=100&&st[q])q++;if(q>10){for(var i=2;i<=100;i++)if(!st[i])st[i]='p';maj();o.innerHTML='<span class="big">25 nombres premiers jusqu\'à 100</span><small>Dès que p × p dépasse 100 (p > 10), tous les nombres restants sont premiers.</small>';p=100;return}
    p=q;st[p]='p';var l=[];for(var m=2*p;m<=100;m+=p)if(!st[m]){st[m]='x';l.push(m)}maj();
    o.innerHTML='<span class="big">'+p+' est premier</span><small>On barre ses multiples : '+(l.length?l.slice(0,8).join(', ')+(l.length>8?'…':''):'aucun nouveau')+'</small>'}
  function dec(n){if(n<2){o.innerHTML='<small>1 n\'a qu\'un seul diviseur : il n\'est pas premier.</small>';return}var f=[],m=n;for(var d=2;d*d<=m;d++)while(m%d===0){f.push(d);m/=d}if(m>1)f.push(m);
    o.innerHTML='<span class="big">'+n+' = '+f.join(' × ')+'</span><small>'+(f.length===1?n+' est premier : ses seuls diviseurs sont 1 et lui-même.':'Décomposition en produit de facteurs premiers.')+'</small>'}
  raz()};

/* distributivité : modèle des aires */
R.distrib=function(el){
  var s=svg(el,320,170),o,k,a,b,c,m='1';
  chips(el,[['1','k(a + b)'],['2','(a + b)(c + d)']],'1',function(v){m=v;c.lab.parentNode.style.display=m==='2'?'':'none';maj()});
  function maj(){vide(s);var K=k.v,A=a.v,B=b.v,D=c.v,u=Math.min(26,280/(A+B),130/(m==='2'?K+D:K)),x0=20,y0=12;
    function rc(x,y,w,h,cl,t){S('rect',{x:x,y:y,width:w,height:h,cls:cl,opacity:.85,rx:3},s);S('text',{x:x+w/2,y:y+h/2+5,'text-anchor':'middle',cls:'b'},s,t)}
    rc(x0,y0,A*u,K*u,'f1',K+'×'+A);rc(x0+A*u,y0,B*u,K*u,'f2',K+'×'+B);
    if(m==='2'){rc(x0,y0+K*u,A*u,D*u,'f4',D+'×'+A);rc(x0+A*u,y0+K*u,B*u,D*u,'f3',D+'×'+B)}
    S('text',{x:x0+A*u/2,y:y0-1,'text-anchor':'middle',cls:'s'},s,'a = '+A);S('text',{x:x0+A*u+B*u/2,y:y0-1,'text-anchor':'middle',cls:'s'},s,'b = '+B);
    if(m==='1')o.innerHTML='<span class="big">'+K+' × ('+A+' + '+B+') = '+K+'×'+A+' + '+K+'×'+B+' = '+K*(A+B)+'</span><small>Le grand rectangle a la même aire que les deux petits : k(a + b) = ka + kb.</small>';
    else o.innerHTML='<span class="big">('+A+' + '+B+')('+K+' + '+D+') = '+A*K+' + '+B*K+' + '+A*D+' + '+B*D+' = '+(A+B)*(K+D)+'</span><small>Chaque terme de la 1re parenthèse multiplie chaque terme de la 2de : 4 rectangles, 4 produits.</small>'}
  k=rng(el,'k (ou c)',1,6,1,3,nf,maj);a=rng(el,'a',1,8,1,4,nf,maj);b=rng(el,'b',1,6,1,2,nf,maj);c=rng(el,'d',1,5,1,2,nf,maj);c.lab.parentNode.style.display='none';o=out(el);maj()};

/* identités remarquables */
R.identite=function(el){
  var s=svg(el,320,190),o,a,b;
  function maj(){vide(s);var A=a.v,B=b.v,u=170/(A+B),x0=75,y0=10;
    function rc(x,y,w,h,cl,t){S('rect',{x:x,y:y,width:w,height:h,cls:cl,opacity:.85},s);if(w>18&&h>14)S('text',{x:x+w/2,y:y+h/2+5,'text-anchor':'middle',cls:'b'},s,t)}
    rc(x0,y0,A*u,A*u,'f1','a²');rc(x0+A*u,y0,B*u,A*u,'f2','ab');rc(x0,y0+A*u,A*u,B*u,'f2','ab');rc(x0+A*u,y0+A*u,B*u,B*u,'f4','b²');
    S('text',{x:x0-6,y:y0+A*u/2,'text-anchor':'end',cls:'s'},s,'a = '+A);S('text',{x:x0-6,y:y0+A*u+B*u/2+4,'text-anchor':'end',cls:'s'},s,'b = '+B);
    o.innerHTML='<span class="big">('+A+' + '+B+')² = '+A*A+' + 2×'+A*B+' + '+B*B+' = '+(A+B)*(A+B)+'</span><span>(a + b)² = a² + 2ab + b² : le grand carré contient a², b² <b>et deux</b> rectangles ab.</span><small>Vérifie aussi : ('+A+' − '+B+')² = '+(A-B)*(A-B)+' = '+A*A+' − '+2*A*B+' + '+B*B+'  et  ('+A+' + '+B+')('+A+' − '+B+') = '+(A*A-B*B)+' = '+A*A+' − '+B*B+'</small>'}
  a=rng(el,'a',1,9,1,5,nf,maj);b=rng(el,'b',1,9,1,3,nf,maj);o=out(el);maj()};

/* équations : la balance */
R.balance=function(el){
  var s=svg(el,320,170),o,st,r=ligne(el);
  btn(r,'− 1 x de chaque côté',function(){if(st.a>0&&st.c>0){st.a--;st.c--;fait('On enlève un x de chaque plateau : la balance reste en équilibre.')}else non()});
  btn(r,'− 1 de chaque côté',function(){if(st.b>0&&st.d>0){st.b--;st.d--;fait('On enlève 1 de chaque plateau.')}else non()});
  btn(r,'Partager',function(){if(st.c===0&&st.b===0&&st.a>1){var k=st.a;st.a=1;st.d=st.d/k;fait('On partage chaque plateau en '+k+' parts égales : on divise par '+k+'.')}else non()});
  btn(r,'Nouvelle équation',neuve,'go');o=out(el);
  function non(){o.innerHTML=txt()+'<small>Ce geste n\'est pas possible ici : il faut faire la même chose des deux côtés, avec ce qui est présent des deux côtés.</small>'}
  function txt(){function c(x,n){return (x?(x>1?x:'')+'x':'')+(x&&n?' + ':'')+(n||!x?nf(n):'')}return '<span class="big">'+c(st.a,st.b)+' = '+c(st.c,st.d)+'</span>'}
  function fait(m){dessin();o.innerHTML=txt()+(st.a===1&&!st.b&&!st.c?'<small>Bravo : x = '+nf(st.d)+'. Vérifie en remplaçant x dans l\'équation de départ ('+st.e+').</small>':'<small>'+m+'</small>')}
  function neuve(){do{var x=L.hasard(1,5),c=L.hasard(0,2),a=c+L.hasard(1,3),b=L.hasard(0,6),d=(a-c)*x+b}while(d>16);st={a:a,b:b,c:c,d:d};
    function cc(x,n){return (x?(x>1?x:'')+'x':'')+(x&&n?' + ':'')+(n||!x?n:'')}st.e=cc(a,b)+' = '+cc(c,d);dessin();o.innerHTML=txt()+'<small>Isole x en gardant la balance en équilibre.</small>'}
  function plateau(cx,x,n){var it=[];for(var i=0;i<x;i++)it.push('x');for(i=0;i<Math.floor(n);i++)it.push('1');if(n%1)it.push('f');
    var cols=6,w=20;it.forEach(function(t,j){var px=cx-((Math.min(it.length,cols))*w)/2+(j%cols)*w,py=96-Math.floor(j/cols)*22;
      if(t==='x'){S('rect',{x:px+1,y:py-18,width:18,height:18,rx:4,cls:'f1'},s);S('text',{x:px+10,y:py-5,'text-anchor':'middle',cls:'b'},s,'x').style.fill='#fff'}
      else{S('rect',{x:px+3,y:py-13,width:13,height:13,rx:2,cls:t==='f'?'f3':'f2'},s);if(t==='f')S('text',{x:px+10,y:py-2,'text-anchor':'middle',cls:'s'},s,nf(n%1,2))}})}
  function dessin(){vide(s);S('path',{d:'M160 150 L150 166 L170 166 Z',cls:'f2'},s);S('line',{x1:160,y1:104,x2:160,y2:150,cls:'fin'},s);S('line',{x1:40,y1:104,x2:280,y2:104,cls:'c1'},s);
    S('rect',{x:30,y:100,width:110,height:6,rx:3,cls:'f2'},s);S('rect',{x:180,y:100,width:110,height:6,rx:3,cls:'f2'},s);plateau(85,st.a,st.b);plateau(235,st.c,st.d)}
  neuve()};

/* statistiques : moyenne, médiane (et quartiles, écart type en 2de) */
R.stats=function(el,d){
  var s=svg(el,320,190),o,v=[12,8,15,10,17,9,13],tri=false,deux=d.v==='2';
  var r=ligne(el);btn(r,'Trier',function(){tri=!tri;maj()});btn(r,'Valeur extrême',function(){v[v.length-1]=20;v[0]=1;maj()});btn(r,'Ajouter une note',function(){if(v.length<11){v.push(10);maj()}});btn(r,'Retirer',function(){if(v.length>3){v.pop();maj()}});
  o=out(el);E('small',{cls:'lab-note'},el,'Fais glisser le haut des barres pour changer les notes.');
  var R0={X:function(i){return 24+i*(280/v.length)},Y:function(y){return 170-y*7.5}};
  function q(a,p){var k=Math.ceil(p*a.length);return a[k-1]}
  function maj(){vide(s);var a=v.slice(),n=a.length,w=280/n,ord=a.slice().sort(function(x,y){return x-y}),aff=tri?ord:a;
    for(var y=0;y<=20;y+=5){S('line',{x1:20,x2:310,y1:R0.Y(y),y2:R0.Y(y),cls:'g'},s);S('text',{x:16,y:R0.Y(y)+4,'text-anchor':'end',cls:'s'},s,y)}
    aff.forEach(function(x,i){var b=S('rect',{x:24+i*w+3,y:R0.Y(x),width:w-6,height:x*7.5,rx:4,cls:'f2',opacity:.8},s);S('text',{x:24+i*w+w/2,y:R0.Y(x)-4,'text-anchor':'middle',cls:'s'},s,x);
      if(!tri){var h=S('rect',{x:24+i*w,y:0,width:w,height:180,fill:'transparent'},s);glisse(s,h,function(px,py){v[i]=Math.round(Math.max(0,Math.min(20,(170-py)/7.5)));maj()})}});
    var moy=a.reduce(function(p,c){return p+c},0)/n,med=n%2?ord[(n-1)/2]:(ord[n/2-1]+ord[n/2])/2;
    S('line',{x1:20,x2:310,y1:R0.Y(moy),y2:R0.Y(moy),cls:'c1'},s);S('line',{x1:20,x2:310,y1:R0.Y(med),y2:R0.Y(med),cls:'c3','stroke-dasharray':'6 4'},s);
    var h='<span><span class="k1">Moyenne '+nf(moy,2)+'</span> · <span class="k3">Médiane '+nf(med,2)+'</span> · Étendue '+(ord[n-1]-ord[0])+'</span>';
    if(deux){var et=Math.sqrt(a.reduce(function(p,c){return p+(c-moy)*(c-moy)},0)/n);h+='<span>Q1 = '+q(ord,.25)+' · Q3 = '+q(ord,.75)+' · écart type ≈ '+nf(et,2)+'</span>'}
    o.innerHTML=h+'<small>'+(Math.abs(moy-med)>1.5?'Une valeur extrême tire la moyenne, mais la médiane bouge peu.':'Médiane : la moitié des notes est en dessous, l\'autre au-dessus (trie pour la voir).')+'</small>'}
  maj()};

/* probabilités : lancers de dés, loi des grands nombres */
R.des=function(el){
  var s=svg(el,320,180),o,m='1',c,N;
  chips(el,[['1','Un dé'],['2','Somme de deux dés']],'1',function(v){m=v;raz()});
  var r=ligne(el);[1,10,100,1000].forEach(function(k){btn(r,'+ '+k,function(){lance(k)},k===100?'go':'')});btn(r,'Effacer',raz);o=out(el);
  function th(i){return m==='1'?1/6:(6-Math.abs(i-7))/36}
  function raz(){c={};N=0;maj()}
  function lance(k){for(var j=0;j<k;j++){var x=L.hasard(1,6)+(m==='2'?L.hasard(1,6):0);c[x]=(c[x]||0)+1}N+=k;maj()}
  function maj(){vide(s);var lo=m==='1'?1:2,hi=m==='1'?6:12,n=hi-lo+1,w=280/n,Y=function(f){return 150-f*(m==='1'?420:700)};
    for(var i=lo;i<=hi;i++){var f=N?(c[i]||0)/N:0,x=24+(i-lo)*w;S('rect',{x:x+3,y:Y(f),width:w-6,height:150-Y(f),rx:3,cls:'f2',opacity:.85},s);
      S('line',{x1:x+1,x2:x+w-1,y1:Y(th(i)),y2:Y(th(i)),cls:'c1'},s);S('text',{x:x+w/2,y:168,'text-anchor':'middle',cls:'s'},s,i)}
    var e=0;for(i=lo;i<=hi;i++)e=Math.max(e,Math.abs((N?(c[i]||0)/N:0)-th(i)));
    o.innerHTML='<span class="big">'+nf(N,0)+' lancer'+(N>1?'s':'')+'</span><small>Barres : fréquences observées. Traits : probabilités ('+(m==='1'?'1/6 ≈ 0,167':'de 1/36 pour 2 ou 12 à 6/36 pour 7')+'). '+(N?'Plus grand écart : '+nf(e,3)+'. '+(N<200?'Lance encore : plus on lance, plus les fréquences se rapprochent des probabilités.':'Avec beaucoup de lancers, la fréquence se stabilise près de la probabilité.'):'')+'</small>'}
  raz()};

/* pourcentages : coefficient multiplicateur */
R.pourcent=function(el){
  var s=svg(el,320,110),o,p,t;
  function maj(){vide(s);var P=p.v,T=t.v,k=1+T/100,N=P*k,sc=280/Math.max(P,N,1);
    S('rect',{x:20,y:18,width:P*sc,height:28,rx:5,cls:'f2'},s);S('text',{x:26,y:37,cls:'b'},s,nf(P,2)+' €').style.fill='#fff';
    S('rect',{x:20,y:62,width:N*sc,height:28,rx:5,cls:T>=0?'f1':'f3'},s);S('text',{x:26,y:81,cls:'b'},s,nf(N,2)+' €').style.fill='#fff';
    o.innerHTML='<span class="big">'+nf(P,2)+' × '+nf(k,2)+' = '+nf(N,2)+' €</span><small>'+(T>=0?'Augmenter de '+T+' %':'Baisser de '+(-T)+' %')+' revient à multiplier par 1 '+(T>=0?'+ ':'− ')+nf(Math.abs(T)/100,2)+' = '+nf(k,2)+'. Écart : '+nf(N-P,2)+' €.</small>'}
  p=rng(el,'Prix (€)',10,200,1,80,nf,maj);t=rng(el,'Évolution (%)',-80,100,5,-25,function(x){return (x>0?'+':'')+nf(x)+' %'},maj);o=out(el);maj()};

/* évolutions successives, indices */
R.evolutions=function(el){
  var s=svg(el,320,150),o,a,b;
  function maj(){vide(s);var k1=1+a.v/100,k2=1+b.v/100,v=[100,100*k1,100*k1*k2],mx=Math.max.apply(null,v)*1.1;
    v.forEach(function(x,i){var h=x/mx*110,X=40+i*95;S('rect',{x:X,y:125-h,width:60,height:h,rx:5,cls:i?(x>=v[i-1]?'f1':'f3'):'f2',opacity:.85},s);S('text',{x:X+30,y:120-h,'text-anchor':'middle',cls:'b'},s,nf(x,1));
      S('text',{x:X+30,y:142,'text-anchor':'middle',cls:'s'},s,['Départ','Après 1','Après 2'][i])});
    var g=(k1*k2-1)*100;o.innerHTML='<span class="big">Coefficient global : '+nf(k1,2)+' × '+nf(k2,2)+' = '+nf(k1*k2,4)+'</span><span>Évolution globale : '+(g>=0?'+':'')+nf(g,2)+' % (et non '+(a.v+b.v>=0?'+':'')+nf(a.v+b.v)+' %)</span><small>Les pourcentages ne s\'additionnent pas : on multiplie les coefficients. Indice base 100 : '+nf(v[2],1)+'.</small>'}
  a=rng(el,'1re évolution',-50,100,5,20,function(x){return (x>0?'+':'')+x+' %'},maj);b=rng(el,'2de évolution',-50,100,5,-20,function(x){return (x>0?'+':'')+x+' %'},maj);o=out(el);maj()};

/* fonctions : image et antécédent */
var FN={c:[function(x){return x*x-3},'x² − 3'],a:[function(x){return -2*x+4},'−2x + 4'],t:[function(x){return x*x*x/4-x},'x³/4 − x']};
R.fonction=function(el){
  var s=svg(el,320,240),o,f='c',m='i',x,y;
  chips(el,[['c','f(x) = x² − 3'],['a','f(x) = −2x + 4'],['t','f(x) = x³/4 − x']],'c',function(v){f=v;maj()});
  chips(el,[['i','Image'],['a','Antécédents']],'i',function(v){m=v;x.lab.parentNode.style.display=m==='i'?'':'none';y.lab.parentNode.style.display=m==='a'?'':'none';maj()});
  function maj(){vide(s);var F=FN[f][0],Rr=repere(s,{w:320,h:240,x0:-4,x1:4,y0:-5,y1:7,lx:1,ly:2});S('path',{d:courbe(F,Rr,-4,4),cls:'c2'},s);
    if(m==='i'){var X=x.v,Y=F(X);S('path',{d:'M'+Rr.X(X)+' '+Rr.Y(0)+'V'+Rr.Y(Y)+'H'+Rr.X(0),cls:'c1','stroke-dasharray':'5 4','stroke-width':2},s);S('circle',{cx:Rr.X(X),cy:Rr.Y(Y),r:6,cls:'f1 pt'},s);
      o.innerHTML='<span class="big">f('+nf(X)+') = '+nf(Y,3)+'</span><small>L\'image de '+nf(X)+' se lit sur l\'axe vertical : on part de x, on monte jusqu\'à la courbe, on lit y.</small>'}
    else{var Yv=y.v,sol=[];S('line',{x1:Rr.X(-4),x2:Rr.X(4),y1:Rr.Y(Yv),y2:Rr.Y(Yv),cls:'c3','stroke-width':2},s);
      for(var i=0;i<800;i++){var a=-4+i*8/800,b=a+8/800,fa=F(a)-Yv,fb=F(b)-Yv;if(fa===0||fa*fb<0){for(var k=0;k<40;k++){var c=(a+b)/2;if((F(a)-Yv)*(F(c)-Yv)<=0)b=c;else a=c}sol.push((a+b)/2)}}
      sol.forEach(function(z){S('path',{d:'M'+Rr.X(z)+' '+Rr.Y(Yv)+'V'+Rr.Y(0),cls:'c1','stroke-dasharray':'5 4','stroke-width':2},s);S('circle',{cx:Rr.X(z),cy:Rr.Y(Yv),r:6,cls:'f1 pt'},s)});
      o.innerHTML='<span class="big">'+(sol.length?sol.length+' antécédent'+(sol.length>1?'s':'')+' de '+nf(Yv)+' : '+sol.map(function(z){return '≈ '+nf(z,2)}).join(' ; '):'Aucun antécédent de '+nf(Yv)+' entre −4 et 4')+'</span><small>Une image est unique ; un nombre peut avoir 0, 1 ou plusieurs antécédents.</small>'}}
  x=rng(el,'x',-4,4,0.5,2,nf,maj);y=rng(el,'y',-4,6,0.5,1,nf,maj);y.lab.parentNode.style.display='none';o=out(el);maj()};

/* fonctions affines */
R.affine=function(el){
  var s=svg(el,320,260),o,a,b;
  function maj(){vide(s);var A=a.v,B=b.v,Rr=repere(s,{w:320,h:260,x0:-5,x1:5,y0:-6,y1:6,lx:1,ly:2}),F=function(x){return A*x+B};
    S('path',{d:courbe(F,Rr,-5,5,2),cls:'c2'},s);
    var x1=1,y1=F(x1);S('path',{d:'M'+Rr.X(x1)+' '+Rr.Y(y1)+'H'+Rr.X(x1+1)+'V'+Rr.Y(F(x1+1)),cls:'c1','stroke-width':2.5},s);
    S('text',{x:Rr.X(x1+.5),y:Rr.Y(y1)+(A>=0?14:-6),'text-anchor':'middle',cls:'s'},s,'+1');S('text',{x:Rr.X(x1+1)+5,y:Rr.Y(y1+A/2)+4,cls:'b'},s,(A>=0?'+':'')+nf(A));
    S('circle',{cx:Rr.X(0),cy:Rr.Y(B),r:6,cls:'f3 pt'},s);
    var e='f(x) = '+(A?(A===1?'':A===-1?'−':nf(A))+'x':'')+(B?(A?(B>0?' + ':' − ')+nf(Math.abs(B)):nf(B)):(A?'':'0'));
    o.innerHTML='<span class="big">'+e+'</span><small><span class="k1">Coefficient directeur a = '+nf(A)+'</span> : quand x augmente de 1, y '+(A>0?'augmente':A<0?'diminue':'ne change pas')+(A?' de '+nf(Math.abs(A)):'')+'. <span class="k3">Ordonnée à l\'origine b = '+nf(B)+'</span> : la droite coupe l\'axe vertical en '+nf(B)+'.'+(B===0?' Ici b = 0 : fonction linéaire (proportionnalité), la droite passe par l\'origine.':'')+'</small>'}
  a=rng(el,'a',-3,3,0.5,1.5,nf,maj);b=rng(el,'b',-5,5,0.5,-1,nf,maj);o=out(el);maj()};

/* Pythagore */
R.pythagore=function(el){
  var s=svg(el,320,250),o,a,b;
  function maj(){vide(s);var A=a.v,B=b.v,C=Math.hypot(A,B);
    /* triangle rectangle en O(0,0), A1(A,0), B1(0,B) en unités ; carrés construits à l'extérieur */
    var O=[0,0],P1=[A,0],P2=[0,B],sq=[[O,P1,[A,-A],[0,-A]],[O,[-B,0],[-B,B],P2],[P1,P2,[B,A+B],[A+B,A]]];
    var all=[].concat.apply([],sq),mx=Math.min.apply(null,all.map(function(p){return p[0]})),Mx=Math.max.apply(null,all.map(function(p){return p[0]})),my=Math.min.apply(null,all.map(function(p){return p[1]})),My=Math.max.apply(null,all.map(function(p){return p[1]}));
    var u=Math.min(296/(Mx-mx),226/(My-my)),T=function(p){return[12+(p[0]-mx)*u,238-(p[1]-my)*u]};
    var cl=['f2','f4','f1'];sq.forEach(function(q,k){S('path',{d:'M'+q.map(function(p){return T(p).join(' ')}).join('L')+'Z',cls:cl[k],opacity:.4},s)});
    var t=[O,P1,P2].map(T);S('path',{d:'M'+t.map(function(p){return p.join(' ')}).join('L')+'Z',cls:'fin','stroke-width':2.5},s);S('path',{d:'M'+(t[0][0]+10)+' '+t[0][1]+'V'+(t[0][1]-10)+'H'+t[0][0],cls:'fin'},s);
    function lab(p,txt){var q=T(p);S('text',{x:q[0],y:q[1]+4,'text-anchor':'middle',cls:'b'},s,txt)}
    lab([A/2,-A/2],nf(A)+'² = '+nf(A*A,2));lab([-B/2,B/2],nf(B)+'² = '+nf(B*B,2));lab([(A+B)/2,(A+B)/2],nf(C,2)+'² = '+nf(C*C,2));
    var ent=Math.abs(C-Math.round(C))<1e-9;
    o.innerHTML='<span class="big">'+nf(C,2)+'² = '+nf(A)+'² + '+nf(B)+'² = '+nf(A*A,2)+' + '+nf(B*B,2)+' = '+nf(A*A+B*B,2)+'</span><small>L\'aire du carré construit sur l\'hypoténuse (le plus grand) est égale à la somme des aires des deux autres carrés. Hypoténuse = √'+nf(A*A+B*B,2)+(ent?' = '+Math.round(C)+' : triplet pythagoricien !':' ≈ '+nf(C,2))+'</small>'}
  a=rng(el,'Côté 1',1,10,0.5,3,nf,maj);b=rng(el,'Côté 2',1,10,0.5,4,nf,maj);o=out(el);maj()};

/* Thalès */
R.thales=function(el){
  var s=svg(el,320,220),o,k,cfg='t';
  chips(el,[['t','Triangles emboîtés'],['p','Papillon']],'t',function(v){cfg=v;k.el.min=v==='t'?0.1:-1;k.el.max=v==='t'?1.35:-0.1;k.set(v==='t'?0.6:-0.6);maj()});
  var A,B,C,cm=30;
  function d(p,q){return Math.hypot(p[0]-q[0],p[1]-q[1])/cm}
  function maj(){vide(s);if(cfg==='t'){A=[30,140];B=[230,140];C=[150,40]}else{A=[160,110];B=[290,110];C=[230,30]}
    var K=k.v,M=[A[0]+K*(B[0]-A[0]),A[1]+K*(B[1]-A[1])],N=[A[0]+K*(C[0]-A[0]),A[1]+K*(C[1]-A[1])],g=S('g',{},s);
    S('path',{d:'M'+A+'L'+B+'L'+C+'Z',cls:'c2'},g);S('line',{x1:M[0],y1:M[1],x2:N[0],y2:N[1],cls:'c1'},g);
    S('line',{x1:A[0],y1:A[1],x2:M[0],y2:M[1],cls:'fin','stroke-dasharray':'4 3'},g);S('line',{x1:A[0],y1:A[1],x2:N[0],y2:N[1],cls:'fin','stroke-dasharray':'4 3'},g);
    [[A,'A',-12,4],[B,'B',6,4],[C,'C',4,-6],[M,'M',-4,16],[N,'N',-14,0]].forEach(function(p){S('circle',{cx:p[0][0],cy:p[0][1],r:3.5,cls:'f3'},g);S('text',{x:p[0][0]+p[2],y:p[0][1]+p[3],cls:'b'},g,p[1])});
    var r=Math.abs(K);o.innerHTML='<span class="big">AM/AB = AN/AC = MN/BC = '+nf(r,2)+'</span><span>AM = '+nf(d(A,M),2)+' ; AB = '+nf(d(A,B),2)+' ; AN = '+nf(d(A,N),2)+' ; AC = '+nf(d(A,C),2)+' ; MN = '+nf(d(M,N),2)+' ; BC = '+nf(d(B,C),2)+'</span><small>(MN) reste parallèle à (BC) : les longueurs du petit triangle sont proportionnelles à celles du grand.'+(r>1?' Ici le triangle AMN est un agrandissement.':'')+'</small>'}
  k=rng(el,'Position de M',0.1,1.4,0.05,0.6,function(x){return nf(Math.abs(x),2)},maj);o=out(el);maj()};

/* trigonométrie */
R.trigo=function(el){
  var s=svg(el,320,210),o,a;
  function maj(){vide(s);var t=a.v*Math.PI/180,h=250,A=[30,190],B=[30+h*Math.cos(t),190],C=[30+h*Math.cos(t),190-h*Math.sin(t)];
    S('line',{x1:A[0],y1:A[1],x2:B[0],y2:B[1],cls:'c2'},s);S('line',{x1:B[0],y1:B[1],x2:C[0],y2:C[1],cls:'c3'},s);S('line',{x1:A[0],y1:A[1],x2:C[0],y2:C[1],cls:'c1'},s);
    S('path',{d:'M'+(B[0]-10)+' 190V180H'+B[0],cls:'fin'},s);S('path',{d:'M'+(A[0]+34)+' 190A34 34 0 0 0 '+(A[0]+34*Math.cos(t))+' '+(190-34*Math.sin(t)),cls:'fin'},s);
    S('text',{x:A[0]+40,y:184,cls:'s'},s,a.v+'°');S('text',{x:(A[0]+B[0])/2,y:204,'text-anchor':'middle',cls:'s'},s,'adjacent '+nf(Math.cos(t),3));
    S('text',{x:B[0]+6,y:(B[1]+C[1])/2,cls:'s'},s,'opposé '+nf(Math.sin(t),3));S('text',{x:(A[0]+C[0])/2-8,y:(A[1]+C[1])/2-6,'text-anchor':'end',cls:'s'},s,'hypoténuse 1');
    o.innerHTML='<span><span class="k2">cos '+a.v+'° = adj/hyp ≈ '+nf(Math.cos(t),3)+'</span> · <span class="k3">sin = opp/hyp ≈ '+nf(Math.sin(t),3)+'</span> · tan = opp/adj ≈ '+nf(Math.tan(t),3)+'</span><small>Avec une hypoténuse de 1, le côté adjacent mesure exactement cos, le côté opposé sin. Quand l\'angle grandit, cos diminue et sin augmente.</small>'}
  a=rng(el,'Angle',5,85,1,35,function(x){return x+'°'},maj);o=out(el);maj()};

/* transformations */
R.transfo=function(el){
  var s=svg(el,320,240),o,t='ax',p;
  var F=[[0,0],[0,3],[2,3],[2,2],[1,2],[1,0]];
  chips(el,[['ax','Symétrie axiale'],['ce','Symétrie centrale'],['tr','Translation'],['ro','Rotation'],['ho','Homothétie']],'ax',function(v){t=v;cfg();maj()});
  function cfg(){var c={ax:[-3,3,0.5,1,'Axe x ='],ce:[0,0,1,0,''],tr:[-4,4,1,3,'Vecteur →'],ro:[-180,180,15,90,'Angle'],ho:[-2,2,0.25,1.5,'Rapport k']}[t];
    p.el.min=c[0];p.el.max=c[1];p.el.step=c[2];p.set(c[3]);p.lab.textContent=c[4];p.lab.parentNode.style.display=t==='ce'?'none':''}
  function img(q){var x=q[0]+1,y=q[1]+1,v=p.v;switch(t){case 'ax':return[2*v-x,y];case 'ce':return[-x,-y];case 'tr':return[x+v,y-2];
    case 'ro':var a=v*Math.PI/180;return[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];case 'ho':return[v*x,v*y]}}
  function maj(){vide(s);var Rr=repere(s,{w:320,h:240,x0:-6,x1:6,y0:-4.5,y1:4.5,lx:2,ly:2});function pl(P,cl){S('path',{d:'M'+P.map(function(q){return Rr.X(q[0])+' '+Rr.Y(q[1])}).join('L')+'Z',cls:cl,opacity:.9},s)}
    var P=F.map(function(q){return[q[0]+1,q[1]+1]}),I=F.map(img);pl(P,'c2');pl(I,'c1');
    if(t==='ax')S('line',{x1:Rr.X(p.v),x2:Rr.X(p.v),y1:Rr.Y(-4.5),y2:Rr.Y(4.5),cls:'c3','stroke-dasharray':'6 4'},s);
    if(t==='ce'||t==='ro'||t==='ho')S('circle',{cx:Rr.X(0),cy:Rr.Y(0),r:5,cls:'f3'},s);
    if(t==='tr')fleche(s,Rr.X(-5),Rr.Y(-3.5),Rr.X(-5+p.v),Rr.Y(-5.5+2),'c3');
    var k=Math.abs(p.v),msg={ax:'Symétrie d\'axe vertical x = '+nf(p.v)+' : la figure est retournée (comme dans un miroir).',ce:'Symétrie de centre O : c\'est une rotation de 180°.',tr:'Translation : la figure glisse sans tourner.',ro:'Rotation de centre O et d\'angle '+p.v+'°'+(p.v>0?' (sens inverse des aiguilles d\'une montre)':'')+'.',ho:'Homothétie de centre O et de rapport '+nf(p.v)+' : longueurs × '+nf(k)+', aires × '+nf(k*k,4)+(p.v<0?' ; k négatif : l\'image passe de l\'autre côté de O.':'.')}[t];
    o.innerHTML='<small>'+msg+(t==='ho'?'':' Longueurs, angles et aires sont conservés.')+'</small>'}
  p=rng(el,'',-3,3,0.5,1,nf,maj);o=out(el);cfg();maj()};

/* vitesse : d = v × t */
R.vitesse=function(el){
  var s=svg(el,320,90),o,v,t,dst=0;
  function maj(){var V=v.v,T=t.v,D=V*T/60;o.innerHTML='<span class="big">d = v × t = '+V+' km/h × '+nf(T/60,3)+' h = '+nf(D,2)+' km</span><small>'+T+' min = '+nf(T/60,3)+' h (on divise par 60). '+V+' km/h ≈ '+nf(V/3.6,1)+' m/s (on divise par 3,6).</small>';dst=D}
  v=rng(el,'Vitesse',5,130,5,90,function(x){return x+' km/h'},maj);t=rng(el,'Durée',5,180,5,40,function(x){return x+' min'},maj);o=out(el);maj();
  anim(el,function(tt){vide(s);S('rect',{x:0,y:46,width:320,height:22,cls:'pl'},s);for(var i=0;i<16;i++)S('rect',{x:(i*24-(tt*v.v/2)%24+24)%340-10,y:56,width:12,height:2,cls:'f2'},s);
    var pos=20+((tt*0.25)%1)*Math.min(280,dst/(130*3)*280+20);S('rect',{x:pos,y:34,width:34,height:14,rx:4,cls:'f1'},s);S('circle',{cx:pos+8,cy:50,r:4,cls:'f3'},s);S('circle',{cx:pos+26,cy:50,r:4,cls:'f3'},s);
    S('text',{x:310,y:24,'text-anchor':'end',cls:'s'},s,'en '+t.v+' min : '+nf(dst,1)+' km')})};

/* volumes */
R.volume=function(el){
  var s=svg(el,320,200),o,f='cy',r,h;
  chips(el,[['cy','Cylindre'],['co','Cône'],['bo','Boule'],['pa','Pavé'],['py','Pyramide']],'cy',function(v){f=v;h.lab.parentNode.style.display=f==='bo'?'none':'';r.lab.textContent=f==='pa'||f==='py'?'Côté base':'Rayon';maj()});
  function maj(){vide(s);var R_=r.v,H=h.v,u=Math.min(13,150/(2*R_+0.1),150/(H+0.1)),cx=160,by=180,rx=R_*u,ry=rx*0.3,hh=H*u,V,fm;
    if(f==='cy'){S('path',{d:'M'+(cx-rx)+' '+by+'V'+(by-hh)+'M'+(cx+rx)+' '+by+'V'+(by-hh),cls:'c2'},s);S('ellipse',{cx:cx,cy:by,rx:rx,ry:ry,cls:'c2'},s);S('ellipse',{cx:cx,cy:by-hh,rx:rx,ry:ry,cls:'c2 f2','fill-opacity':.25},s);V=Math.PI*R_*R_*H;fm='π × r² × h'}
    else if(f==='co'){S('path',{d:'M'+(cx-rx)+' '+by+'L'+cx+' '+(by-hh)+'L'+(cx+rx)+' '+by,cls:'c2'},s);S('ellipse',{cx:cx,cy:by,rx:rx,ry:ry,cls:'c2'},s);V=Math.PI*R_*R_*H/3;fm='π × r² × h ÷ 3'}
    else if(f==='bo'){var rr=Math.min(R_*u,85);S('circle',{cx:cx,cy:100,r:rr,cls:'c2 f2','fill-opacity':.2},s);S('ellipse',{cx:cx,cy:100,rx:rr,ry:rr*0.3,cls:'c2','stroke-dasharray':'5 4'},s);V=4/3*Math.PI*Math.pow(R_,3);fm='4/3 × π × r³'}
    else{var a=R_*u,dx=a*0.5,dy=a*0.35,x0=cx-a/2-dx/2;
      if(f==='pa'){S('path',{d:'M'+x0+' '+by+'h'+a+'v'+(-hh)+'h'+(-a)+'Z M'+x0+' '+(by-hh)+'l'+dx+' '+(-dy)+'h'+a+'l'+(-dx)+' '+dy+' M'+(x0+a)+' '+by+'l'+dx+' '+(-dy)+'v'+(-hh),cls:'c2'},s);V=R_*R_*H;fm='côté × côté × h'}
      else{var tx=x0+a/2+dx/2,ty=by-dy/2-hh;S('path',{d:'M'+x0+' '+by+'h'+a+'l'+dx+' '+(-dy)+'h'+(-a)+'Z',cls:'c2','stroke-dasharray':'0'},s);S('path',{d:'M'+x0+' '+by+'L'+tx+' '+ty+'L'+(x0+a)+' '+by+'M'+tx+' '+ty+'L'+(x0+a+dx)+' '+(by-dy)+'M'+tx+' '+ty+'L'+(x0+dx)+' '+(by-dy),cls:'c2'},s);V=R_*R_*H/3;fm='aire de la base × h ÷ 3'}}
    o.innerHTML='<span class="big">V = '+fm+' ≈ '+nf(V,1)+' cm³</span><small>Soit environ '+nf(V/1000,3)+' L (1 L = 1 000 cm³).'+(f==='co'||f==='py'?' Un cône (ou une pyramide) remplit exactement le tiers du cylindre (ou du prisme) de même base et de même hauteur.':'')+'</small>'}
  r=rng(el,'Rayon',1,10,0.5,4,function(x){return nf(x)+' cm'},maj);h=rng(el,'Hauteur',1,15,0.5,8,function(x){return nf(x)+' cm'},maj);o=out(el);maj()};

/* agrandissement, réduction */
R.zoom=function(el){
  var s=svg(el,320,170),o,k;
  function maj(){vide(s);var K=k.v,u=24,a=2*u;
    S('rect',{x:20,y:150-a,width:a,height:a,cls:'c2 f2','fill-opacity':.25},s);S('text',{x:20+a/2,y:166,'text-anchor':'middle',cls:'s'},s,'carré de 2 cm');
    var b=a*K,x0=110;S('rect',{x:x0,y:150-b,width:b,height:b,cls:'c1 f1','fill-opacity':.2},s);
    if(K>=1&&K%1===0)for(var i=1;i<K;i++){S('line',{x1:x0+i*a,x2:x0+i*a,y1:150-b,y2:150,cls:'g'},s);S('line',{x1:x0,x2:x0+b,y1:150-i*a,y2:150-i*a,cls:'g'},s)}
    o.innerHTML='<span><span class="k1">Longueurs × '+nf(K)+'</span> · aires × '+nf(K)+'² = '+nf(K*K,4)+' · volumes × '+nf(K)+'³ = '+nf(K*K*K,4)+'</span><small>Côté : 2 → '+nf(2*K,2)+' cm ; aire : 4 → '+nf(4*K*K,2)+' cm²'+(K>1&&K%1===0?' ('+K*K+' petits carrés)':'')+' ; un cube de 2 cm passerait de 8 à '+nf(8*K*K*K,2)+' cm³. '+(K>1?'Agrandissement':K<1?'Réduction':'Même taille')+'.</small>'}
  k=rng(el,'Rapport k',0.25,3,0.25,2,nf,maj);o=out(el);maj()};

/* tortue : Scratch ou Python */
R.tortue=function(el,d){
  var py=d.v==='py',s=svg(el,320,240),o,n,l,a,c,prog=0;
  chips(el,[['4','Carré'],['3','Triangle'],['6','Hexagone'],['5','Étoile']],'4',function(v){var p={4:[4,90,90],3:[3,110,120],6:[6,60,60],5:[5,120,144]}[v];n.set(p[0]);l.set(p[1]);a.set(p[2]);maj()});
  n=rng(el,'Répéter',1,24,1,4,function(x){return x+' fois'},maj);l=rng(el,'Avancer',10,140,5,90,function(x){return x+' pas'},maj);a=rng(el,'Tourner',5,180,1,90,function(x){return x+'°'},maj);
  c=E('div',{cls:'lab-code'},el);o=out(el);
  function maj(){prog=0;c.textContent=py?'from turtle import *\nfor i in range('+n.v+'):\n    forward('+l.v+')\n    left('+a.v+')':'quand le drapeau est cliqué\nstylo en position d\'écriture\nrépéter '+n.v+' fois\n    avancer de '+l.v+' pas\n    tourner ↺ de '+a.v+' degrés\nfin';
    var tot=n.v*a.v;o.innerHTML='<small>La tortue tourne en tout de '+n.v+' × '+a.v+' = '+tot+'°. '+(tot%360===0?'C\'est un multiple de 360° : elle revient à son point de départ, dans la même direction'+(tot===360?' (un seul tour : polygone régulier, angle 360 ÷ '+n.v+')':'')+'.':'Ce n\'est pas un multiple de 360° : la figure ne se referme pas.')+'</small>'}
  maj();
  anim(el,function(t){prog=Math.min(1,prog+0.012);var N=n.v,Lg=l.v,A=a.v*Math.PI/180,pts=[[0,0]],h=0,x=0,y=0;
    for(var i=0;i<N;i++){x+=Lg*Math.cos(h);y+=Lg*Math.sin(h);pts.push([x,y]);h-=A}
    var mx=Math.min.apply(null,pts.map(function(p){return p[0]})),Mx=Math.max.apply(null,pts.map(function(p){return p[0]})),my=Math.min.apply(null,pts.map(function(p){return p[1]})),My=Math.max.apply(null,pts.map(function(p){return p[1]}));
    var sc=Math.min(1,280/Math.max(Mx-mx,1),200/Math.max(My-my,1)),ox=160-(mx+Mx)/2*sc,oy=120-(my+My)/2*sc;
    vide(s);var k=prog*N,dd='M'+(ox)+' '+(oy),last=[ox,oy],hh=0;
    for(i=0;i<N&&i<k;i++){var f=Math.min(1,k-i),p0=pts[i],p1=pts[i+1],X=ox+(p0[0]+(p1[0]-p0[0])*f)*sc,Y=oy+(p0[1]+(p1[1]-p0[1])*f)*sc;dd+='L'+X+' '+Y;last=[X,Y];hh=-i*A}
    S('path',{d:dd,cls:'c1'},s);var g=S('g',{transform:'translate('+last[0]+' '+last[1]+') rotate('+(hh*180/Math.PI)+')'},s);S('path',{d:'M10 0L-6 -7L-3 0L-6 7Z',cls:'f2'},g)})};

/* valeur absolue : distance sur la droite graduée */
R.valabs=function(el){
  var s=svg(el,320,110),o,a,b;
  function maj(){vide(s);var X=function(x){return 20+(x+10)*14};S('line',{x1:10,x2:310,y1:60,y2:60,cls:'ax'},s);
    for(var i=-10;i<=10;i++){S('line',{x1:X(i),x2:X(i),y1:56,y2:64,cls:'ax'},s);if(i%2===0)S('text',{x:X(i),y:80,'text-anchor':'middle',cls:'s'},s,nf(i))}
    var A=a.v,B=b.v;S('line',{x1:X(A),x2:X(B),y1:60,y2:60,cls:'c1','stroke-width':6},s);S('circle',{cx:X(A),cy:60,r:7,cls:'f2 pt'},s);S('circle',{cx:X(B),cy:60,r:7,cls:'f3 pt'},s);
    S('text',{x:X(A),y:40,'text-anchor':'middle',cls:'b'},s,'a');S('text',{x:X(B),y:40,'text-anchor':'middle',cls:'b'},s,'b');S('text',{x:(X(A)+X(B))/2,y:100,'text-anchor':'middle',cls:'b'},s,'distance '+nf(Math.abs(A-B)));
    o.innerHTML='<span class="big">|a − b| = |'+nf(A)+' − '+par(B)+'| = |'+nf(A-B)+'| = '+nf(Math.abs(A-B))+'</span><small>|a − b| est la distance entre a et b sur la droite graduée ; |x| est la distance entre x et 0. Ainsi |x − '+par(B)+'| ≤ '+nf(Math.abs(A-B))+' ⟺ x ∈ ['+nf(B-Math.abs(A-B))+' ; '+nf(B+Math.abs(A-B))+'].</small>'}
  a=rng(el,'a',-10,10,0.5,-3,nf,maj);b=rng(el,'b',-10,10,0.5,4,nf,maj);o=out(el);maj()};

/* tableaux de signes */
R.signes=function(el){
  var s=svg(el,320,200),o,p,q,m='x';
  chips(el,[['x','(x − p)(x − q)'],['d','(x − p)/(x − q)']],'x',function(v){m=v;maj()});
  function maj(){vide(s);var P=p.v,Q=q.v,F=m==='x'?function(x){return (x-P)*(x-Q)}:function(x){return Math.abs(x-Q)<1e-6?NaN:(x-P)/(x-Q)};
    var Rr=repere(s,{w:320,h:200,x0:-6,x1:6,y0:-6,y1:6,lx:2,ly:2,grille:true});
    if(m==='x')S('path',{d:courbe(F,Rr,-6,6,300),cls:'c2'},s);else{S('path',{d:courbe(F,Rr,-6,Q-0.01,200),cls:'c2'},s);S('path',{d:courbe(F,Rr,Q+0.01,6,200),cls:'c2'},s);S('line',{x1:Rr.X(Q),x2:Rr.X(Q),y1:0,y2:200,cls:'c3','stroke-dasharray':'4 4'},s)}
    var v=[P,Q].sort(function(x,y){return x-y}),uniq=v[0]===v[1]?[v[0]]:v,col=['−∞'].concat(uniq.map(function(x){return nf(x)})).concat(['+∞']);
    function sg(f){var r=[],pts=[-1e9].concat(uniq).concat([1e9]);for(var i=0;i<pts.length-1;i++){var mid=i===0?uniq[0]-1:i===pts.length-2?uniq[uniq.length-1]+1:(pts[i]+pts[i+1])/2;r.push(f(mid)>0?'+':'−')}return r}
    var hd='<tr><th>x</th><td>−∞</td>';uniq.forEach(function(x,i){hd+='<td></td><td>'+nf(x)+'</td>'});hd+='<td></td><td>+∞</td></tr>';
    function row2(nom,f,qq){var S1=sg(f),h='<tr><th>'+nom+'</th><td></td>';for(var i=0;i<S1.length;i++){h+='<td>'+S1[i]+'</td>';if(i<uniq.length){var x=uniq[i],v=qq?(m==='d'&&x===Q?'‖':(Math.abs(qq(x))<1e-9?'0':'')):(Math.abs(f(x))<1e-9?'0':'');h+='<td>'+(v||'')+'</td>'}}return h+'<td></td></tr>'}
    var tab='<table class="lab-tab">'+hd+row2('x − '+par(P),function(x){return x-P})+row2('x − '+par(Q),function(x){return x-Q})+row2(m==='x'?'produit':'quotient',function(x){return m==='x'?(x-P)*(x-Q):(x-P)/(x-Q)},function(x){return m==='x'?(x-P)*(x-Q):(x-P)})+'</table>';
    o.innerHTML=tab+'<small>Chaque facteur change de signe en sa valeur d\'annulation. Le signe du '+(m==='x'?'produit':'quotient')+' suit la règle des signes'+(m==='d'?' ; la double barre ‖ marque la valeur interdite (division par 0).':'.')+'</small>'}
  p=rng(el,'p',-5,5,1,-2,nf,maj);q=rng(el,'q',-5,5,1,3,nf,maj);o=out(el);maj()};

/* vecteurs : somme, Chasles, colinéarité */
R.vecteurs=function(el){
  var s=svg(el,320,240),o,ux,uy,vx,vy;
  function maj(){vide(s);var Rr=repere(s,{w:320,h:240,x0:-6,x1:6,y0:-4.5,y1:4.5}),U=[ux.v,uy.v],V=[vx.v,vy.v],W=[U[0]+V[0],U[1]+V[1]],O=[-W[0]/2,-W[1]/2];
    fleche(s,Rr.X(O[0]),Rr.Y(O[1]),Rr.X(O[0]+U[0]),Rr.Y(O[1]+U[1]),'c2',10);fleche(s,Rr.X(O[0]+U[0]),Rr.Y(O[1]+U[1]),Rr.X(O[0]+W[0]),Rr.Y(O[1]+W[1]),'c3',10);
    fleche(s,Rr.X(O[0]),Rr.Y(O[1]),Rr.X(O[0]+W[0]),Rr.Y(O[1]+W[1]),'c1',10);
    var det=U[0]*V[1]-U[1]*V[0];
    o.innerHTML='<span><span class="k2">u('+nf(U[0])+' ; '+nf(U[1])+')</span> + <span class="k3">v('+nf(V[0])+' ; '+nf(V[1])+')</span> = <span class="k1">u + v('+nf(W[0])+' ; '+nf(W[1])+')</span></span><span>det(u, v) = '+nf(U[0])+'×'+par(V[1])+' − '+par(U[1])+'×'+par(V[0])+' = '+nf(det)+'</span><small>On met v au bout de u (relation de Chasles : AB + BC = AC). '+(det===0?'Déterminant nul : u et v sont colinéaires (même direction).':'Déterminant non nul : u et v ne sont pas colinéaires.')+'</small>'}
  ux=rng(el,'u : x',-4,4,1,3,nf,maj);uy=rng(el,'u : y',-4,4,1,1,nf,maj);vx=rng(el,'v : x',-4,4,1,1,nf,maj);vy=rng(el,'v : y',-4,4,1,3,nf,maj);o=out(el);maj()};

/* coordonnées : milieu et distance (points à faire glisser) */
R.coord=function(el){
  var s=svg(el,320,240),o,A=[-3,-2],B=[4,3];o=out(el);E('small',{cls:'lab-note'},el,'Fais glisser les points A et B.');
  function maj(){vide(s);var Rr=repere(s,{w:320,h:240,x0:-6,x1:6,y0:-4.5,y1:4.5,lx:2,ly:2}),M=[(A[0]+B[0])/2,(A[1]+B[1])/2];
    S('path',{d:'M'+Rr.X(A[0])+' '+Rr.Y(A[1])+'H'+Rr.X(B[0])+'V'+Rr.Y(B[1]),cls:'c2','stroke-dasharray':'5 4','stroke-width':2},s);S('line',{x1:Rr.X(A[0]),y1:Rr.Y(A[1]),x2:Rr.X(B[0]),y2:Rr.Y(B[1]),cls:'c1'},s);
    S('circle',{cx:Rr.X(M[0]),cy:Rr.Y(M[1]),r:5,cls:'f4'},s);S('text',{x:Rr.X(M[0])+8,y:Rr.Y(M[1])-6,cls:'b'},s,'M');
    [[A,'A'],[B,'B']].forEach(function(p){var c=S('circle',{cx:Rr.X(p[0][0]),cy:Rr.Y(p[0][1]),r:11,cls:'f3 poign'},s);S('text',{x:Rr.X(p[0][0])+12,y:Rr.Y(p[0][1])+16,cls:'b'},s,p[1]);
      glisse(s,c,function(x,y){var nx=Math.round((x-24)/(272)*12-6),ny=Math.round(-((y-24)/(192)*9-4.5));p[0][0]=Math.max(-6,Math.min(6,nx));p[0][1]=Math.max(-4,Math.min(4,ny));maj()})});
    var dx=B[0]-A[0],dy=B[1]-A[1];o.innerHTML='<span>A('+nf(A[0])+' ; '+nf(A[1])+') · B('+nf(B[0])+' ; '+nf(B[1])+') · vecteur AB('+nf(dx)+' ; '+nf(dy)+')</span><span>Milieu M('+nf(M[0])+' ; '+nf(M[1])+') · AB = √('+nf(dx)+'² + '+nf(dy)+'²) = √'+(dx*dx+dy*dy)+' ≈ '+nf(Math.hypot(dx,dy),2)+'</span><small>Milieu : moyenne des coordonnées. Distance : Pythagore dans le triangle en pointillés.</small>'}
  maj()};

/* systèmes : deux droites */
R.systeme=function(el){
  var s=svg(el,320,240),o,a1,b1,a2,b2;
  function maj(){vide(s);var Rr=repere(s,{w:320,h:240,x0:-6,x1:6,y0:-6,y1:6,lx:2,ly:2}),m1=a1.v,p1=b1.v,m2=a2.v,p2=b2.v;
    S('path',{d:courbe(function(x){return m1*x+p1},Rr,-6,6,2),cls:'c2'},s);S('path',{d:courbe(function(x){return m2*x+p2},Rr,-6,6,2),cls:'c3'},s);
    var h;if(m1===m2)h=p1===p2?'Droites confondues : une infinité de solutions.':'Droites parallèles : le système n\'a aucune solution.';
    else{var x=(p2-p1)/(m1-m2),y=m1*x+p1;S('circle',{cx:Rr.X(x),cy:Rr.Y(y),r:6,cls:'f1 pt'},s);h='Une seule solution : le point d\'intersection ('+nf(x,2)+' ; '+nf(y,2)+').'}
    o.innerHTML='<span><span class="k2">y = '+nf(m1)+'x '+(p1<0?'− ':'+ ')+nf(Math.abs(p1))+'</span> et <span class="k3">y = '+nf(m2)+'x '+(p2<0?'− ':'+ ')+nf(Math.abs(p2))+'</span></span><small>'+h+' Résoudre le système, c\'est trouver le point commun aux deux droites.</small>'}
  a1=rng(el,'Pente 1',-3,3,0.5,1,nf,maj);b1=rng(el,'Ordonnée 1',-5,5,0.5,1,nf,maj);a2=rng(el,'Pente 2',-3,3,0.5,-0.5,nf,maj);b2=rng(el,'Ordonnée 2',-5,5,0.5,4,nf,maj);o=out(el);maj()};

/* fonctions de référence */
var REF={c:[function(x){return x*x},'x²','Décroissante sur ]−∞ ; 0], croissante sur [0 ; +∞[. Paire : courbe symétrique par rapport à l\'axe vertical.'],
  i:[function(x){return 1/x},'1/x','Définie pour x ≠ 0, décroissante sur ]−∞ ; 0[ et sur ]0 ; +∞[. Impaire : symétrique par rapport à l\'origine.'],
  r:[function(x){return x<0?NaN:Math.sqrt(x)},'√x','Définie pour x ≥ 0, croissante. Attention : √x < x seulement si x > 1.'],
  k:[function(x){return x*x*x},'x³','Croissante sur ℝ. Impaire : symétrique par rapport à l\'origine.'],
  v:[function(x){return Math.abs(x)},'|x|','Décroissante puis croissante, minimum 0 en 0. Paire.']};
R.reference=function(el){
  var s=svg(el,320,240),o,f='c',x;
  chips(el,[['c','x²'],['i','1/x'],['r','√x'],['k','x³'],['v','|x|']],'c',function(v){f=v;maj()});
  function maj(){vide(s);var F=REF[f][0],Rr=repere(s,{w:320,h:240,x0:-4,x1:4,y0:-4,y1:6,lx:1,ly:1});
    if(f==='i'){S('path',{d:courbe(F,Rr,-4,-0.15),cls:'c2'},s);S('path',{d:courbe(F,Rr,0.15,4),cls:'c2'},s)}else S('path',{d:courbe(F,Rr,-4,4,300),cls:'c2'},s);
    S('path',{d:courbe(function(t){return t},Rr,-4,4,2),cls:'g','stroke-dasharray':'4 4'},s);
    var X=x.v,Y=F(X);if(isFinite(Y)){S('path',{d:'M'+Rr.X(X)+' '+Rr.Y(0)+'V'+Rr.Y(Y)+'H'+Rr.X(0),cls:'c1','stroke-dasharray':'5 4','stroke-width':2},s);S('circle',{cx:Rr.X(X),cy:Rr.Y(Y),r:6,cls:'f1 pt'},s)}
    o.innerHTML='<span class="big">f(x) = '+REF[f][1]+' ; f('+nf(X)+') = '+(isFinite(Y)?nf(Y,3):'non définie')+'</span><small>'+REF[f][2]+'</small>'}
  x=rng(el,'x',-3.5,3.5,0.25,1.5,nf,maj);o=out(el);maj()};

/* arbre pondéré, probabilités conditionnelles */
R.arbre=function(el){
  var s=svg(el,320,200),o,a,b,c;
  function maj(){vide(s);var pA=a.v,pBA=b.v,pBn=c.v,P=[[20,100],[120,50],[120,150],[250,25],[250,75],[250,125],[250,175]];
    function br(i,j,t,k){S('line',{x1:P[i][0]+6,y1:P[i][1],x2:P[j][0]-14,y2:P[j][1],cls:k,'stroke-width':2.5},s);S('text',{x:(P[i][0]+P[j][0])/2,y:(P[i][1]+P[j][1])/2-5,'text-anchor':'middle',cls:'s'},s,nf(t,2))}
    br(0,1,pA,'c1');br(0,2,1-pA,'c2');br(1,3,pBA,'c1');br(1,4,1-pBA,'c2');br(2,5,pBn,'c1');br(2,6,1-pBn,'c2');
    [['A',1],['Ā',2],['B',3],['B̄',4],['B',5],['B̄',6]].forEach(function(t){S('text',{x:P[t[1]][0]-6,y:P[t[1]][1]+5,cls:'b'},s,t[0])});
    var i1=pA*pBA,i2=(1-pA)*pBn,pB=i1+i2;[[3,i1],[4,pA*(1-pBA)],[5,i2],[6,(1-pA)*(1-pBn)]].forEach(function(t){S('text',{x:268,y:P[t[0]][1]+5,cls:'s'},s,'→ '+nf(t[1],3))});
    o.innerHTML='<span>P(A ∩ B) = '+nf(pA,2)+' × '+nf(pBA,2)+' = '+nf(i1,3)+'</span><span class="big">P(B) = '+nf(i1,3)+' + '+nf(i2,3)+' = '+nf(pB,3)+'</span><span>P<sub>B</sub>(A) = P(A ∩ B) / P(B) = '+(pB?nf(i1/pB,3):'—')+'</span><small>On multiplie le long d\'un chemin, on additionne les chemins qui mènent à B (probabilités totales). Les branches issues d\'un même nœud totalisent 1.</small>'}
  a=rng(el,'P(A)',0,1,0.05,0.3,function(x){return nf(x,2)},maj);b=rng(el,'P_A(B)',0,1,0.05,0.8,function(x){return nf(x,2)},maj);c=rng(el,'P_Ā(B)',0,1,0.05,0.1,function(x){return nf(x,2)},maj);o=out(el);maj()};
})(window.LABO);
/* LABO : physique-chimie (3e et 2de) */
(function(L){'use strict';
var R=L.SIMS,S=L.S,E=L.E,nf=L.nf,sup=L.sup,rng=L.rng,chips=L.chips,btn=L.btn,out=L.out,ligne=L.ligne,svg=L.svg,vide=L.vide,repere=L.repere,courbe=L.courbe,fleche=L.fleche,anim=L.anim;
function sci(x,d){if(x===0)return '0';var e=Math.floor(Math.log10(Math.abs(x))),m=x/Math.pow(10,e);if(e>=-2&&e<=5)return nf(x,d==null?3:d);return nf(m,2)+' × 10'+sup(e)}
var EL=[['H','hydrogène',0],['He','hélium',2],['Li','lithium',4],['Be','béryllium',5],['B','bore',6],['C','carbone',6],['N','azote',7],['O','oxygène',8],['F','fluor',10],['Ne','néon',10],
  ['Na','sodium',12],['Mg','magnésium',12],['Al','aluminium',14],['Si','silicium',14],['P','phosphore',16],['S','soufre',16],['Cl','chlore',18],['Ar','argon',22],['K','potassium',20],['Ca','calcium',20]];
var COUL={H:'#f4f4f4',C:'#444',O:'#e8433a',N:'#3b6fe0',Fe:'#d9822b',Cu:'#c8693d',Cl:'#4cc06a',Na:'#9b6cff'};

/* atome et ion */
R.atome=function(el){
  var s=svg(el,320,200),o,z,n,e,r=ligne(el);
  function maj(){vide(s);var Z=z.v,N=n.v,Ne=e.v,el_=EL[Z-1],q=Z-Ne,cx=150,cy=100;
    var pts=[],tot=Z+N;for(var i=0;i<tot;i++){var a=i*2.4,rr=3.2*Math.sqrt(i);pts.push([cx+rr*Math.cos(a),cy+rr*Math.sin(a)])}
    var ty=[],pp=Z,nn=N;for(i=0;i<tot;i++){if(pp>0&&(i%2===0||nn===0)){ty.push('f3');pp--}else{ty.push('f2');nn--}}
    pts.forEach(function(p,i){S('circle',{cx:p[0],cy:p[1],r:4.2,cls:ty[i]},s)});
    var nb=[2,8,8,2],rest=Ne,ray=[34,54,74,92];
    for(var c=0;c<4&&rest>0;c++){var k=Math.min(nb[c],rest);rest-=k;S('circle',{cx:cx,cy:cy,r:ray[c],cls:'g',fill:'none','stroke-width':1.2},s);
      for(i=0;i<k;i++){var t=i/k*2*Math.PI-Math.PI/2;S('circle',{cx:cx+ray[c]*Math.cos(t),cy:cy+ray[c]*Math.sin(t),r:4,cls:'f1'},s)}}
    var dern=0,cc=Ne;for(c=0;c<4;c++){var kk=Math.min(nb[c],cc);if(kk>0)dern=kk;cc-=kk}
    S('text',{x:300,y:30,'text-anchor':'end',cls:'b'},s,el_[0]+(q?(Math.abs(q)>1?Math.abs(q):'')+(q>0?'⁺':'⁻'):''));
    [['f3','protons'],['f2','neutrons'],['f1','électrons']].forEach(function(l,j){S('circle',{cx:226,cy:150+j*16,r:5,cls:l[0]},s);S('text',{x:236,y:154+j*16,cls:'s'},s,l[1])});
    var iso=N===el_[2]?'':' (isotope : le nombre de neutrons habituel est '+el_[2]+')';
    o.innerHTML='<span class="big">'+el_[1]+' : Z = '+Z+', A = '+(Z+N)+'</span><span>'+Z+' protons (+) · '+N+' neutrons · '+Ne+' électrons (−)</span><small>'+(q===0?'Autant de protons que d\'électrons : l\'atome est électriquement neutre.':(q>0?'Il a perdu '+q:'Il a gagné '+(-q))+' électron'+(Math.abs(q)>1?'s':'')+' : c\'est un ion '+(q>0?'positif (cation)':'négatif (anion)')+'.')+' C\'est le nombre de protons qui définit l\'élément.'+iso+(Ne===Z?' Couche externe : '+dern+' électron'+(dern>1?'s':'')+'.':'')+'</small>'}
  z=rng(el,'Protons',1,20,1,11,nf,function(){e.set(z.v);n.set(EL[z.v-1][2]);maj()});n=rng(el,'Neutrons',0,24,1,12,nf,maj);e=rng(el,'Électrons',0,20,1,11,nf,maj);
  btn(r,'Atome neutre',function(){e.set(z.v);maj()});btn(r,'Perdre 1 e⁻',function(){if(e.v>0){e.set(e.v-1);maj()}});btn(r,'Gagner 1 e⁻',function(){if(e.v<20){e.set(e.v+1);maj()}});
  el.appendChild(r);o=out(el);maj()};

/* pH */
var PH=[[1,'acide de batterie'],[2,'jus de citron'],[3,'vinaigre'],[4,'jus d\'orange'],[5.5,'eau de pluie'],[6.5,'lait'],[7,'eau pure'],[7.4,'sang'],[8,'eau de mer'],[8.5,'bicarbonate'],[10,'eau savonneuse'],[11.5,'ammoniaque'],[12.5,'eau de Javel'],[14,'déboucheur']];
function phc(p){var c=[[0,[220,30,40]],[3,[245,110,40]],[5,[245,200,50]],[7,[90,190,70]],[9,[40,150,190]],[11,[60,80,200]],[14,[110,40,150]]];for(var i=0;i<c.length-1;i++)if(p<=c[i+1][0]){var t=(p-c[i][0])/(c[i+1][0]-c[i][0]);return 'rgb('+c[i][1].map(function(v,k){return Math.round(v+(c[i+1][1][k]-v)*t)}).join(',')+')'}return 'rgb(110,40,150)'}
R.ph=function(el){
  var s=svg(el,320,170),o,p;
  function maj(){vide(s);var P=p.v;for(var i=0;i<140;i++)S('rect',{x:20+i*2,y:140,width:2.2,height:14,fill:phc(i/10)},s);
    for(i=0;i<=14;i+=2)S('text',{x:20+i*20,y:166,'text-anchor':'middle',cls:'s'},s,i);S('path',{d:'M'+(20+P*20)+' 136l-6 -9h12z',cls:'f1'},s);
    S('path',{d:'M110 20v90a10 10 0 0 0 10 10h80a10 10 0 0 0 10-10v-90',cls:'fin','stroke-width':2.5},s);S('rect',{x:112,y:50,width:96,height:68,rx:8,fill:phc(P),opacity:.85},s);
    var ex=PH.reduce(function(b,x){return Math.abs(x[0]-P)<Math.abs(b[0]-P)?x:b});S('text',{x:160,y:40,'text-anchor':'middle',cls:'b'},s,'≈ '+ex[1]);
    var f=Math.pow(10,Math.abs(7-P));
    o.innerHTML='<span class="big">pH '+nf(P,1)+' : solution '+(P<7?'acide':P>7?'basique':'neutre')+'</span><small>'+(P===7?'Autant d\'ions H⁺ que d\'ions HO⁻.':P<7?'Plus d\'ions H⁺ que d\'ions HO⁻ ; environ '+sci(f,0)+' fois plus d\'ions H⁺ que dans l\'eau pure (×10 à chaque unité de pH en moins).':'Plus d\'ions HO⁻ que d\'ions H⁺ ; environ '+sci(f,0)+' fois moins d\'ions H⁺ que dans l\'eau pure.')+' Diluer une solution rapproche son pH de 7.</small>'}
  p=rng(el,'pH',0,14,0.5,3,function(x){return nf(x,1)},maj);o=out(el);maj()};

/* équilibrer une équation de réaction */
var EQ={m:[['CH₄',{C:1,H:4}],['O₂',{O:2}],'→',['CO₂',{C:1,O:2}],['H₂O',{H:2,O:1}]],h:[['H₂',{H:2}],['O₂',{O:2}],'→',['H₂O',{H:2,O:1}]],
  c:[['C',{C:1}],['O₂',{O:2}],'→',['CO₂',{C:1,O:2}]],f:[['Fe',{Fe:1}],['O₂',{O:2}],'→',['Fe₃O₄',{Fe:3,O:4}]],s:[['Na',{Na:1}],['Cl₂',{Cl:2}],'→',['NaCl',{Na:1,Cl:1}]]};
R.equation=function(el){
  var q='m',k,o,zone=E('div',{cls:'lab-row'},null),s;
  chips(el,[['m','Méthane'],['c','Carbone'],['h','Hydrogène'],['f','Fer'],['s','Sel']],'m',function(v){q=v;raz()});
  s=svg(el,320,120);el.appendChild(zone);zone.style.justifyContent='center';o=out(el);
  function raz(){k=EQ[q].map(function(x){return x==='→'?0:1});maj()}
  function maj(){vide(zone);vide(s);var cnt=[{},{}],side=0,X=12;
    EQ[q].forEach(function(sp,i){if(sp==='→'){side=1;E('b',{},zone,'→');X+=14;S('text',{x:X,y:30,cls:'b'},s,'→');X+=22;return}
      var b=E('span',{cls:'lab-row'},zone);btn(b,'−',function(){if(k[i]>1){k[i]--;maj()}});E('b',{},b,(k[i]>1?k[i]:'')+' '+sp[0]);btn(b,'+',function(){if(k[i]<9){k[i]++;maj()}});
      for(var a in sp[1])cnt[side][a]=(cnt[side][a]||0)+k[i]*sp[1][a];
      for(var m=0;m<k[i]&&m<5;m++){var at=[];for(a in sp[1])for(var j=0;j<sp[1][a];j++)at.push(a);var cy=20+m*22;
        at.forEach(function(a,j){S('circle',{cx:X+8+j*9,cy:cy+(j%2)*4,r:6.5,fill:COUL[a],stroke:'#0004'},s)});if(m===4&&k[i]>5)S('text',{x:X,y:cy+18,cls:'s'},s,'…')}
      X+=Math.max(30,Object.keys(sp[1]).reduce(function(p,a){return p+sp[1][a]},0)*9+14)});
    var els=Object.keys(Object.assign({},cnt[0],cnt[1])),ok=els.every(function(a){return cnt[0][a]===cnt[1][a]});
    o.innerHTML='<table class="lab-tab"><tr><th></th>'+els.map(function(a){return '<th>'+a+'</th>'}).join('')+'</tr><tr><th>Réactifs</th>'+els.map(function(a){return '<td>'+(cnt[0][a]||0)+'</td>'}).join('')+'</tr><tr><th>Produits</th>'+els.map(function(a){return '<td>'+(cnt[1][a]||0)+'</td>'}).join('')+'</tr></table>'+
      (ok?'<span class="big k4">Équation équilibrée !</span><small>Les atomes se réarrangent sans apparaître ni disparaître : il y en a autant de chaque sorte avant et après. La masse est conservée.</small>':'<small>Ajuste les nombres devant les formules (jamais les petits chiffres dans les formules) jusqu\'à avoir autant d\'atomes de chaque sorte des deux côtés.</small>')}
  raz()};

/* masse volumique, flotte ou coule */
var MAT=[['liège',0.24],['bois de chêne',0.7],['glace',0.92],['aluminium',2.7],['fer',7.87],['or',19.3]];
R.densite=function(el){
  var s=svg(el,320,170),o,m=1,v;
  chips(el,MAT.map(function(x,i){return[i,x[0]]}),1,function(i){m=i;maj()});
  function maj(){vide(s);var r=MAT[m][1],V=v.v,M=r*V,c=Math.cbrt(V)*4.2,wy=60;
    S('rect',{x:60,y:wy,width:200,height:100,cls:'f2',opacity:.25},s);S('path',{d:'M60 20V160H260V20',cls:'fin','stroke-width':2.5},s);
    var y=r<1?wy-c*(1-r):160-c;S('rect',{x:160-c/2,y:y,width:c,height:c,rx:3,cls:'f1',opacity:.9},s);
    o.innerHTML='<span class="big">m = ρ × V = '+nf(r,2)+' × '+V+' = '+nf(M,1)+' g</span><small>Masse volumique du '+MAT[m][0]+' : '+nf(r,2)+' g/cm³ ('+nf(r*1000,0)+' kg/m³). '+(r<1?'Elle est inférieure à celle de l\'eau (1 g/cm³) : le bloc flotte, '+nf(r*100,0)+' % de son volume est immergé.':'Elle est supérieure à celle de l\'eau (1 g/cm³) : le bloc coule, quelle que soit sa taille.')+'</small>'}
  v=rng(el,'Volume',10,500,10,100,function(x){return x+' cm³'},maj);o=out(el);maj()};

/* poids sur les planètes */
var PL=[['Lune',1.62],['Mercure',3.7],['Mars',3.71],['Vénus',8.87],['Terre',9.81],['Jupiter',24.8]];
R.poids=function(el){
  var s=svg(el,320,150),o,p=4,m;
  chips(el,PL.map(function(x,i){return[i,x[0]]}),4,function(i){p=i;maj()});
  function maj(){vide(s);var g=PL[p][1],M=m.v,P=M*g;PL.forEach(function(x,i){var h=x[1]*M/(24.8*120)*120;S('rect',{x:18+i*50,y:128-h,width:36,height:h,rx:4,cls:i===p?'f1':'f2',opacity:i===p?1:.45},s);S('text',{x:36+i*50,y:144,'text-anchor':'middle',cls:'s'},s,x[0])});
    S('text',{x:310,y:18,'text-anchor':'end',cls:'b'},s,nf(P,0)+' N');
    o.innerHTML='<span class="big">P = m × g = '+M+' × '+nf(g,2)+' ≈ '+nf(P,0)+' N</span><small>Sur '+PL[p][0]+', g = '+nf(g,2)+' N/kg. Ta masse ('+M+' kg) est la même partout ; c\'est ton poids, une force, qui change selon l\'astre.'+(p!==4?' C\'est '+nf(g/9.81,2)+' fois ton poids sur Terre.':'')+'</small>'}
  m=rng(el,'Masse',1,120,1,50,function(x){return x+' kg'},maj);o=out(el);maj()};

/* gravitation universelle */
R.gravitation=function(el){
  var s=svg(el,320,200),o,d,m;
  function F(D,M){return 6.67e-11*5.97e24*M/Math.pow(D*1e6,2)}
  function maj(){vide(s);var D=d.v,M=m.v,Rr=repere(s,{w:320,h:200,x0:0,x1:60,y0:0,y1:1,grille:false,m:28});
    S('path',{d:courbe(function(x){return x<6.4?NaN:F(x,M)/F(6.4,M)},Rr,6.4,60,200),cls:'c2'},s);S('circle',{cx:Rr.X(D),cy:Rr.Y(F(D,M)/F(6.4,M)),r:6,cls:'f1 pt'},s);
    S('text',{x:292,y:190,'text-anchor':'end',cls:'s'},s,'distance au centre de la Terre (milliers de km)');S('text',{x:30,y:20,cls:'s'},s,'force');
    o.innerHTML='<span class="big">F = G × m<sub>Terre</sub> × m / d² ≈ '+sci(F(D,M),3)+' N</span><small>Satellite de '+M+' kg à '+nf(D*1000,0)+' km du centre de la Terre. Si la distance double, la force est divisée par 4 ; si elle triple, par 9. À la surface (6 400 km), la force vaut '+sci(F(6.4,M),3)+' N, soit son poids.</small>'}
  d=rng(el,'Distance',6.4,60,0.2,12.8,function(x){return nf(x*1000,0)+' km'},maj);m=rng(el,'Masse',100,5000,100,1000,function(x){return nf(x,0)+' kg'},maj);o=out(el);maj()};

/* énergie cinétique, distance de freinage */
R.cinetique=function(el){
  var s=svg(el,320,140),o,m,v;
  function maj(){vide(s);var M=m.v,V=v.v/3.6,Ec=0.5*M*V*V,dr=v.v/3.6,df=V*V/(2*7);
    var mx=0.5*2000*Math.pow(130/3.6,2);S('rect',{x:20,y:20,width:Ec/mx*280,height:26,rx:5,cls:'f1'},s);S('text',{x:24,y:16,cls:'s'},s,'Énergie cinétique : '+nf(Ec/1000,0)+' kJ');
    var mx2=130/3.6+Math.pow(130/3.6,2)/14;S('rect',{x:20,y:80,width:dr/mx2*280,height:26,rx:5,cls:'f2'},s);S('rect',{x:20+dr/mx2*280,y:80,width:df/mx2*280,height:26,rx:5,cls:'f3'},s);
    S('text',{x:24,y:76,cls:'s'},s,'Arrêt : '+nf(dr+df,0)+' m (réaction 1 s '+nf(dr,0)+' m + freinage '+nf(df,0)+' m)');
    o.innerHTML='<span class="big">Ec = ½ × m × v² = ½ × '+M+' × '+nf(V,1)+'² ≈ '+nf(Ec,0)+' J</span><small>La vitesse est au carré : à vitesse double, l\'énergie (et la distance de freinage) est multipliée par 4. La vitesse doit être en m/s : '+v.v+' km/h ÷ 3,6 = '+nf(V,1)+' m/s.</small>'}
  m=rng(el,'Masse',500,2000,50,1200,function(x){return nf(x,0)+' kg'},maj);v=rng(el,'Vitesse',0,130,5,50,function(x){return x+' km/h'},maj);o=out(el);maj()};

/* énergie consommée par les appareils */
var APP=[['Lampe LED',8],['Chargeur',10],['Ordinateur',60],['Télévision',100],['Console',150],['Radiateur',1500],['Bouilloire',2000],['Four',2500]];
R.conso=function(el){
  var s=svg(el,320,150),o,a=3,t;
  chips(el,APP.map(function(x,i){return[i,x[0]]}),3,function(i){a=i;maj()});
  function maj(){vide(s);var P=APP[a][1],T=t.v,E_=P*T/1000;
    APP.forEach(function(x,i){var e=x[1]*T/1000,w=Math.max(1,e/Math.max(0.001,2500*T/1000)*200);S('rect',{x:96,y:6+i*17.5,width:w,height:13,rx:3,cls:i===a?'f1':'f2',opacity:i===a?1:.5},s);S('text',{x:90,y:17+i*17.5,'text-anchor':'end',cls:'s'},s,x[0]);S('text',{x:100+w,y:17+i*17.5,cls:'s'},s,nf(e,2)+' kWh')});
    o.innerHTML='<span class="big">E = P × t = '+nf(P/1000,3)+' kW × '+nf(T,1)+' h = '+nf(E_,3)+' kWh</span><small>Soit '+nf(E_*3.6e6,0)+' J par jour ; sur un an : '+nf(E_*365,0)+' kWh, environ '+nf(E_*365*0.25,0)+' € (à 0,25 € le kWh). À durée égale, l\'énergie est proportionnelle à la puissance.</small>'}
  t=rng(el,'Durée par jour',0.5,24,0.5,3,function(x){return nf(x,1)+' h'},maj);o=out(el);maj()};

/* loi d'Ohm */
R.ohm=function(el){
  var s=svg(el,320,200),o,r,u;
  function maj(){vide(s);var Rv=r.v,U=u.v,I=U/Rv,Rr=repere(s,{w:320,h:200,x0:0,x1:0.12,y0:0,y1:12,grille:false,m:30});
    for(var y=0;y<=12;y+=2){S('text',{x:24,y:Rr.Y(y)+4,'text-anchor':'end',cls:'s'},s,y);S('line',{x1:30,x2:290,y1:Rr.Y(y),y2:Rr.Y(y),cls:'g'},s)}
    for(var x=0;x<=0.12;x+=0.03)S('text',{x:Rr.X(x),y:186,'text-anchor':'middle',cls:'s'},s,nf(x*1000,0));
    S('path',{d:courbe(function(i){return Rv*i},Rr,0,0.12,2),cls:'c2'},s);S('circle',{cx:Rr.X(Math.min(I,0.12)),cy:Rr.Y(Math.min(U,Rv*0.12)),r:6,cls:'f1 pt'},s);
    S('text',{x:292,y:198,'text-anchor':'end',cls:'s'},s,'I (mA)');S('text',{x:34,y:14,cls:'s'},s,'U (V)');
    o.innerHTML='<span class="big">I = U / R = '+nf(U,1)+' / '+Rv+' = '+nf(I*1000,1)+' mA</span><span>Puissance P = U × I = '+nf(U*I,3)+' W</span><small>U = R × I : pour une résistance, la tension est proportionnelle à l\'intensité (droite passant par l\'origine). Plus R est grande, plus la droite est pentue et moins le courant passe.</small>'}
  r=rng(el,'Résistance',50,1000,10,220,function(x){return x+' Ω'},maj);u=rng(el,'Tension',0,12,0.5,6,function(x){return nf(x,1)+' V'},maj);o=out(el);maj()};

/* son : fréquence, amplitude, timbre ; avec le haut-parleur */
R.son=function(el){
  var s=svg(el,320,150),o,f,a,t='p',ctx=null;
  chips(el,[['p','Son pur'],['r','Son riche (instrument)']],'p',function(v){t=v;maj()});
  function onde(x){var F=f.v,A=a.v/100;return t==='p'?A*Math.sin(2*Math.PI*F*x):A*(0.6*Math.sin(2*Math.PI*F*x)+0.3*Math.sin(4*Math.PI*F*x)+0.15*Math.sin(6*Math.PI*F*x))}
  function maj(){vide(s);var Rr=repere(s,{w:320,h:150,x0:0,x1:0.01,y0:-1,y1:1,grille:false,m:14});S('path',{d:courbe(onde,Rr,0,0.01,600),cls:'c1','stroke-width':2},s);
    S('text',{x:306,y:146,'text-anchor':'end',cls:'s'},s,'10 ms');var F=f.v;
    o.innerHTML='<span class="big">f = '+F+' Hz ; T = 1/f = '+nf(1000/F,2)+' ms</span><small>'+(F<300?'Son grave':F<1000?'Son medium':'Son aigu')+' : plus la fréquence est grande, plus le son est aigu (on voit plus d\'oscillations en 10 ms). L\'amplitude règle le volume. '+(t==='r'?'Un instrument ajoute des harmoniques (2f, 3f…) : c\'est le timbre.':'')+' Dans l\'air (340 m/s), longueur d\'onde : '+nf(340/F,2)+' m.</small>'}
  f=rng(el,'Fréquence',100,2000,10,440,function(x){return x+' Hz'},maj);a=rng(el,'Amplitude',10,100,5,60,function(x){return x+' %'},maj);
  btn(ligne(el),'▶ Écouter 1 seconde',function(){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();var g=ctx.createGain(),n=ctx.currentTime;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(a.v/100*0.3,n+0.05);g.gain.setValueAtTime(a.v/100*0.3,n+0.9);g.gain.linearRampToValueAtTime(0,n+1);g.connect(ctx.destination);
    (t==='p'?[[1,1]]:[[1,0.6],[2,0.3],[3,0.15]]).forEach(function(h){var os=ctx.createOscillator(),gg=ctx.createGain();os.frequency.value=f.v*h[0];gg.gain.value=h[1];os.connect(gg);gg.connect(g);os.start(n);os.stop(n+1)})}catch(e){}},'go');
  o=out(el);maj()};

/* vitesse de la lumière */
var DL=[['La Lune',3.844e5],['Le Soleil',1.496e8],['Mars (au plus près)',5.46e7],['Neptune',4.5e9],['Proxima du Centaure',4.0e13],['Galaxie d\'Andromède',2.4e19]];
function duree(s){if(s<60)return nf(s,2)+' s';if(s<3600)return nf(s/60,1)+' min';if(s<86400*2)return nf(s/3600,1)+' h';if(s<3.156e7)return nf(s/86400,0)+' jours';return nf(s/3.156e7,s>3.156e9?0:2)+' ans'}
R.lumiere=function(el){
  var s=svg(el,320,80),o,i=0;
  chips(el,DL.map(function(x,k){return[k,x[0]]}),0,function(k){i=k;maj()});o=out(el);
  function maj(){var d=DL[i][1],t=d/3e5;o.innerHTML='<span class="big">t = d / c = '+sci(d,0)+' km ÷ 300 000 km/s ≈ '+duree(t)+'</span><small>Venue de '+DL[i][0].replace(/^La /,'la ').replace(/^Le /,'le ').replace(' (au plus près)','')+', la lumière met '+duree(t)+' à nous parvenir : on voit cet astre tel qu\'il était quand elle est partie. '+(t>3.156e7?'Distance : '+nf(t/3.156e7,t>3.156e9?0:2)+' années-lumière (1 al ≈ 9 460 milliards de km).':'')+'</small>'}
  maj();anim(el,function(tt){vide(s);S('circle',{cx:20,cy:40,r:12,cls:'f2'},s);S('circle',{cx:300,cy:40,r:9,cls:'f1'},s);S('line',{x1:34,x2:290,y1:40,y2:40,cls:'g','stroke-dasharray':'3 5'},s);
    var p=(tt*0.4)%1;S('circle',{cx:290-p*256,cy:40,r:5,fill:'#ffd84a'},s);S('text',{x:20,y:72,'text-anchor':'middle',cls:'s'},s,'Terre');S('text',{x:300,y:72,'text-anchor':'middle',cls:'s'},s,DL[i][0].split(' (')[0])})};

/* dilution */
R.dilution=function(el){
  var s=svg(el,320,160),o,c,vm,vf;
  function bech(x,V,C,lab){var h=V/250*110;S('path',{d:'M'+x+' 30v110a8 8 0 0 0 8 8h64a8 8 0 0 0 8-8v-110',cls:'fin','stroke-width':2},s);S('rect',{x:x+1.5,y:146-h,width:77,height:h,rx:6,fill:'#2a6be0',opacity:0.12+0.85*Math.min(1,C/20)},s);
    S('text',{x:x+40,y:22,'text-anchor':'middle',cls:'s'},s,lab)}
  function maj(){vide(s);var C=c.v,Vm=vm.v,Vf=Math.max(vf.v,Vm),Cf=C*Vm/Vf;bech(40,Vm,C,'mère : '+nf(Vm,0)+' mL');bech(200,Vf,Cf,'fille : '+nf(Vf,0)+' mL');fleche(s,130,90,190,90,'c1');
    o.innerHTML='<span class="big">C<sub>fille</sub> = C<sub>mère</sub> × V<sub>mère</sub> / V<sub>fille</sub> = '+nf(C,1)+' × '+Vm+' / '+Vf+' = '+nf(Cf,2)+' g/L</span><small>On ajoute de l\'eau : la masse de soluté ('+nf(C*Vm/1000,3)+' g) ne change pas, mais elle se répartit dans un plus grand volume. Facteur de dilution : '+nf(Vf/Vm,2)+'.'+(vf.v<Vm?' (Le volume final ne peut pas être plus petit que le volume prélevé.)':'')+'</small>'}
  c=rng(el,'C mère',1,20,0.5,10,function(x){return nf(x,1)+' g/L'},maj);vm=rng(el,'V prélevé',5,100,5,20,function(x){return x+' mL'},maj);vf=rng(el,'V final',10,250,10,100,function(x){return x+' mL'},maj);o=out(el);maj()};

/* la mole */
var SUB=[['eau H₂O',18],['carbone C',12],['fer Fe',55.8],['sel NaCl',58.5],['sucre C₁₂H₂₂O₁₁',342]];
R.mole=function(el){
  var s=svg(el,320,110),o,k=0,m;
  chips(el,SUB.map(function(x,i){return[i,x[0].split(' ')[0]]}),0,function(i){k=i;maj()});
  function maj(){vide(s);var M=SUB[k][1],ms=m.v,n=ms/M,N=n*6.02e23,full=Math.floor(n),fr=n-full;
    for(var i=0;i<Math.min(full,40);i++)S('rect',{x:14+(i%20)*15,y:14+Math.floor(i/20)*40,width:12,height:34,rx:3,cls:'f1'},s);
    if(full<40&&fr>0.01){i=full;S('rect',{x:14+(i%20)*15,y:14+Math.floor(i/20)*40+34*(1-fr),width:12,height:34*fr,rx:3,cls:'f1',opacity:.6},s)}
    S('text',{x:306,y:104,'text-anchor':'end',cls:'s'},s,'1 barre = 1 mole = 6,02 × 10²³ entités'+(full>40?' (40 premières)':''));
    o.innerHTML='<span class="big">n = m / M = '+ms+' / '+nf(M,1)+' ≈ '+nf(n,3)+' mol</span><small>Soit environ '+sci(N,0)+' entités ('+SUB[k][0]+'). Une mole regroupe toujours 6,02 × 10²³ entités, mais sa masse dépend de l\'espèce : '+nf(M,1)+' g pour '+SUB[k][0].split(' ')[0]+'.</small>'}
  m=rng(el,'Masse',1,400,1,36,function(x){return x+' g'},maj);o=out(el);maj()};

/* états de la matière (eau) */
R.etats=function(el){
  var s=svg(el,320,170),o,T,P=[];for(var i=0;i<36;i++)P.push({x:0,y:0,vx:Math.random()-0.5,vy:Math.random()-0.5,hx:i%6,hy:Math.floor(i/6)});
  function etat(t){return t<0?'s':t<100?'l':'g'}
  function maj(){var t=T.v,e=etat(t);o.innerHTML='<span class="big">'+t+' °C : eau '+({s:'solide (glace)',l:'liquide',g:'gazeuse (vapeur)'})[e]+'</span><small>'+({s:'Les molécules sont rangées et ne font que vibrer : forme propre.',l:'Les molécules restent au contact mais glissent les unes sur les autres : le liquide prend la forme du récipient.',g:'Les molécules sont éloignées et très agitées : le gaz occupe tout l\'espace.'})[e]+' Plus la température est élevée, plus l\'agitation est grande. Pendant un changement d\'état (0 °C ou 100 °C), la température reste constante.</small>'}
  T=rng(el,'Température',-30,140,5,20,function(x){return x+' °C'},maj);o=out(el);maj();
  anim(el,function(tt){var t=T.v,e=etat(t),sp=0.3+Math.max(0,t+30)/40;vide(s);S('rect',{x:10,y:10,width:300,height:150,rx:10,cls:'pl'},s);
    P.forEach(function(p,i){if(e==='s'){p.x=110+p.hx*20+Math.sin(tt*9+i)*(0.6+sp*0.4);p.y=40+p.hy*20+Math.cos(tt*8+i*2)*(0.6+sp*0.4)}
      else{var lim=e==='l'?[20,90,300,150]:[20,20,300,150];if(!p.x){p.x=110+p.hx*20;p.y=90+p.hy*10}p.x+=p.vx*sp*(e==='g'?3:1);p.y+=p.vy*sp*(e==='g'?3:1)+(e==='l'?0.25:0);
        if(p.x<lim[0]||p.x>lim[2])p.vx*=-1;if(p.y<lim[1]||p.y>lim[3])p.vy*=-1;p.x=Math.max(lim[0],Math.min(lim[2],p.x));p.y=Math.max(lim[1],Math.min(lim[3],p.y))}
      S('circle',{cx:p.x,cy:p.y,r:7,cls:'f2',opacity:.85},s)})})};

/* réactif limitant : CH4 + 2 O2 → CO2 + 2 H2O */
R.limitant=function(el){
  var s=svg(el,320,160),o,a,b;
  function maj(){vide(s);var A=a.v,B=b.v,x=Math.min(A,B/2),f=[A-x,B-2*x,x,2*x],i0=[A,B,0,0],nom=['CH₄','O₂','CO₂','H₂O'];
    for(var i=0;i<4;i++){var X=20+i*76;S('rect',{x:X,y:130-i0[i]*10,width:28,height:i0[i]*10,rx:3,cls:'f2',opacity:.45},s);S('rect',{x:X+32,y:130-f[i]*10,width:28,height:f[i]*10,rx:3,cls:i<2?'f3':'f1'},s);
      S('text',{x:X+30,y:148,'text-anchor':'middle',cls:'b'},s,nom[i]);S('text',{x:X+46,y:126-f[i]*10,'text-anchor':'middle',cls:'s'},s,nf(f[i],1))}
    S('text',{x:10,y:14,cls:'s'},s,'avant (pâle) / après (foncé), en mol');
    var lim=A===B/2?'Mélange stœchiométrique : les deux réactifs sont entièrement consommés.':A<B/2?'Le méthane est le réactif limitant : il est épuisé en premier, il reste '+nf(B-2*x,1)+' mol de dioxygène.':'Le dioxygène est le réactif limitant : il reste '+nf(A-x,1)+' mol de méthane.';
    o.innerHTML='<span>CH₄ + 2 O₂ → CO₂ + 2 H₂O</span><span class="big">Avancement maximal : '+nf(x,2)+' mol</span><small>'+lim+' Il faut 2 mol de O₂ pour 1 mol de CH₄.</small>'}
  a=rng(el,'n(CH₄)',0,6,0.5,2,function(x){return nf(x,1)+' mol'},maj);b=rng(el,'n(O₂)',0,10,0.5,3,function(x){return nf(x,1)+' mol'},maj);o=out(el);maj()};

/* réfraction : Snell-Descartes */
var MIL=[['eau',1.33],['verre',1.5],['diamant',2.42]];
R.refraction=function(el){
  var s=svg(el,320,220),o,m=1,sens='e',i1;
  chips(el,MIL.map(function(x,k){return[k,x[0]]}),1,function(k){m=k;maj()});chips(el,[['e','air → milieu'],['s','milieu → air']],'e',function(v){sens=v;maj()});
  function maj(){vide(s);var n2=MIL[m][1],na=sens==='e'?1:n2,nb=sens==='e'?n2:1,a=i1.v*Math.PI/180,sb=na*Math.sin(a)/nb,cx=160,cy=110,L_=105;
    S('rect',{x:0,y:110,width:320,height:110,cls:'f2',opacity:sens==='e'?.22:.08},s);S('rect',{x:0,y:0,width:320,height:110,cls:'f2',opacity:sens==='e'?0:.22},s);
    S('line',{x1:cx,x2:cx,y1:5,y2:215,cls:'fin','stroke-dasharray':'5 4'},s);S('line',{x1:0,x2:320,y1:cy,y2:cy,cls:'ax'},s);
    fleche(s,cx-L_*Math.sin(a),cy-L_*Math.cos(a),cx,cy,'c1',9);
    var h;if(sb<=1){var b=Math.asin(sb);fleche(s,cx,cy,cx+L_*Math.sin(b),cy+L_*Math.cos(b),'c1',9);S('line',{x1:cx,y1:cy,x2:cx+L_*0.6*Math.sin(a),y2:cy-L_*0.6*Math.cos(a),cls:'c1',opacity:.25},s);
      h='n₁ sin i₁ = n₂ sin i₂ : '+nf(na,2)+' × sin '+i1.v+'° = '+nf(nb,2)+' × sin i₂, donc i₂ ≈ '+nf(b*180/Math.PI,1)+'°.';h+=nb>na?' Le rayon se rapproche de la normale.':' Le rayon s\'écarte de la normale.'}
    else{fleche(s,cx,cy,cx+L_*Math.sin(a),cy-L_*Math.cos(a),'c3',9);h='Réflexion totale : sin i₂ serait '+nf(sb,2)+' > 1, la lumière ne sort plus (angle limite '+nf(Math.asin(nb/na)*180/Math.PI,1)+'°). C\'est le principe de la fibre optique.'}
    S('text',{x:8,y:20,cls:'s'},s,sens==='e'?'air (n = 1)':MIL[m][0]+' (n = '+nf(n2,2)+')');S('text',{x:8,y:212,cls:'s'},s,sens==='e'?MIL[m][0]+' (n = '+nf(n2,2)+')':'air (n = 1)');
    o.innerHTML='<small>'+h+' Les angles se mesurent par rapport à la normale (pointillés).</small>'}
  i1=rng(el,'Incidence',0,89,1,40,function(x){return x+'°'},maj);o=out(el);maj()};

/* spectres : couleur d'une radiation, spectre d'un corps chaud */
function lcol(l){var r=0,g=0,b=0;if(l<440){r=(440-l)/60;b=1}else if(l<490){g=(l-440)/50;b=1}else if(l<510){g=1;b=(510-l)/20}else if(l<580){r=(l-510)/70;g=1}else if(l<645){r=1;g=(645-l)/65}else r=1;
  var f=l<420?0.3+0.7*(l-380)/40:l>700?0.3+0.7*(780-l)/80:1;return 'rgb('+[r,g,b].map(function(c){return Math.round(255*Math.pow(c*f,0.8))}).join(',')+')'}
function nomc(l){return l<450?'violet':l<490?'bleu':l<520?'cyan':l<570?'vert':l<590?'jaune':l<625?'orange':'rouge'}
R.spectre=function(el){
  var s=svg(el,320,150),o,m='l',x;
  chips(el,[['l','Une radiation'],['t','Corps chaud']],'l',function(v){m=v;x.el.min=v==='l'?380:1500;x.el.max=v==='l'?780:12000;x.el.step=v==='l'?5:250;x.set(v==='l'?550:5800);x.lab.textContent=v==='l'?'λ':'Température';maj()});
  function maj(){vide(s);var X=function(l){return 20+(l-380)/400*280};for(var l=380;l<780;l+=2)S('rect',{x:X(l),y:100,width:1.6,height:22,fill:lcol(l)},s);
    for(l=400;l<=780;l+=100)S('text',{x:X(l),y:138,'text-anchor':'middle',cls:'s'},s,l+' nm');
    if(m==='l'){var L_=x.v;S('path',{d:'M'+X(L_)+' 96l-6 -9h12z',cls:'f1'},s);S('circle',{cx:160,cy:45,r:30,fill:lcol(L_)},s);
      o.innerHTML='<span class="big">λ = '+L_+' nm : '+nomc(L_)+'</span><small>La lumière blanche contient toutes les radiations de 400 à 800 nm environ. En dessous : ultraviolets ; au-dessus : infrarouges, invisibles.</small>'}
    else{var T=x.v,pl=function(l){l*=1e-9;return 1/(Math.pow(l,5)*(Math.exp(1.4388e-2/(l*T))-1))},mx=0;for(l=200;l<3000;l+=10)mx=Math.max(mx,pl(l));
      var d='';for(l=380;l<=780;l+=5)d+=(l===380?'M':'L')+X(l)+' '+(95-pl(l)/mx*80);S('path',{d:d,cls:'c1'},s);
      var lm=2.898e6/T;var r=0,g=0,b=0,n=0;for(l=400;l<700;l+=10){var c=lcol(l).match(/\d+/g).map(Number),w=pl(l);r+=c[0]*w;g+=c[1]*w;b+=c[2]*w;n=Math.max(n,r,g,b)}
      S('circle',{cx:290,cy:30,r:18,fill:'rgb('+[r,g,b].map(function(v){return Math.round(255*v/n)}).join(',')+')'},s);
      o.innerHTML='<span class="big">'+nf(T,0)+' K : maximum vers '+nf(lm,0)+' nm'+(lm>780?' (infrarouge)':lm<380?' (ultraviolet)':'')+'</span><small>Plus un corps est chaud, plus son spectre s\'enrichit vers le bleu et plus il paraît blanc-bleuté (loi de Wien). Le Soleil (≈ 5 800 K) émet surtout dans le visible.</small>'}}
  x=rng(el,'λ',380,780,5,550,function(v){return m==='l'?v+' nm':nf(v,0)+' K'},maj);o=out(el);maj()};

/* chronophotographie : décrire un mouvement */
R.mouvement=function(el){
  var s=svg(el,320,170),o,t='u';
  chips(el,[['u','Rectiligne uniforme'],['a','Accéléré'],['r','Ralenti'],['c','Circulaire uniforme']],'u',function(v){t=v;maj()});
  function maj(){vide(s);var P=[];for(var i=0;i<9;i++){var x,y;if(t==='c'){var a=i*Math.PI/6;x=160+60*Math.cos(a);y=85-60*Math.sin(a)}else{var d=t==='u'?i*33:t==='a'?i*i*3.6:264-(8-i)*(8-i)*4.1;x=24+d;y=90}P.push([x,y])}
    if(t==='c')S('circle',{cx:160,cy:85,r:60,cls:'g',fill:'none'},s);
    P.forEach(function(p,i){S('circle',{cx:p[0],cy:p[1],r:5,cls:'f2'},s);if(i<P.length-1&&i%2===0){var q=P[i+1];fleche(s,p[0],p[1],p[0]+(q[0]-p[0])*1.6,p[1]+(q[1]-p[1])*1.6,'c1',7)}});
    o.innerHTML='<small>'+({u:'Points équidistants sur une droite : la vitesse est constante en valeur et en direction. Le vecteur vitesse ne change pas.',a:'Les points s\'écartent : la vitesse augmente, le vecteur vitesse s\'allonge.',r:'Les points se rapprochent : la vitesse diminue, le vecteur vitesse raccourcit.',c:'Points équidistants sur un cercle : la valeur de la vitesse est constante, mais sa direction change sans cesse (le vecteur vitesse est tangent au cercle). Le mouvement n\'est donc pas uniforme au sens vectoriel : une force agit.'})[t]+' Une image toutes les 0,1 s.</small>'}
  o=out(el);maj()};

/* forces et principe d'inertie */
R.forces=function(el){
  var s=svg(el,320,160),o,a,b;
  function maj(){vide(s);var F1=a.v,F2=b.v,res=F1-F2,cx=160,cy=90;S('rect',{x:10,y:118,width:300,height:8,cls:'f2',opacity:.4},s);S('rect',{x:cx-30,y:cy-28,width:60,height:56,rx:6,cls:'f2',opacity:.8},s);
    fleche(s,cx+30,cy,cx+30+F1*1.4,cy,'c1',10);fleche(s,cx-30,cy,cx-30-F2*1.4,cy,'c3',10);fleche(s,cx,cy-28,cx,cy-68,'c4',9);fleche(s,cx,cy+28,cx,cy+66,'c4',9);
    S('text',{x:cx+34+F1*1.4,y:cy-6,cls:'s'},s,'traction');S('text',{x:cx-34-F2*1.4,y:cy-6,'text-anchor':'end',cls:'s'},s,'frottements');S('text',{x:cx+6,y:cy-60,cls:'s'},s,'réaction du sol');S('text',{x:cx+6,y:cy+64,cls:'s'},s,'poids');
    o.innerHTML='<span class="big">'+(res===0?'Les forces se compensent':'Les forces ne se compensent pas')+'</span><small>'+(res===0?'Principe d\'inertie : l\'objet reste immobile, ou continue en ligne droite à vitesse constante.':'La somme des forces vaut '+Math.abs(res)+' N vers la '+(res>0?'droite':'gauche')+' : la vitesse de l\'objet change (il accélère ou ralentit dans ce sens).')+' Le poids et la réaction du sol se compensent toujours ici.</small>'}
  a=rng(el,'Traction',0,80,5,40,function(x){return x+' N'},maj);b=rng(el,'Frottements',0,80,5,40,function(x){return x+' N'},maj);o=out(el);maj()};
})(window.LABO);
/* LABO : SVT (3e et 2de) */
(function(L){'use strict';
var R=L.SIMS,S=L.S,E=L.E,nf=L.nf,rng=L.rng,chips=L.chips,btn=L.btn,out=L.out,ligne=L.ligne,svg=L.svg,vide=L.vide,repere=L.repere,courbe=L.courbe,fleche=L.fleche,anim=L.anim;

/* croisement : groupes sanguins (allèles A, B, O) */
var GEN=['AA','AO','BB','BO','AB','OO'];
function grp(g){var a=g.indexOf('A')>=0,b=g.indexOf('B')>=0;return a&&b?'AB':a?'A':b?'B':'O'}
R.croisement=function(el){
  var p1='AO',p2='BO',t=E('div',{},el),o;E('small',{cls:'lab-note'},el,'Choisis le génotype de chaque parent (deux allèles, un sur chaque chromosome de la paire).');
  E('b',{},el,'Parent 1');chips(el,GEN.map(function(g){return[g,g]}),p1,function(v){p1=v;maj()});E('b',{},el,'Parent 2');chips(el,GEN.map(function(g){return[g,g]}),p2,function(v){p2=v;maj()});
  el.appendChild(t);o=out(el);
  function maj(){var c={},h='<table class="lab-tab"><tr><th>gamètes</th><th>'+p2[0]+'</th><th>'+p2[1]+'</th></tr>';
    for(var i=0;i<2;i++){h+='<tr><th>'+p1[i]+'</th>';for(var j=0;j<2;j++){var g=[p1[i],p2[j]].sort(function(a,b){return 'ABO'.indexOf(a)-'ABO'.indexOf(b)}).join(''),G=grp(g);c[G]=(c[G]||0)+25;h+='<td>'+g+'<br><b>['+G+']</b></td>'}h+='</tr>'}
    t.innerHTML=h+'</table>';
    o.innerHTML='<span class="big">'+Object.keys(c).map(function(k){return '['+k+'] '+c[k]+' %'}).join(' · ')+'</span><small>Parents ['+grp(p1)+'] × ['+grp(p2)+']. Chaque parent transmet un seul de ses deux allèles, au hasard (méiose). Les allèles A et B dominent O ; A et B s\'expriment ensemble (groupe AB). Ce sont des probabilités pour chaque enfant.</small>'}
  maj()};

/* sélection naturelle : les phalènes du bouleau */
R.selection=function(el){
  var s=svg(el,320,170),o,f=0.05,tr='s',hist=[0.05],ng=0;
  chips(el,[['c','Troncs clairs (air pur)'],['s','Troncs noircis (pollution)']],'s',function(v){tr=v;maj()});
  var r=ligne(el);btn(r,'1 génération',function(){gen(1)},'go');btn(r,'10 générations',function(){gen(10)});btn(r,'Recommencer',function(){f=0.05;hist=[f];ng=0;maj()});o=out(el);
  function gen(n){ng+=n;for(var i=0;i<n;i++){var sd=tr==='s'?0.9:0.55,sc=tr==='s'?0.55:0.9,nd=f*sd,nc=(1-f)*sc,N=200,k=0,p=nd/(nd+nc);for(var j=0;j<N;j++)if(Math.random()<p)k++;f=k/N;hist.push(f)}if(hist.length>40)hist=hist.slice(-40);maj()}
  function maj(){vide(s);S('rect',{x:8,y:8,width:112,height:154,rx:8,fill:tr==='s'?'#3a3530':'#e6e1d4'},s);
    for(var i=0;i<24;i++){var x=24+(i%4)*27+((i*7)%5)*2,y=20+Math.floor(i/4)*24+((i*3)%4)*2,d=i<Math.round(f*24);S('ellipse',{cx:x,cy:y,rx:9,ry:5,fill:d?'#2a2622':'#d8d2c2',stroke:'#0004'},s);S('line',{x1:x,x2:x,y1:y-5,y2:y+5,stroke:'#0003'},s)}
    var gx=140,gw=170,gy=24,gh=120,X=function(k){return gx+k/39*gw},Y=function(v){return gy+gh-v*gh};
    S('line',{x1:gx,x2:gx+gw,y1:gy+gh,y2:gy+gh,cls:'ax'},s);S('line',{x1:gx,x2:gx,y1:gy,y2:gy+gh,cls:'ax'},s);
    [0,0.5,1].forEach(function(v){S('text',{x:gx-3,y:Y(v)+4,'text-anchor':'end',cls:'s'},s,v*100+' %')});
    S('path',{d:hist.map(function(v,k){return (k?'L':'M')+X(k)+' '+Y(v)}).join(''),cls:'c1'},s);S('circle',{cx:X(hist.length-1),cy:Y(f),r:5,cls:'f1'},s);
    S('text',{x:gx,y:14,cls:'s'},s,'% de sombres, génération par génération');S('text',{x:gx+gw,y:gy+gh+16,'text-anchor':'end',cls:'s'},s,ng+' génération'+(ng>1?'s':''));
    o.innerHTML='<span class="big">Phalènes sombres : '+nf(f*100,0)+' %</span><small>Les oiseaux mangent surtout les papillons qu\'ils voient bien. '+(tr==='s'?'Sur un tronc noirci, les sombres survivent mieux':'Sur un tronc clair, les claires survivent mieux')+' et transmettent davantage leur allèle : sa fréquence augmente. Les papillons ne choisissent pas de changer : le milieu trie les variations qui existent déjà.</small>'}
  maj()};

/* épidémie et immunité collective */
R.epidemie=function(el){
  var W=24,H=15,s=svg(el,320,200),o,v,g=[],st=null,pas=0,run=null;
  var r=ligne(el);btn(r,'Lancer l\'épidémie',lancer,'go');o=out(el);
  function init(){g=[];for(var i=0;i<W*H;i++)g.push({e:Math.random()<v.v/100?'v':'s',d:0});var c=Math.floor(H/2)*W+Math.floor(W/2);g[c].e='i';pas=0;dessin();o.innerHTML='<small>Choisis la part de personnes vaccinées, puis lance l\'épidémie depuis un seul malade.</small>'}
  function dessin(){vide(s);var C={s:'#9aa3b5',v:'#2a9d6f',i:'#e0413a',r:'#f2b134'};g.forEach(function(p,i){S('circle',{cx:14+(i%W)*12.5,cy:12+Math.floor(i/W)*12.5,r:5,fill:C[p.e]},s)});
    [['#9aa3b5','non protégé'],['#2a9d6f','vacciné'],['#e0413a','malade'],['#f2b134','guéri']].forEach(function(l,j){S('circle',{cx:20+j*78,cy:194,r:4,fill:l[0]},s);S('text',{x:27+j*78,y:198,cls:'s'},s,l[1])})}
  function lancer(){if(run)run.stop();init();var t0=0;run=anim(el,function(t){if(t-t0<0.25)return;t0=t;var nv=[],act=0;
      g.forEach(function(p,i){if(p.e!=='i')return;act++;var x=i%W,y=Math.floor(i/W);for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){var X=x+dx,Y=y+dy;if((dx||dy)&&X>=0&&Y>=0&&X<W&&Y<H){var q=g[Y*W+X];if(q.e==='s'&&Math.random()<0.3)nv.push(q)}}if(++p.d>=3)p.e='r'});
      nv.forEach(function(q){q.e='i'});pas++;dessin();var tou=g.filter(function(p){return p.e==='i'||p.e==='r'}).length,ns=g.filter(function(p){return p.e!=='v'}).length;
      o.innerHTML='<span class="big">'+tou+' personnes touchées sur '+ns+' non vaccinées ('+nf(tou/ns*100,0)+' %)</span><small>'+(act?'L\'épidémie progresse…':v.v>=60?'Avec assez de vaccinés, le virus ne trouve plus de chemin : même les non-vaccinés sont protégés. C\'est l\'immunité collective.':'Peu de vaccinés : le virus circule de proche en proche et touche une grande partie des personnes non protégées.')+'</small>';if(!act)run.stop()})}
  v=rng(el,'Vaccinés',0,95,5,30,function(x){return x+' %'},init);el.appendChild(r);el.appendChild(o);init()};

/* cycle menstruel : hormones, ovaire, utérus */
function gs(x,m,s){return Math.exp(-(x-m)*(x-m)/(2*s*s))}
R.cycle=function(el){
  var s=svg(el,320,210),o,j;
  var H=[['LH',function(d){return 0.1+0.9*gs(d,14,1)},'c3'],['FSH',function(d){return 0.2+0.2*gs(d,3,3)+0.45*gs(d,14,1)},'c4'],['Œstrogènes',function(d){return 0.15+0.7*gs(d,12.5,2.2)+0.35*gs(d,21,3)},'c1'],['Progestérone',function(d){return 0.05+0.85*gs(d,21,3.2)},'c2']];
  function maj(){vide(s);var D=j.v,Rr=repere(s,{w:320,h:150,x0:1,x1:28,y0:0,y1:1.05,grille:false,m:16});
    H.forEach(function(h,k){S('path',{d:courbe(h[1],Rr,1,28,120),cls:h[2],'stroke-width':2.2},s);S('text',{x:20+k*76,y:12,cls:'s '+h[2].replace('c','k')},s,h[0]).setAttribute('style','fill:var(--l'+'abcm'.charAt(+h[2].slice(1)-1)+')')});
    S('line',{x1:Rr.X(D),x2:Rr.X(D),y1:16,y2:150,cls:'fin','stroke-dasharray':'4 3'},s);
    var ep=D<=5?0.25:D<=14?0.25+(D-5)/9*0.4:0.65+(D-14)/14*0.35*(D<26?1:0.6);S('rect',{x:20,y:180,width:280,height:22,rx:6,cls:'pl'},s);S('rect',{x:20,y:180+22*(1-ep)/2,width:280,height:22*ep,rx:5,fill:D<=5?'#c0392b':'#e9a0a0'},s);
    S('text',{x:20,y:174,cls:'s'},s,'Muqueuse de l\'utérus');S('text',{x:300,y:174,'text-anchor':'end',cls:'s'},s,'jour '+D);
    var ov=D<14?'un follicule grandit et sécrète des œstrogènes':D===14?'ovulation : le follicule libère un ovule (pic de LH)':'le follicule vide devient le corps jaune, qui sécrète de la progestérone';
    o.innerHTML='<span class="big">Jour '+D+' : '+(D<=5?'règles':D<14?'phase folliculaire':D===14?'ovulation':'phase lutéale')+'</span><small>Ovaire : '+ov+'. Utérus : '+(D<=5?'la muqueuse se détache (règles).':D<=14?'la muqueuse s\'épaissit sous l\'effet des œstrogènes.':'la muqueuse, très épaisse, est prête à accueillir un embryon ; sans fécondation, le corps jaune régresse, les hormones chutent et les règles reviennent.')+' L\'hypophyse (LH, FSH) commande l\'ovaire.</small>'}
  j=rng(el,'Jour',1,28,1,8,function(x){return 'j'+x},maj);o=out(el);maj()};

/* effort physique */
R.effort=function(el){
  var s=svg(el,320,150),o,i;
  var G=[['Cœur',70,190,'bat./min'],['Ventilation',8,110,'L/min'],['O₂ consommé',0.3,3.2,'L/min'],['Sang aux muscles',1,20,'L/min']];
  function maj(){vide(s);var x=i.v/100;G.forEach(function(g,k){var v=g[1]+(g[2]-g[1])*Math.min(1,x*(k===2?1.08:1)),w=(v-0)/g[2]*190;
      S('text',{x:8,y:24+k*34,cls:'s'},s,g[0]);S('rect',{x:110,y:12+k*34,width:w,height:18,rx:4,cls:'f'+(k+1)},s);S('text',{x:114+w,y:26+k*34,cls:'s'},s,nf(v,1)+' '+g[3])});
    o.innerHTML='<span class="big">'+(x===0?'Au repos':x<0.4?'Effort léger':x<0.75?'Effort soutenu':'Effort intense')+'</span><small>Les muscles en activité consomment plus de dioxygène et de glucose pour libérer de l\'énergie (respiration cellulaire). Le cœur bat plus vite et la ventilation augmente pour les apporter et évacuer le CO₂.'+(x>0.9?' Près du maximum, la consommation de dioxygène plafonne (VO₂ max) : l\'entraînement le fait progresser.':'')+'</small>'}
  i=rng(el,'Intensité',0,100,5,40,function(x){return x+' %'},maj);o=out(el);maj()};

/* tectonique : dorsale et subduction */
R.plaques=function(el){
  var s=svg(el,320,170),o,t,m='d';
  chips(el,[['d','Dorsale (divergence)'],['s','Subduction (convergence)']],'d',function(v){m=v;maj()});
  function maj(){vide(s);var T=t.v,v=2,d=v*T*10;
    if(m==='d'){S('rect',{x:0,y:60,width:320,height:50,fill:'#4a78b8',opacity:.25},s);var w=Math.min(150,d/2*0.5+4);
      for(var k=0;k<T;k++){var x=k/(T||1)*w;['l','r'].forEach(function(c){S('rect',{x:c==='l'?160-x-w/T:160+x,y:110,width:w/T,height:30,fill:k%2?'#7a5b3c':'#b7926b'},s)})}
      S('rect',{x:0,y:110,width:160-w,height:30,fill:'#8a7a68'},s);S('rect',{x:160+w,y:110,width:160-w,height:30,fill:'#8a7a68'},s);S('path',{d:'M150 110L160 96L170 110Z',fill:'#e0413a'},s);
      fleche(s,140,90,90,90,'c1',8);fleche(s,180,90,230,90,'c1',8);S('path',{d:'M160 170V140',stroke:'#e0413a','stroke-width':6},s);
      o.innerHTML='<span class="big">En '+T+' millions d\'années : '+nf(d,0)+' km d\'océan créé</span><small>Au niveau de la dorsale, le magma remonte et fabrique une nouvelle croûte océanique qui s\'écarte des deux côtés (environ 2 cm par an). Les roches sont donc de plus en plus vieilles quand on s\'éloigne de la dorsale, de façon symétrique.</small>'}
    else{var a=Math.min(1,T/10);S('path',{d:'M0 100H'+(170+a*10)+'Q'+(200+a*10)+' 104 '+(230)+' 160',stroke:'#7a5b3c','stroke-width':16,fill:'none'},s);S('path',{d:'M180 92H320V160H230Q215 120 180 92Z',fill:'#8a7a68'},s);
      for(var i=0;i<3;i++)S('path',{d:'M'+(250+i*22)+' 92l10 -26l10 26Z',fill:'#b6512d'},s);if(T>0)S('circle',{cx:215,cy:125,r:4+a*3,fill:'#f2b134'},s);
      fleche(s,40,80,110,80,'c1',8);
      o.innerHTML='<span class="big">Subduction : la plaque océanique plonge</span><small>Plus dense, la lithosphère océanique s\'enfonce sous l\'autre plaque. Les frottements provoquent des séismes (point jaune), et la fusion partielle en profondeur alimente des volcans explosifs. En '+T+' millions d\'années, environ '+nf(d,0)+' km de plaque disparaissent.</small>'}}
  t=rng(el,'Temps',0,10,1,5,function(x){return x+' Ma'},maj);o=out(el);maj()};

/* effet de serre */
R.serre=function(el){
  var s=svg(el,320,180),o,c;
  function maj(){vide(s);var C=c.v,ret=Math.min(0.92,0.55+0.18*Math.log2(C/280)),T=13.8+3*Math.log2(C/280);
    S('rect',{x:0,y:150,width:320,height:30,fill:'#5c8a3a'},s);S('rect',{x:0,y:40,width:320,height:22,fill:'#9aa3b5',opacity:0.15+0.5*(C-280)/520},s);S('text',{x:8,y:55,cls:'s'},s,'gaz à effet de serre (CO₂…)');
    for(var i=0;i<3;i++)fleche(s,40+i*30,0,70+i*30,148,'',8).setAttribute('style','stroke:#f2c94c;fill:#f2c94c;stroke-width:3');
    for(i=0;i<5;i++){var x=170+i*28,r=i<Math.round(ret*5);S('path',{d:'M'+x+' 148Q'+(x+8)+' 110 '+x+' 70'+(r?'Q'+(x-8)+' 100 '+(x+8)+' 140':'L'+x+' 4'),stroke:'#e0413a','stroke-width':2.5,fill:'none'},s)}
    S('text',{x:10,y:172,cls:'b'},s,nf(T,1)+' °C').style.fill='#fff';
    o.innerHTML='<span class="big">CO₂ : '+C+' ppm → température moyenne ≈ '+nf(T,1)+' °C</span><small>Le sol, chauffé par le Soleil (flèches jaunes), émet des infrarouges (rouge). Les gaz à effet de serre en renvoient une partie vers le sol : plus il y en a, plus la Terre se réchauffe. 280 ppm avant 1850, environ 420 ppm aujourd\'hui. (Modèle simplifié : +3 °C quand le CO₂ double.)</small>'}
  c=rng(el,'CO₂',280,800,10,420,function(x){return x+' ppm'},maj);o=out(el);maj()};

/* ADN : brin complémentaire */
var CB={A:'T',T:'A',G:'C',C:'G'},CC={A:'#e0413a',T:'#f2b134',G:'#2a9d6f',C:'#3b6fe0'};
R.adn=function(el){
  var s=svg(el,320,120),o,seq,rep,r=ligne(el);
  ['A','T','G','C'].forEach(function(b){btn(r,b,function(){if(rep.length<seq.length){var ok=CB[seq[rep.length]]===b;if(ok)rep.push(b);dessin(ok?null:b)}})});
  btn(r,'Mutation',function(){var i=L.hasard(0,seq.length-1),n='ATGC'.replace(seq[i],'')[L.hasard(0,2)];seq[i]=n;rep=rep.slice(0,Math.min(rep.length,i));dessin(null,'Une base a été remplacée en position '+(i+1)+' : c\'est une mutation. Le brin complémentaire doit changer aussi.')});
  btn(r,'Nouvelle séquence',neuve,'go');o=out(el);
  function neuve(){seq=[];for(var i=0;i<12;i++)seq.push('ATGC'[L.hasard(0,3)]);rep=[];dessin()}
  function dessin(faux,msg){vide(s);for(var i=0;i<seq.length;i++){var x=18+i*24.5;S('rect',{x:x,y:20,width:20,height:30,rx:4,fill:CC[seq[i]]},s);S('text',{x:x+10,y:40,'text-anchor':'middle',cls:'b'},s,seq[i]).style.fill='#fff';
      if(i<rep.length){S('line',{x1:x+10,x2:x+10,y1:50,y2:70,cls:'fin'},s);S('rect',{x:x,y:70,width:20,height:30,rx:4,fill:CC[rep[i]]},s);S('text',{x:x+10,y:90,'text-anchor':'middle',cls:'b'},s,rep[i]).style.fill='#fff'}
      else if(i===rep.length)S('rect',{x:x,y:70,width:20,height:30,rx:4,cls:'c1','stroke-dasharray':'3 3'},s)}
    o.innerHTML=msg?'<small>'+msg+'</small>':rep.length===seq.length?'<span class="big k4">Brin complémentaire complet !</span><small>A s\'associe toujours à T, et G à C. C\'est ce qui permet de copier l\'ADN à l\'identique avant chaque division.</small>':faux?'<span class="k3">'+faux+' ne s\'associe pas à '+seq[rep.length]+'.</span><small>Rappel : A–T et G–C.</small>':'<small>Complète le brin du bas en appuyant sur la base qui s\'associe à celle du haut.</small>'}
  neuve()};

/* photosynthèse et respiration */
R.photosynthese=function(el){
  var s=svg(el,320,190),o,l;
  function net(x){return 9*x/(x+25)-2}
  function maj(){vide(s);var X=l.v,Rr=repere(s,{w:320,h:190,x0:0,x1:100,y0:-3,y1:7,grille:false,m:26});
    S('path',{d:courbe(net,Rr,0,100),cls:'c2'},s);S('circle',{cx:Rr.X(X),cy:Rr.Y(net(X)),r:6,cls:'f1 pt'},s);
    S('text',{x:296,y:Rr.Y(0)-6,'text-anchor':'end',cls:'s'},s,'lumière →');S('text',{x:30,y:20,cls:'s'},s,'O₂ produit (+) ou consommé (−)');
    var n=net(X);o.innerHTML='<span class="big">'+(n>0.05?'La plante rejette du dioxygène':n<-0.05?'La plante consomme du dioxygène':'Point de compensation')+'</span><small>La plante respire tout le temps (elle consomme O₂ et rejette CO₂). À la lumière, ses cellules chlorophylliennes font aussi la photosynthèse (elles absorbent CO₂ et rejettent O₂). '+(X===0?'À l\'obscurité, seule la respiration a lieu.':n>0?'Ici la photosynthèse l\'emporte sur la respiration.':'Ici la lumière est trop faible : la respiration l\'emporte.')+'</small>'}
  l=rng(el,'Lumière',0,100,5,40,function(x){return x+' %'},maj);o=out(el);maj()};

/* dérive génétique */
R.derive=function(el){
  var s=svg(el,320,190),o,N=50,P,run=null,g=0;
  chips(el,[[10,'10 individus'],[50,'50 individus'],[500,'500 individus']],50,function(v){N=v;go()});
  btn(ligne(el),'Relancer',go,'go');o=out(el);
  function go(){if(run)run.stop();P=[];for(var k=0;k<6;k++)P.push([0.5]);g=0;var t0=0;run=anim(el,function(t){if(t-t0<0.06)return;t0=t;if(g>=80){run.stop();fin();return}g++;
      P.forEach(function(p){var f=p[p.length-1],k=0;for(var i=0;i<2*N;i++)if(Math.random()<f)k++;p.push(k/(2*N))});dessin()})}
  function dessin(){vide(s);var Rr=repere(s,{w:320,h:190,x0:0,x1:80,y0:0,y1:1,grille:false,m:22});S('line',{x1:Rr.X(0),x2:Rr.X(80),y1:Rr.Y(0.5),y2:Rr.Y(0.5),cls:'g'},s);
    P.forEach(function(p,k){S('path',{d:p.map(function(v,i){return (i?'L':'M')+Rr.X(i)+' '+Rr.Y(v)}).join(''),cls:'c'+(k%4+1),'stroke-width':2},s)});S('text',{x:24,y:14,cls:'s'},s,'fréquence d\'un allèle dans 6 populations (80 générations)')}
  function fin(){var fx=P.filter(function(p){var f=p[p.length-1];return f===0||f===1}).length;
    o.innerHTML='<span class="big">'+fx+' population'+(fx>1?'s':'')+' sur 6 : allèle fixé ou perdu</span><small>À chaque génération, les allèles transmis sont tirés au hasard. Dans une petite population, ce hasard fait beaucoup varier les fréquences et un allèle peut disparaître ou se fixer sans aucun avantage : c\'est la dérive génétique. Dans une grande population, les fréquences bougent peu.</small>'}
  o.innerHTML='<small>Six populations de même taille partent avec 50 % de chaque allèle.</small>';go()};
})(window.LABO);
/* LABO : technologie et SNT */
(function(L){'use strict';
var R=L.SIMS,S=L.S,E=L.E,nf=L.nf,sup=L.sup,rng=L.rng,chips=L.chips,btn=L.btn,out=L.out,ligne=L.ligne,svg=L.svg,vide=L.vide,repere=L.repere,courbe=L.courbe,fleche=L.fleche,anim=L.anim,glisse=L.glisse;

/* binaire : 8 bits = 1 octet */
R.binaire=function(el){
  var b=[0,1,0,0,0,0,0,1],g=E('div',{cls:'lab-grille'},el),o,bs=[];g.style.gridTemplateColumns='repeat(8,1fr)';
  for(var i=0;i<8;i++){E('small',{cls:'lab-note'},g,String(Math.pow(2,7-i))).style.textAlign='center'}
  for(i=0;i<8;i++)(function(i){var x=E('button',{type:'button'},g);x.style.fontSize='20px';x.addEventListener('click',function(){b[i]^=1;maj()});bs.push(x)})(i);
  var r=ligne(el);btn(r,'Tout à 0',function(){b=[0,0,0,0,0,0,0,0];maj()});btn(r,'+ 1',function(){var v=(val()+1)%256;for(var i=0;i<8;i++)b[i]=(v>>(7-i))&1;maj()});o=out(el);
  function val(){return b.reduce(function(p,c){return p*2+c},0)}
  function maj(){var v=val();bs.forEach(function(x,i){x.textContent=b[i];x.className=b[i]?'p':''});var t=[];b.forEach(function(c,i){if(c)t.push(Math.pow(2,7-i))});
    o.innerHTML='<span class="big">'+b.join('')+' (binaire) = '+v+' (décimal)</span><span>'+(t.length?t.join(' + ')+' = '+v:'0')+' · hexadécimal '+v.toString(16).toUpperCase().padStart(2,'0')+(v>=32&&v<127?' · caractère « '+String.fromCharCode(v)+' » en ASCII':'')+'</span><small>Chaque bit vaut 0 ou 1 ; sa valeur double à chaque rang vers la gauche. Avec 8 bits (1 octet), on code 2'+sup(8)+' = 256 valeurs, de 0 à 255.</small>'}
  maj()};

/* couleurs RVB d'un pixel */
R.rgb=function(el){
  var s=svg(el,320,110),o,r,v,b;
  function h2(x){return x.toString(16).toUpperCase().padStart(2,'0')}
  function maj(){vide(s);var R_=r.v,G=v.v,B=b.v,col='rgb('+R_+','+G+','+B+')';S('rect',{x:10,y:10,width:120,height:90,rx:10,fill:col,stroke:'#0002'},s);
    [[R_,'#e0413a'],[G,'#2a9d6f'],[B,'#3b6fe0']].forEach(function(c,k){S('rect',{x:150,y:14+k*30,width:c[0]/255*160,height:20,rx:4,fill:c[1]},s);S('text',{x:154,y:29+k*30,cls:'s'},s,c[0].toString(2).padStart(8,'0'))});
    o.innerHTML='<span class="big">#'+h2(R_)+h2(G)+h2(B)+'</span><small>Chaque pixel mélange du rouge, du vert et du bleu, chacun codé sur 1 octet (0 à 255) : 3 octets par pixel, soit 256³ ≈ 16,7 millions de couleurs. Une photo de 12 mégapixels non compressée pèse donc environ 36 Mo.</small>'}
  r=rng(el,'Rouge',0,255,1,255,null,maj);v=rng(el,'Vert',0,255,1,140,null,maj);b=rng(el,'Bleu',0,255,1,0,null,maj);o=out(el);maj()};

/* engrenages */
function roue(s,cx,cy,z,ang,cl){var r=z*2.4,d='';for(var i=0;i<z;i++){var a=ang+i*2*Math.PI/z,a1=a-Math.PI/z*0.5,a2=a+Math.PI/z*0.5;
  d+=(i?'L':'M')+(cx+(r-3)*Math.cos(a1-Math.PI/z*0.5))+' '+(cy+(r-3)*Math.sin(a1-Math.PI/z*0.5))+'L'+(cx+(r+4)*Math.cos(a1))+' '+(cy+(r+4)*Math.sin(a1))+'L'+(cx+(r+4)*Math.cos(a2))+' '+(cy+(r+4)*Math.sin(a2))+'L'+(cx+(r-3)*Math.cos(a2+Math.PI/z*0.5))+' '+(cy+(r-3)*Math.sin(a2+Math.PI/z*0.5))}
  S('path',{d:d+'Z',cls:cl,opacity:.85},s);S('circle',{cx:cx,cy:cy,r:5,fill:'#fff'},s);S('line',{x1:cx,y1:cy,x2:cx+(r-8)*Math.cos(ang),y2:cy+(r-8)*Math.sin(ang),stroke:'#fff','stroke-width':3},s)}
R.engrenages=function(el){
  var s=svg(el,320,190),o,a,b;
  function maj(){var Za=a.v,Zb=b.v,k=Za/Zb;o.innerHTML='<span class="big">Rapport de transmission : '+Za+' / '+Zb+' = '+nf(k,2)+'</span><small>Moteur à 3 000 tr/min → roue menée à '+nf(3000*k,0)+' tr/min, en sens inverse. '+(k<1?'Réduction : la roue menée tourne moins vite mais avec plus de force (couple).':k>1?'Multiplication : la roue menée tourne plus vite mais avec moins de force.':'Même vitesse.')+' Les dents passent au même rythme sur les deux roues.</small>'}
  a=rng(el,'Dents (moteur)',8,36,1,12,null,maj);b=rng(el,'Dents (menée)',8,36,1,24,null,maj);o=out(el);maj();
  anim(el,function(t){vide(s);var Za=a.v,Zb=b.v,ra=Za*2.4,rb=Zb*2.4,cx=160-(rb-ra)/2,xa=cx-ra-0.5,xb=cx+rb+0.5,w=1.2*t;
    roue(s,Math.max(20+ra,xa-(Math.max(0,ra+rb-280)/2)),95,Za,w,'f1');roue(s,Math.min(300-rb,xb+(Math.max(0,ra+rb-280)/2)),95,Zb,-w*Za/Zb+Math.PI/Zb,'f2');
    S('text',{x:10,y:184,cls:'s'},s,'moteur');S('text',{x:310,y:184,'text-anchor':'end',cls:'s'},s,'roue menée')})};

/* mots de passe : nombre de combinaisons */
R.motdepasse=function(el){
  var s=svg(el,320,70),o,n,t=26;
  chips(el,[[10,'Chiffres'],[26,'Minuscules'],[52,'+ Majuscules'],[62,'+ Chiffres'],[94,'+ Symboles']],26,function(v){t=v;maj()});
  function dur(x){var u=[[3.156e7*1e9,'milliards d\'années'],[3.156e7*1e6,'millions d\'années'],[3.156e7,'ans'],[86400,'jours'],[3600,'heures'],[60,'minutes'],[1,'secondes']];for(var i=0;i<u.length;i++)if(x>=u[i][0])return nf(x/u[i][0],x/u[i][0]<10?1:0)+' '+u[i][1];return 'moins d\'une seconde'}
  function maj(){vide(s);var L_=n.v,lg=L_*Math.log10(t),sec=Math.pow(10,lg)/1e10/2;S('rect',{x:10,y:24,width:300,height:20,rx:6,cls:'pl'},s);
    S('rect',{x:10,y:24,width:Math.min(300,lg/40*300),height:20,rx:6,fill:sec<86400?'#e0413a':sec<3.156e9?'#f2b134':'#2a9d6f'},s);S('text',{x:10,y:16,cls:'s'},s,'robustesse');
    o.innerHTML='<span class="big">'+t+sup(L_)+' ≈ 10'+sup(Math.floor(lg))+' combinaisons</span><small>Un ordinateur qui teste 10 milliards de mots de passe par seconde mettrait en moyenne '+dur(sec)+' à le trouver. Chaque caractère en plus multiplie le travail par '+t+' : la longueur compte plus que la complexité. Et un mot du dictionnaire se trouve bien plus vite !</small>'}
  n=rng(el,'Longueur',4,20,1,8,function(x){return x+' car.'},maj);o=out(el);maj()};

/* routage des paquets */
var RN=[[30,100],[100,40],[100,160],[180,100],[240,40],[240,160],[295,100]],RL=[[0,1],[0,2],[1,3],[2,3],[1,4],[3,4],[3,5],[2,5],[4,6],[5,6]];
R.routage=function(el){
  var s=svg(el,320,200),o,coupe={},ch=[];o=out(el);E('small',{cls:'lab-note'},el,'Touche une liaison pour la couper ou la rétablir : les routeurs trouvent un autre chemin.');
  function chemin(){var d=[0,1/0,1/0,1/0,1/0,1/0,1/0],p=[],vu=[];for(var k=0;k<7;k++){var u=-1;for(var i=0;i<7;i++)if(!vu[i]&&(u<0||d[i]<d[u]))u=i;if(d[u]===1/0)break;vu[u]=1;
      RL.forEach(function(l,j){if(coupe[j])return;var v=l[0]===u?l[1]:l[1]===u?l[0]:-1;if(v>=0&&d[u]+1<d[v]){d[v]=d[u]+1;p[v]=u}})}
    if(d[6]===1/0)return null;var c=[6];while(c[0]!==0)c.unshift(p[c[0]]);return c}
  function maj(){ch=chemin();o.innerHTML=ch?'<span class="big">Chemin : '+ch.map(function(i){return 'ABCDEFG'[i]}).join(' → ')+' ('+(ch.length-1)+' sauts)</span><small>Le message est découpé en paquets ; chaque routeur les envoie vers le suivant selon sa table de routage. Si une liaison tombe, les paquets passent ailleurs : Internet n\'a pas de centre.</small>':'<span class="big k3">Plus aucun chemin de A à G</span><small>Le réseau est coupé en deux : rétablis une liaison.</small>'}
  maj();anim(el,function(t){vide(s);RL.forEach(function(l,j){var a=RN[l[0]],b=RN[l[1]],on=ch&&ch.some(function(x,k){return k&&((ch[k-1]===l[0]&&x===l[1])||(ch[k-1]===l[1]&&x===l[0]))});
      var ln=S('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],cls:coupe[j]?'c3':on?'c1':'fin','stroke-dasharray':coupe[j]?'4 5':'','stroke-width':coupe[j]?2:on?4:2},s);
      var h=S('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'transparent','stroke-width':22},s);h.addEventListener('click',function(){coupe[j]=!coupe[j];maj()})});
    RN.forEach(function(p,i){S('circle',{cx:p[0],cy:p[1],r:14,cls:i===0||i===6?'f1':'f2'},s);S('text',{x:p[0],y:p[1]+5,'text-anchor':'middle',cls:'b'},s,'ABCDEFG'[i]).style.fill='#fff'});
    if(ch)for(var q=0;q<3;q++){var f=((t*0.35+q/3)%1)*(ch.length-1),k=Math.floor(f),u=f-k,a=RN[ch[k]],b=RN[ch[Math.min(k+1,ch.length-1)]];S('rect',{x:a[0]+(b[0]-a[0])*u-5,y:a[1]+(b[1]-a[1])*u-4,width:10,height:8,rx:2,fill:'#ffd84a',stroke:'#0005'},s)}})};

/* graphe d'un réseau social */
var GN=[[50,50],[120,30],[90,110],[170,90],[160,165],[240,50],[250,130],[300,90],[40,160]],GA=[[0,1],[0,2],[1,2],[1,3],[2,3],[3,4],[3,5],[5,6],[6,7],[5,7],[2,8],[4,6]];
R.graphe=function(el){
  var s=svg(el,320,200),o,c=3,noms=['Ana','Bilal','Chloé','Dylan','Emma','Farid','Gaël','Hugo','Inès'];o=out(el);E('small',{cls:'lab-note'},el,'Touche une personne pour voir ses distances aux autres.');
  function bfs(a){var d=[];d[a]=0;var f=[a];while(f.length){var u=f.shift();GA.forEach(function(l){var v=l[0]===u?l[1]:l[1]===u?l[0]:-1;if(v>=0&&d[v]==null){d[v]=d[u]+1;f.push(v)}})}return d}
  function maj(){vide(s);var d=bfs(c),deg=GA.filter(function(l){return l[0]===c||l[1]===c}).length,diam=0,ecc=Math.max.apply(null,d);for(var i=0;i<9;i++)diam=Math.max(diam,Math.max.apply(null,bfs(i)));
    GA.forEach(function(l){S('line',{x1:GN[l[0]][0],y1:GN[l[0]][1],x2:GN[l[1]][0],y2:GN[l[1]][1],cls:'fin',opacity:.6},s)});
    var C=['#e8431a','#f2994a','#f2c94c','#6fcf97','#56ccf2','#9b51e0'];
    GN.forEach(function(p,i){var g=S('g',{},s);S('circle',{cx:p[0],cy:p[1],r:i===c?17:14,fill:C[Math.min(d[i],5)],stroke:i===c?'#000':'none','stroke-width':2},g);S('text',{x:p[0],y:p[1]+4,'text-anchor':'middle',cls:'s'},g,noms[i]).style.fill='#111';
      S('text',{x:p[0],y:p[1]-19,'text-anchor':'middle',cls:'s'},g,i===c?'':d[i]);g.addEventListener('click',function(){c=i;maj()})});
    o.innerHTML='<span class="big">'+noms[c]+' : degré '+deg+', excentricité '+ecc+'</span><small>Degré : nombre d\'amis directs. Distance : nombre minimal de liens pour joindre quelqu\'un (le nombre au-dessus de chaque personne). Excentricité : la plus grande distance depuis '+noms[c]+'. Diamètre du graphe (plus grande distance entre deux personnes) : '+diam+'. Centre : les personnes d\'excentricité minimale.</small>'}
  maj()};

/* GPS : trilatération */
R.gps=function(el){
  var s=svg(el,320,220),o,P=[190,130],SAT=[[40,30],[290,40],[150,210]];o=out(el);E('small',{cls:'lab-note'},el,'Fais glisser le récepteur (point orange).');
  function maj(){vide(s);var C=['#3b6fe0','#2a9d6f','#9b51e0'];SAT.forEach(function(q,i){var d=Math.hypot(P[0]-q[0],P[1]-q[1]);S('circle',{cx:q[0],cy:q[1],r:d,fill:'none',stroke:C[i],'stroke-width':2,opacity:.8},s);
      S('rect',{x:q[0]-8,y:q[1]-6,width:16,height:12,rx:2,fill:C[i]},s);S('line',{x1:q[0]-14,x2:q[0]+14,y1:q[1],y2:q[1],stroke:C[i],'stroke-width':3},s)});
    var h=S('circle',{cx:P[0],cy:P[1],r:12,cls:'f1 poign'},s);glisse(s,h,function(x,y){P=[Math.max(10,Math.min(310,x)),Math.max(10,Math.min(210,y))];maj()});
    var ds=SAT.map(function(q){return Math.hypot(P[0]-q[0],P[1]-q[1])*100});
    o.innerHTML='<span>Distances (1 px = 100 km) : '+ds.map(function(d){return nf(d,0)+' km'}).join(' · ')+'</span><small>Chaque satellite envoie l\'heure exacte de son signal. Le récepteur mesure le temps de trajet (par exemple '+nf(ds[0]/3e5*1000,2)+' ms pour le bleu) et en déduit la distance : d = c × t. Il se trouve sur un cercle autour de chaque satellite ; deux cercles se coupent en deux points, le troisième lève le doute. Le récepteur ne fait que recevoir.</small>'}
  maj()};

/* thermostat : capteur, programme, actionneur */
R.thermostat=function(el){
  var s=svg(el,320,170),o,c,x,T=16,h=[],on=false;
  c=rng(el,'Consigne',15,24,0.5,20,function(v){return nf(v,1)+' °C'});x=rng(el,'Extérieur',-5,15,1,5,function(v){return v+' °C'});
  E('div',{cls:'lab-code'},el,'répéter indéfiniment\n    T ← lire le capteur de température\n    si T &lt; consigne − 0,5 alors allumer le radiateur\n    si T &gt; consigne + 0,5 alors éteindre le radiateur');o=out(el);
  var t0=0;anim(el,function(t){if(t-t0<0.1)return;t0=t;var C=c.v;if(T<C-0.5)on=true;if(T>C+0.5)on=false;T+=(on?0.12:0)-(T-x.v)*0.008;h.push([T,on]);if(h.length>140)h.shift();
    vide(s);var Y=function(v){return 150-(v+5)/30*140};S('line',{x1:10,x2:310,y1:Y(C),y2:Y(C),cls:'c3','stroke-dasharray':'6 4'},s);
    h.forEach(function(p,i){if(p[1])S('rect',{x:10+i*2.14,y:156,width:2.2,height:8,cls:'f1'},s)});
    S('path',{d:h.map(function(p,i){return (i?'L':'M')+(10+i*2.14)+' '+Y(p[0])}).join(''),cls:'c2'},s);S('text',{x:12,y:16,cls:'s'},s,'température (bleu), consigne (rouge), chauffage allumé (orange)');
    o.innerHTML='<span class="big">'+nf(T,1)+' °C · radiateur '+(on?'allumé':'éteint')+'</span><small>Capteur → programme (microcontrôleur) → actionneur, en boucle : c\'est un système embarqué. Le petit écart de ± 0,5 °C évite d\'allumer et d\'éteindre sans arrêt.</small>'})};

/* chaîne d'énergie et rendement */
R.rendement=function(el){
  var s=svg(el,320,150),o,a,b,c;
  function maj(){vide(s);var r=[a.v/100,b.v/100,c.v/100],e=[100],nom=['Batterie','Moteur','Réducteur','Roues'];for(var i=0;i<3;i++)e.push(e[i]*r[i]);
    e.forEach(function(v,i){var X=12+i*78,h=v*1.1;S('rect',{x:X,y:130-h,width:50,height:h,rx:4,cls:'f2'},s);S('text',{x:X+25,y:126-h,'text-anchor':'middle',cls:'s'},s,nf(v,0)+' J');S('text',{x:X+25,y:145,'text-anchor':'middle',cls:'s'},s,nom[i]);
      if(i<3){var p=v-e[i+1];S('rect',{x:X+56,y:130-v*1.1,width:12,height:p*1.1,rx:2,cls:'f3'},s)}});
    o.innerHTML='<span class="big">Rendement global : '+nf(e[3],1)+' %</span><small>Sur 100 J fournis par la batterie, '+nf(e[3],1)+' J arrivent aux roues. Les pertes (en rouge), surtout sous forme de chaleur, ne disparaissent pas : l\'énergie se conserve, mais elle n\'est plus utile. Le rendement global est le produit des rendements : '+r.map(function(x){return nf(x,2)}).join(' × ')+'.</small>'}
  a=rng(el,'Batterie',70,99,1,95,function(x){return x+' %'},maj);b=rng(el,'Moteur',40,95,1,80,function(x){return x+' %'},maj);c=rng(el,'Réducteur',60,98,1,90,function(x){return x+' %'},maj);o=out(el);maj()};
})(window.LABO);
/* LABO : SES */
(function(L){'use strict';
var R=L.SIMS,S=L.S,E=L.E,nf=L.nf,rng=L.rng,chips=L.chips,btn=L.btn,out=L.out,ligne=L.ligne,svg=L.svg,vide=L.vide,repere=L.repere,courbe=L.courbe,fleche=L.fleche;

/* offre et demande */
R.marche=function(el){
  var s=svg(el,320,240),o,dd,ds,tx;
  function maj(){vide(s);var D=dd.v,O=ds.v,T=tx.v,Rr=repere(s,{w:320,h:240,x0:0,x1:100,y0:0,y1:12,grille:false,m:28});
    for(var p=0;p<=12;p+=2)S('text',{x:24,y:Rr.Y(p)+4,'text-anchor':'end',cls:'s'},s,p+' €');S('text',{x:300,y:234,'text-anchor':'end',cls:'s'},s,'quantité');
    var dem=function(P){return 100-10*P},off=function(P){return 10*P-20};
    function tr(f,cl,da){var d='';for(var P=0;P<=12;P+=0.1){var q=f(P);if(q<0||q>100)continue;d+=(d?'L':'M')+Rr.X(q)+' '+Rr.Y(P)}S('path',{d:d,cls:cl,'stroke-dasharray':da||'',opacity:da?.45:1},s)}
    tr(dem,'c2','5 5');tr(off,'c3','5 5');tr(function(P){return dem(P)+D},'c2');tr(function(P){return 10*(P-T)-20+O},'c3');
    var Pe=(120+D-O+10*T)/20,Qe=100-10*Pe+D;S('path',{d:'M'+Rr.X(0)+' '+Rr.Y(Pe)+'H'+Rr.X(Qe)+'V'+Rr.Y(0),cls:'c1','stroke-dasharray':'4 4','stroke-width':1.5},s);S('circle',{cx:Rr.X(Qe),cy:Rr.Y(Pe),r:6,cls:'f1 pt'},s);
    S('text',{x:Rr.X(Math.min(95,dem(1)+D)),y:Rr.Y(1)-6,'text-anchor':'end',cls:'s'},s,'demande');S('text',{x:Rr.X(Math.min(95,off(10)+O-10*T)),y:Rr.Y(10)-4,'text-anchor':'end',cls:'s'},s,'offre');
    var m=[];if(D>0)m.push('La demande augmente (mode, hausse des revenus…) : la courbe se déplace vers la droite.');if(D<0)m.push('La demande baisse : la courbe se déplace vers la gauche.');
    if(O>0)m.push('L\'offre augmente (innovation, baisse des coûts…).');if(O<0)m.push('L\'offre baisse (hausse des coûts, mauvaise récolte…).');if(T>0)m.push('La taxe augmente le coût pour les vendeurs : l\'offre recule, le prix monte, les quantités baissent.');
    o.innerHTML='<span class="big">Équilibre : '+nf(Pe,2)+' € et '+nf(Qe,1)+' unités</span><small>'+(m.join(' ')||'Au prix d\'équilibre (6 €), la quantité offerte égale la quantité demandée (40).')+' Pointillés : situation de départ.</small>'}
  dd=rng(el,'Demande',-30,30,5,0,function(x){return (x>0?'+':'')+x},maj);ds=rng(el,'Offre',-30,30,5,0,function(x){return (x>0?'+':'')+x},maj);tx=rng(el,'Taxe',0,4,0.5,0,function(x){return nf(x,1)+' €'},maj);o=out(el);maj()};

/* modes de scrutin */
var PA=[['Rouge','#d64545'],['Vert','#2a9d6f'],['Bleu','#3b6fe0'],['Violet','#8e5bd6']];
R.scrutin=function(el){
  var s=svg(el,320,170),o,v=[],bruit=[];for(var i=0;i<100;i++){bruit.push([0,1,2,3].map(function(k){return Math.sin(i*12.9898+k*78.233)*43758.5453%1*0.18}))}
  function maj(){vide(s);var x=v.map(function(r){return r.v}),t=x.reduce(function(a,b){return a+b},0)||1,p=x.map(function(a){return a/t});
    var pr=p.map(function(a){return Math.floor(a*100)}),rest=100-pr.reduce(function(a,b){return a+b},0),ord=p.map(function(a,k){return[a*100-pr[k],k]}).sort(function(a,b){return b[0]-a[0]});for(i=0;i<rest;i++)pr[ord[i][1]]++;
    var mj=[0,0,0,0];for(i=0;i<100;i++){var b=0,bv=-1;for(var k=0;k<4;k++){var l=p[k]+bruit[i][k];if(l>bv){bv=l;b=k}}mj[b]++}
    function barre(y,sieges,nom){S('text',{x:10,y:y-4,cls:'s'},s,nom);var X=10;sieges.forEach(function(n,k){S('rect',{x:X,y:y,width:n*3,height:26,fill:PA[k][1]},s);if(n>=5)S('text',{x:X+n*1.5,y:y+18,'text-anchor':'middle',cls:'b'},s,n).style.fill='#fff';X+=n*3});S('line',{x1:160,x2:160,y1:y-4,y2:y+30,cls:'fin','stroke-dasharray':'3 3'},s)}
    barre(30,pr,'Proportionnelle (100 sièges)');barre(100,mj,'Majoritaire, 100 circonscriptions');S('text',{x:164,y:150,cls:'s'},s,'majorité absolue : 51 sièges');
    var maxP=Math.max.apply(null,pr),maxM=Math.max.apply(null,mj),km=mj.indexOf(maxM);
    o.innerHTML='<span>Voix : '+p.map(function(a,k){return PA[k][0]+' '+nf(a*100,0)+' %'}).join(' · ')+'</span><small>Proportionnelle : les sièges reflètent les voix ; '+(maxP>50?'un parti a la majorité.':'aucun parti n\'a la majorité absolue : il faut une coalition.')+' Majoritaire : dans chaque circonscription, le premier gagne tout ; le parti en tête (ici '+PA[km][0]+', '+maxM+' sièges) est souvent sur-représenté et '+(maxM>50?'obtient une majorité stable.':'les petits partis ont très peu d\'élus.')+'</small>'}
  [34,26,24,16].forEach(function(d,k){v.push(rng(el,PA[k][0],0,60,1,d,function(x){return x},maj))});o=out(el);maj()};

/* moyenne et médiane des salaires */
R.salaires=function(el){
  var s=svg(el,320,180),o,p,base=[1450,1600,1750,1800,1950,2100,2300,2600,3000];
  function maj(){vide(s);var a=base.concat([p.v]).sort(function(x,y){return x-y}),n=a.length,moy=a.reduce(function(x,y){return x+y},0)/n,med=(a[n/2-1]+a[n/2])/2,mx=Math.max(4000,p.v),Y=function(v){return 160-v/mx*140};
    a.forEach(function(v,i){S('rect',{x:14+i*30,y:Y(v),width:24,height:160-Y(v),rx:3,cls:v===p.v?'f3':'f2',opacity:.85},s)});
    S('line',{x1:10,x2:312,y1:Y(moy),y2:Y(moy),cls:'c1'},s);S('line',{x1:10,x2:312,y1:Y(med),y2:Y(med),cls:'c4','stroke-dasharray':'6 4'},s);S('text',{x:12,y:176,cls:'s'},s,'10 salariés, du plus bas au plus haut (€ nets par mois)');
    var sous=a.filter(function(v){return v<moy}).length;
    o.innerHTML='<span><span class="k1">Salaire moyen '+nf(moy,0)+' €</span> · <span class="k4">Salaire médian '+nf(med,0)+' €</span></span><small>'+sous+' salariés sur 10 gagnent moins que la moyenne. Un très haut salaire tire la moyenne vers le haut, mais ne change presque pas la médiane : la moitié gagne moins, la moitié gagne plus. Rapport entre le plus haut et le plus bas : '+nf(a[n-1]/a[0],1)+'.</small>'}
  p=rng(el,'Dirigeant',3000,30000,500,6000,function(x){return nf(x,0)+' €'},maj);o=out(el);maj()};
})(window.LABO);
/* LABO : frises chronologiques (histoire), versification et temps (français) */
(function(L){'use strict';
var R=L.SIMS,S=L.S,E=L.E,nf=L.nf,chips=L.chips,btn=L.btn,out=L.out,ligne=L.ligne,vide=L.vide;
/* [date (année décimale), date affichée, événement, explication] */
var FR={
'14-18':[[1914.49,'28 juin 1914','Attentat de Sarajevo','L\'archiduc François-Ferdinand est assassiné : le jeu des alliances entraîne la guerre en août.'],[1914.7,'sept. 1914','Bataille de la Marne','L\'offensive allemande est arrêtée : fin de la guerre de mouvement, début des tranchées.'],[1915.3,'1915','Génocide des Arméniens','Le gouvernement ottoman extermine environ 1,2 million d\'Arméniens.'],[1916.15,'févr.-déc. 1916','Bataille de Verdun','Plus de 300 000 morts français et allemands : symbole de la guerre d\'usure.'],[1916.6,'juil.-nov. 1916','Bataille de la Somme','Plus d\'un million de soldats tués, blessés ou disparus.'],[1917.3,'avril 1917','Les États-Unis entrent en guerre','Leur arrivée renforce les Alliés.'],[1917.85,'oct.-nov. 1917','Révolution bolchevique','Lénine prend le pouvoir en Russie, qui quitte la guerre en mars 1918.'],[1918.86,'11 nov. 1918','Armistice','Fin des combats. Environ 10 millions de soldats sont morts (1,4 million de Français).'],[1919.49,'28 juin 1919','Traité de Versailles','L\'Allemagne, jugée responsable, perd des territoires et doit payer des réparations.']],
'dictatures':[[1917.85,'1917','Révolution bolchevique','Lénine et les bolcheviks prennent le pouvoir en Russie.'],[1922.8,'oct. 1922','Mussolini au pouvoir','Après la marche sur Rome, il installe le fascisme en Italie.'],[1924.1,'1924','Mort de Lénine','Staline s\'impose ensuite à la tête de l\'URSS.'],[1929.8,'oct. 1929','Krach de Wall Street','Début de la grande crise économique mondiale.'],[1933.08,'30 janv. 1933','Hitler chancelier','En quelques mois, il installe la dictature nazie.'],[1935.7,'1935','Lois de Nuremberg','Les Juifs allemands perdent la citoyenneté.'],[1936.4,'1936','Front populaire','En France, la démocratie résiste : congés payés, semaine de 40 heures.'],[1937.5,'1937-1938','Grande Terreur','Des centaines de milliers d\'exécutions en URSS ; des millions de personnes au goulag.'],[1938.86,'nov. 1938','Nuit de Cristal','Pogrom contre les Juifs dans toute l\'Allemagne.']],
'39-45':[[1939.67,'1er sept. 1939','Invasion de la Pologne','La France et le Royaume-Uni déclarent la guerre à l\'Allemagne.'],[1940.46,'18 juin 1940','Appel du général de Gaulle','Depuis Londres, il appelle à poursuivre le combat.'],[1940.47,'22 juin 1940','Armistice','La France est vaincue et occupée ; Pétain obtient les pleins pouvoirs le 10 juillet.'],[1941.47,'juin 1941','Invasion de l\'URSS','Début de la « Shoah par balles » à l\'Est.'],[1941.93,'7 déc. 1941','Pearl Harbor','Le Japon attaque les États-Unis, qui entrent en guerre.'],[1942.05,'janv. 1942','Conférence de Wannsee','Les nazis organisent la « solution finale » : l\'extermination des Juifs d\'Europe.'],[1942.54,'juil. 1942','Rafle du Vél\' d\'Hiv','La police française arrête plus de 13 000 Juifs à Paris.'],[1943.08,'févr. 1943','Victoire soviétique à Stalingrad','Le tournant de la guerre à l\'Est.'],[1944.43,'6 juin 1944','Débarquement en Normandie','Les Alliés ouvrent un front à l\'Ouest.'],[1945.35,'8 mai 1945','Capitulation de l\'Allemagne','Fin de la guerre en Europe.'],[1945.6,'6 et 9 août 1945','Hiroshima et Nagasaki','Les bombes atomiques poussent le Japon à capituler le 2 septembre.']],
'resistance':[[1940.46,'18 juin 1940','Appel du général de Gaulle','Naissance de la France libre à Londres.'],[1940.53,'10 juil. 1940','Pleins pouvoirs à Pétain','Fin de la IIIe République : c\'est le régime de Vichy.'],[1940.8,'oct. 1940','Montoire et statut des Juifs','Pétain engage la collaboration ; Vichy exclut les Juifs de nombreuses professions.'],[1942.54,'juil. 1942','Rafle du Vél\' d\'Hiv','Des familles juives sont arrêtées par la police française puis déportées.'],[1942.86,'nov. 1942','Occupation de la zone sud','Toute la France est occupée par l\'Allemagne.'],[1943.1,'févr. 1943','STO','Le service du travail obligatoire pousse des jeunes à rejoindre les maquis.'],[1943.4,'mai 1943','Conseil national de la Résistance','Jean Moulin unifie la Résistance intérieure.'],[1944.2,'mars 1944','Programme du CNR','Il prévoit la Sécurité sociale, les nationalisations, le vote des femmes.'],[1944.65,'25 août 1944','Libération de Paris','Le GPRF du général de Gaulle s\'installe.']],
'liberation':[[1944.3,'21 avril 1944','Droit de vote des femmes','Ordonnance du GPRF ; les femmes votent pour la première fois en 1945.'],[1944.65,'août 1944','Le GPRF à Paris','Le Gouvernement provisoire rétablit la République.'],[1945.33,'avril 1945','Premier vote des femmes','Aux élections municipales.'],[1945.8,'oct. 1945','Sécurité sociale','Ordonnances qui protègent contre la maladie, la vieillesse, les accidents du travail.'],[1945.9,'1945-1946','Nationalisations','Énergie, banques, Renault : l\'État contrôle des secteurs clés.'],[1946.8,'oct. 1946','Constitution de la IVe République','Le préambule garantit l\'égalité femmes-hommes et des droits sociaux.'],[1947.4,'1947','Début de la guerre froide','Les communistes quittent le gouvernement.']],
'decolo':[[1945.35,'8 mai 1945','Massacres de Sétif','La répression d\'émeutes en Algérie fait des milliers de morts.'],[1947.6,'août 1947','Indépendance de l\'Inde','Obtenue par la non-violence de Gandhi ; partition avec le Pakistan.'],[1954.35,'mai 1954','Diên Biên Phu','Défaite française : fin de la guerre d\'Indochine.'],[1954.83,'1er nov. 1954','Début de la guerre d\'Algérie','Le FLN lance l\'insurrection.'],[1955.3,'avril 1955','Conférence de Bandung','Les pays du tiers-monde condamnent le colonialisme.'],[1956.2,'1956','Indépendance du Maroc et de la Tunisie',''],[1960.5,'1960','« Année de l\'Afrique »','17 pays africains deviennent indépendants, dont 14 anciennes colonies françaises.'],[1962.21,'18 mars 1962','Accords d\'Évian','Fin de la guerre d\'Algérie ; indépendance le 5 juillet 1962.']],
'gf':[[1947.3,'1947','Doctrine Truman et plan Marshall','Les États-Unis veulent « endiguer » le communisme.'],[1948.5,'1948-1949','Blocus de Berlin','Première grande crise : pont aérien américain.'],[1949.3,'1949','OTAN, RFA et RDA','L\'Allemagne est coupée en deux.'],[1950.5,'1950-1953','Guerre de Corée','Une guerre « chaude » dans la guerre froide.'],[1955.4,'1955','Pacte de Varsovie','L\'alliance militaire du bloc soviétique.'],[1957.8,'1957','Spoutnik','Premier satellite artificiel, soviétique : début de la course à l\'espace.'],[1961.62,'août 1961','Mur de Berlin','Il empêche les Allemands de l\'Est de fuir à l\'Ouest.'],[1962.8,'oct. 1962','Crise des missiles de Cuba','Le monde frôle la guerre nucléaire.'],[1969.55,'juil. 1969','Premiers pas sur la Lune','Victoire américaine dans la course à l\'espace.'],[1979.98,'déc. 1979','Invasion de l\'Afghanistan','Par l\'URSS : regain de tensions.'],[1989.86,'9 nov. 1989','Chute du mur de Berlin','Les régimes communistes d\'Europe de l\'Est s\'effondrent.'],[1991.98,'déc. 1991','Fin de l\'URSS','Fin de la guerre froide.']],
'europe':[[1951.3,'1951','CECA','Six pays mettent en commun charbon et acier.'],[1957.23,'1957','Traités de Rome','Naissance de la CEE (marché commun).'],[1973,'1973','Premier élargissement','Royaume-Uni, Irlande, Danemark.'],[1979.45,'1979','Parlement européen élu','Au suffrage universel direct.'],[1986.1,'1986','Acte unique','Il prépare le grand marché unique.'],[1992.1,'1992','Traité de Maastricht','Naissance de l\'Union européenne et de la citoyenneté européenne.'],[1995.2,'1995','Espace Schengen','Libre circulation des personnes, sans contrôle aux frontières intérieures.'],[2002,'2002','L\'euro dans les poches','Pièces et billets en euros.'],[2004.33,'2004','Élargissement à l\'Est','Dix nouveaux pays, dont la Pologne.'],[2007.95,'2007','Traité de Lisbonne','Il réorganise les institutions.'],[2020.08,'2020','Brexit','Le Royaume-Uni quitte l\'Union.']],
've':[[1958.75,'oct. 1958','Constitution de la Ve République','Approuvée par référendum : un exécutif renforcé.'],[1959.02,'janv. 1959','De Gaulle président',''],[1962.5,'1962','Indépendance de l\'Algérie','Puis référendum : le président sera élu au suffrage universel direct.'],[1965.95,'déc. 1965','Première présidentielle au suffrage universel direct','De Gaulle est réélu.'],[1968.4,'mai 1968','Mai 68','Révolte étudiante et grève générale.'],[1969.33,'1969','Démission de De Gaulle','Après un référendum perdu ; Pompidou lui succède.'],[1974.5,'1974','Giscard d\'Estaing','Majorité à 18 ans.'],[1975.05,'1975','Loi Veil','Dépénalisation de l\'IVG.'],[1981.4,'1981','Mitterrand président','Première alternance à gauche ; abolition de la peine de mort.'],[1986.25,'1986','Première cohabitation','Un président et un gouvernement de camps opposés.'],[2000.7,'2000','Quinquennat','Le mandat du président passe à 5 ans.']],
'antique':[[-753,'−753','Fondation de Rome','Date légendaire.'],[-508,'−508','Réformes de Clisthène','Naissance de la démocratie à Athènes.'],[-447,'−447','Construction du Parthénon','Sous Périclès, à la gloire d\'Athéna.'],[-27,'−27','Auguste, premier empereur','Début de l\'Empire romain.'],[212,'212','Édit de Caracalla','Tous les hommes libres de l\'Empire deviennent citoyens romains.'],[313,'313','Édit de Milan','Constantin autorise le christianisme.'],[380,'380','Christianisme religion officielle','Édit de Thessalonique.'],[476,'476','Fin de l\'Empire romain d\'Occident','L\'Empire d\'Orient (byzantin) dure jusqu\'en 1453.']],
'medievale':[[622,'622','Hégire','Mahomet quitte La Mecque pour Médine : an 1 du calendrier musulman.'],[732,'732','Bataille de Poitiers',''],[800,'800','Couronnement de Charlemagne','Empereur à Rome.'],[1054,'1054','Schisme','Séparation des chrétiens d\'Orient (orthodoxes) et d\'Occident (catholiques).'],[1095,'1095','Appel à la croisade','Par le pape Urbain II à Clermont.'],[1099,'1099','Prise de Jérusalem','Par les croisés.'],[1187,'1187','Saladin reprend Jérusalem',''],[1204,'1204','Sac de Constantinople','Par les croisés de la 4e croisade.'],[1453,'1453','Prise de Constantinople','Par les Ottomans : fin de l\'Empire byzantin.'],[1492,'1492','Prise de Grenade','Fin de la Reconquista en Espagne.']],
'renaissance':[[1450,'vers 1450','Imprimerie de Gutenberg','Les livres se diffusent largement.'],[1492.8,'1492','Christophe Colomb en Amérique',''],[1503,'1503-1519','La Joconde','Léonard de Vinci.'],[1517.8,'1517','Les 95 thèses de Luther','Début de la Réforme protestante.'],[1519.6,'1519-1522','Tour du monde de Magellan',''],[1534,'1534','Henri VIII rompt avec Rome','Naissance de l\'Église anglicane.'],[1543,'1543','Copernic','Le Soleil au centre : l\'héliocentrisme.'],[1545.9,'1545-1563','Concile de Trente','La Réforme catholique.'],[1572.65,'1572','Massacre de la Saint-Barthélemy','Pendant les guerres de Religion en France.'],[1598.3,'1598','Édit de Nantes','Henri IV accorde la liberté de culte aux protestants.']],
'gb':[[1215,'1215','Grande Charte','Le roi d\'Angleterre doit respecter des droits.'],[1679,'1679','Habeas Corpus','Protection contre les arrestations arbitraires.'],[1688.9,'1688-1689','Glorieuse Révolution','Guillaume d\'Orange remplace Jacques II.'],[1689.1,'1689','Bill of Rights','Le Parlement contrôle l\'impôt et l\'armée : monarchie parlementaire.'],[1773.95,'1773','Boston Tea Party','Les colons refusent les taxes britanniques.'],[1776.5,'4 juil. 1776','Déclaration d\'indépendance','Les 13 colonies proclament leur indépendance.'],[1783.7,'1783','Traité de Paris','Le Royaume-Uni reconnaît les États-Unis.'],[1787.7,'1787','Constitution américaine','Séparation des pouvoirs, État fédéral.'],[1789.3,'1789','Washington, premier président','']],
'lumieres':[[1666,'1666','Académie des sciences','Fondée par Colbert.'],[1687,'1687','Newton','La gravitation universelle.'],[1721,'1721','Lettres persanes','Montesquieu critique la société française.'],[1748,'1748','De l\'esprit des lois','Montesquieu : la séparation des pouvoirs.'],[1751,'1751','L\'Encyclopédie','Diderot et d\'Alembert diffusent les savoirs.'],[1759,'1759','Candide','Voltaire.'],[1762,'1762','Du contrat social','Rousseau : la souveraineté du peuple.'],[1783.9,'1783','Premier vol habité','En montgolfière.'],[1789,'1789','Traité élémentaire de chimie','Lavoisier.'],[1796.4,'1796','Premier vaccin','Jenner, contre la variole.']],
'actuel':[[1989.86,'1989','Chute du mur de Berlin',''],[1991.1,'1991','Guerre du Golfe','Une coalition menée par les États-Unis libère le Koweït.'],[1994.3,'1994','Génocide des Tutsi au Rwanda','Environ 800 000 morts.'],[1995.5,'1995','Massacre de Srebrenica','Pendant les guerres de Yougoslavie.'],[2001.7,'11 sept. 2001','Attentats aux États-Unis','Puis intervention en Afghanistan.'],[2003.2,'2003','Guerre d\'Irak',''],[2011.1,'2011','Printemps arabes','Puis guerre civile en Syrie.'],[2014.2,'2014','Annexion de la Crimée','Par la Russie.'],[2022.15,'févr. 2022','Invasion de l\'Ukraine','Par la Russie.']]};
L.FR=FR;
R.frise=function(el,d){
  var D=FR[d.v]||FR['14-18'],quiz=false,o,sel=-1,box=E('div',{cls:'lab-frise'},el);
  var a=D[0][0],b=D[D.length-1][0],W0=Math.max(320,D.length*60),xs=D.map(function(e){return 60+(e[0]-a)/(b-a||1)*(W0-120)});
  for(var i=1;i<xs.length;i++)xs[i]=Math.max(xs[i],xs[i-1]+52);var W=xs[xs.length-1]+60;
  /* l'échelle est respectée entre deux événements, mais étirée là où ils se bousculent */
  var X=function(t){if(t<=D[0][0])return xs[0];for(var k=0;k<D.length-1;k++)if(t<=D[k+1][0])return D[k+1][0]===D[k][0]?xs[k]:xs[k]+(t-D[k][0])/(D[k+1][0]-D[k][0])*(xs[k+1]-xs[k]);return xs[xs.length-1]},s=L.svg(box,W,200);s.setAttribute('width',W);s.style.width=W+'px';
  var r=ligne(el);btn(r,'Mode quiz : cacher les dates',function(){quiz=!quiz;this.textContent=quiz?'Montrer les dates':'Mode quiz : cacher les dates';maj()});o=out(el);
  function maj(){vide(s);S('line',{x1:10,x2:W-10,y1:110,y2:110,cls:'ax','stroke-width':3},s);
    var sp=b-a,st=sp<=8?1:sp<=40?5:sp<=200?10:100,y0=Math.ceil(a/st)*st,dl=-1e9;for(var y=y0;y<=b;y+=st){S('line',{x1:X(y),x2:X(y),y1:105,y2:115,cls:'ax'},s);if(X(y)-dl>=36&&(dl=X(y)))S('text',{x:X(y),y:130,'text-anchor':'middle',cls:'s'},s,y<0?'−'+(-y):y)}
    D.forEach(function(e,i){var x=xs[i],up=i%2===0,yy=up?58:162;
      var g=S('g',{cls:'lab-ev'+(i===sel?' on':'')},s);S('line',{x1:x,x2:x,y1:110,y2:up?yy+6:yy-16,cls:'g'},g);S('circle',{cx:x,cy:110,r:7,cls:i===sel?'f1':'f2'},g);
      S('text',{x:x,y:up?yy:yy,'text-anchor':'middle',cls:'s'},g,e[2].length>19?e[2].slice(0,18)+'…':e[2]);if(!quiz||i===sel)S('text',{x:x,y:(up?yy:yy)-13,'text-anchor':'middle',cls:'b'},g,e[1].length<=10?e[1]:e[1].split(' ').slice(-1)[0]);
      g.addEventListener('click',function(){sel=i;maj();o.innerHTML='<span class="big">'+e[1]+' : '+e[2]+'</span>'+(e[3]?'<small>'+e[3]+'</small>':'')})});
    if(sel<0)o.innerHTML='<small>Touche un événement pour le détail. Fais défiler la frise de côté.'+(quiz?' Mode quiz : retrouve la date avant de toucher !':'')+'</small>'}
  maj()};

/* versification : compter les syllabes */
var VERS=[['Du Bellay','Heu|reux|qui,|com|m(e) U|lys|s(e) a|fait|un|beau|vo|ya|g(e)',6,'Les e de « comme » et « Ulysse » s\'élident devant une voyelle ; le e final de « voyage » ne compte pas.'],
  ['Hugo','De|main,|dès|l\'au|b(e), à|l\'heu|r(e) où|blan|chit|la|cam|pa|gn(e)',6,'Le e de « aube » et de « heure » s\'élide devant une voyelle.'],
  ['Baudelaire','Le|vi|o|lon|fré|mit|com|m(e) un|cœur|qu\'on|af|fli|g(e)',6,'Diérèse : « vi-o-lon » se prononce en 3 syllabes, ce qui ralentit et met le mot en valeur.'],
  ['Ronsard','Mi|gnon|n(e), al|lons|voir|si|la|ro|s(e)',0,'Octosyllabe (8 syllabes) : pas de césure obligatoire.'],
  ['Nerval','Je|suis|le|Té|né|breux,|le|Veuf,|l\'In|con|so|lé',6,'Le e de « le » se prononce devant une consonne.'],
  ['Corneille','Ô|ra|g(e) ! ô|dé|ses|poir !|ô|vieil|les|s(e) en|ne|mi|(e) !',6,'Le e de « rage » et de « vieillesse » s\'élide devant une voyelle ; le e final après voyelle (« ennemie ») ne compte pas.']];
R.vers=function(el){
  var k=0,n=0,v=E('div',{cls:'lab-out'},el),o,r=ligne(el);
  btn(r,'Syllabe suivante',function(){n=Math.min(n+1,cnt());maj()},'go');
  btn(r,'Tout compter',function(){n=cnt();maj()});btn(r,'Vers suivant',function(){k=(k+1)%VERS.length;n=0;maj()});o=out(el);
  function morceaux(){return VERS[k][1].split('|')}
  function compte(m){return !/^[^aeiouyàâäéèêëîïôöùûüœ]*\(e\)[ ,!.;?]*$/i.test(m)&&m!=='(e) !'}
  function cnt(){return morceaux().filter(compte).length}
  function maj(){var c=0,h='';morceaux().forEach(function(m,i){var ok=compte(m);if(ok)c++;var vis=ok&&c<=n;h+='<span style="display:inline-block;margin:0 1px;padding:2px 3px;border-radius:6px;'+(vis?'background:var(--la);color:#fff':'')+(ok?'':';opacity:.55')+'">'+m.replace(/\((e)\)/g,'<s>e</s>')+(vis?'<sup>'+c+'</sup>':'')+'</span>'+(VERS[k][2]&&ok&&c===VERS[k][2]&&n>=c?'<b style="color:var(--lc)"> // </b>':'')});
    v.innerHTML='<span style="font-size:18px;line-height:2">'+h+'</span><small>'+VERS[k][0]+'</small>';
    o.innerHTML=n>=cnt()?'<span class="big">'+cnt()+' syllabes : '+(cnt()===12?'alexandrin':cnt()===10?'décasyllabe':'octosyllabe')+'</span><small>'+VERS[k][3]+(VERS[k][2]?' La césure (//) coupe l\'alexandrin en deux hémistiches de 6.':'')+'</small>':'<small>Compte les syllabes une à une. Les e barrés ne se prononcent pas.</small>'}
  maj()};

/* temps de l'indicatif sur l'axe du temps */
var TPS=[['pqp',-2.2,'Plus-que-parfait','Il <b>avait fini</b> ses devoirs quand je suis arrivé.','Action passée, antérieure à une autre action passée.'],
  ['ps',-1.3,'Passé simple','Soudain, le téléphone <b>sonna</b>.','Action passée de premier plan, brève, dans un récit.'],
  ['imp',-1.3,'Imparfait','Il <b>pleuvait</b> depuis le matin.','Action passée d\'arrière-plan : description, habitude, durée.'],
  ['pc',-0.6,'Passé composé','J\'<b>ai fini</b> mes devoirs.','Action passée et accomplie, souvent liée au présent.'],
  ['pr',0,'Présent','Je <b>finis</b> mes devoirs.','Action en cours au moment où l\'on parle (présent d\'énonciation).'],
  ['fa',0.9,'Futur antérieur','Quand tu <b>auras fini</b>, tu sortiras.','Action future, antérieure à une autre action future.'],
  ['fs',1.7,'Futur simple','Demain, je <b>finirai</b> mes devoirs.','Action à venir.'],
  ['cond',1.2,'Conditionnel (futur dans le passé)','Il disait qu\'il <b>finirait</b> plus tard.','Action future vue depuis le passé.']];
R.temps=function(el){
  var s=L.svg(el,320,110),o,c='pc';
  chips(el,TPS.map(function(t){return[t[0],t[2].split(' (')[0]]}),c,function(v){c=v;maj()});o=out(el);
  function maj(){vide(s);var X=function(p){return 160+p*62};L.fleche(s,10,60,312,60,'c2',10);S('line',{x1:160,x2:160,y1:40,y2:80,cls:'c3'},s);S('text',{x:160,y:96,'text-anchor':'middle',cls:'b'},s,'maintenant');
    S('text',{x:20,y:96,cls:'s'},s,'passé');S('text',{x:300,y:96,'text-anchor':'end',cls:'s'},s,'futur');
    var t=TPS.filter(function(x){return x[0]===c})[0];TPS.forEach(function(x){if(x[0]!==c)S('circle',{cx:X(x[1]),cy:60,r:4,cls:'f2',opacity:.5},s)});
    if(t[0]==='imp')S('rect',{x:X(-1.9),y:52,width:X(-0.7)-X(-1.9),height:16,rx:8,cls:'f1',opacity:.8},s);else S('circle',{cx:X(t[1]),cy:60,r:9,cls:'f1'},s);
    if(t[0]==='pqp'||t[0]==='fa'||t[0]==='cond'){var ref=t[0]==='pqp'?-1.3:t[0]==='fa'?1.7:-1.3;S('circle',{cx:X(ref),cy:60,r:6,cls:'f4'},s);S('text',{x:X(ref),y:36,'text-anchor':'middle',cls:'s'},s,'repère')}
    S('text',{x:Math.max(40,Math.min(280,X(t[1]))),y:24,'text-anchor':'middle',cls:'b'},s,t[2].split(' (')[0]);
    o.innerHTML='<span class="big">'+t[3]+'</span><small>'+t[2]+' : '+t[4]+'</small>'}
  maj()};
})(window.LABO);
/* v2.6 : JEUX construits sur le Labo. Chaque jeu : 10 manches courtes, un chrono par manche, jusqu'à 100 points par manche.
   manche(z,k,fini) : z = zone de jeu, k = numéro de manche (0 à 9, la difficulté monte), fini(fraction 0..1, explication HTML).
   Elle peut renvoyer une fonction appelée quand le temps est écoulé, qui renvoie l'explication. La page jeux.html fait tourner les parties. */
(function(L){'use strict';
var S=L.S,E=L.E,svg=L.svg,nf=L.nf,rng=L.rng,chips=L.chips,btn=L.btn,out=L.out,ligne=L.ligne,vide=L.vide,hasard=L.hasard;
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function melange(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function consigne(z,h){return E('div',{cls:'jeu-q'},z,h)}
var J=[];

/* ---------- 1. Équilibre (équations) ---------- */
J.push({id:'equilibre',t:'Équilibre',ico:'⚖️',m:['3e-maths','2nde-maths'],temps:45,
 d:'Résous l\'équation sur la balance en un minimum de coups.',
 regle:'Ce que tu fais d\'un côté, tu le fais de l\'autre : la balance reste en équilibre. Enlève des x ou des unités des deux plateaux, ou divise les deux plateaux, jusqu\'à obtenir « x = … ». Moins tu fais de coups, plus tu marques.',
 manche:function(z,k,fini){
  var s=hasard(1,k<4?5:8),a=hasard(2,k<4?3:5),c=k<2?0:hasard(1,a-1),b=hasard(0,k<4?6:9),d=(a-c)*s+b;
  if(d>30){b=hasard(0,3);d=(a-c)*s+b}
  var G={x:a,u:b},D={x:c,u:d},coups=0,fin=false;
  function pieces(n){var r=0;[5,2,1].forEach(function(p){r+=Math.floor(n/p);n%=p});return r}
  var opt=c+pieces(Math.min(b,d))+(a-c>1?1:0);
  consigne(z,'Trouve x en un minimum de coups.');
  var eq=out(z,'jeu-eq'),s0=svg(z,320,170),r1=ligne(z),r2=ligne(z),msg=E('div',{cls:'jeu-m'},z);
  function terme(o){var t=[];if(o.x)t.push((o.x>1?o.x:'')+'x');if(o.u||!o.x)t.push(o.u);return t.join(' + ')}
  function plateau(o,cx){var y=128;S('line',{x1:cx-52,x2:cx+52,y1:y,y2:y,cls:'c2'},s0);
    for(var i=0;i<o.x;i++){var X=cx-50+(i%2)*25,Y=y-24-Math.floor(i/2)*25;S('rect',{x:X,y:Y,width:22,height:22,rx:4,cls:'f2'},s0);S('text',{x:X+11,y:Y+16,'text-anchor':'middle',style:'fill:#fff'},s0,'x')}
    var c0=o.x?cx+6:cx-42,nc=o.x?4:8;for(i=0;i<o.u;i++)S('circle',{cx:c0+(i%nc)*12,cy:y-7-Math.floor(i/nc)*12,r:5,cls:'f1'},s0)}
  function dessin(){vide(s0);S('path',{d:'M160 136 L146 160 L174 160 Z',cls:'f4'},s0);S('line',{x1:60,x2:260,y1:136,y2:136,cls:'fin'},s0);
    S('line',{x1:80,x2:80,y1:128,y2:136,cls:'fin'},s0);S('line',{x1:240,x2:240,y1:128,y2:136,cls:'fin'},s0);plateau(G,80);plateau(D,240);
    eq.innerHTML='<span class="big">'+terme(G)+' = '+terme(D)+'</span><small>'+coups+' coup'+(coups>1?'s':'')+'</small>'}
  function gagne(){return (G.x===1&&G.u===0&&D.x===0)||(D.x===1&&D.u===0&&G.x===0)}
  function op(f){if(fin)return;var g={x:G.x,u:G.u},h={x:D.x,u:D.u};if(!f(g)||!f(h)){msg.textContent='Impossible sur les deux plateaux à la fois.';return}
    G=g;D=h;coups++;msg.textContent='';dessin();
    if(gagne()){fin=true;var v=G.x?D.u:G.u;fini(Math.min(1,opt/coups),'x = '+v+' en '+coups+' coup'+(coups>1?'s':'')+(coups>opt?' (c\'était possible en '+opt+')':' : parfait !'))}}
  btn(r1,'− x',function(){op(function(o){if(o.x<1)return false;o.x--;return true})});
  [1,2,5].forEach(function(n){btn(r1,'− '+n,function(){op(function(o){if(o.u<n)return false;o.u-=n;return true})})});
  [2,3,4,5].forEach(function(n){btn(r2,'÷ '+n,function(){op(function(o){if(o.x%n||o.u%n)return false;o.x/=n;o.u/=n;return true})}).style.fontFamily='system-ui,sans-serif'});
  dessin();
  return function(){fin=true;return 'La solution était x = '+s+'.'}}});

/* ---------- 2. Droite express (fonctions affines) ---------- */
J.push({id:'droite',t:'Droite express',ico:'📈',m:['3e-maths','2nde-maths'],temps:45,
 d:'Règle a et b pour que la droite passe par les deux points.',
 regle:'La droite d\'équation y = ax + b doit passer par les deux points. b se lit à l\'endroit où la droite coupe l\'axe vertical ; a est ce qu\'on monte quand on avance de 1.',
 manche:function(z,k,fini){
  var A=k<4?pick([-2,-1,1,2,3]):pick([-3,-2,-1.5,-1,-0.5,0.5,1,1.5,2,3]),B,P=[];
  for(var t=0;t<50;t++){B=hasard(-3,3);var xs=melange(A%1?[-4,-2,0,2,4]:[-4,-3,-2,-1,1,2,3,4]).filter(function(x){return Math.abs(A*x+B)<=5});if(xs.length>=2){P=[xs[0],xs[1]];break}}
  if(P.length<2){A=1;B=0;P=[-2,3]}
  consigne(z,'Fais passer la droite par <b>A('+nf(P[0])+' ; '+nf(A*P[0]+B)+')</b> et <b>B('+nf(P[1])+' ; '+nf(A*P[1]+B)+')</b>.');
  var s0=svg(z,320,250),R=L.repere(s0,{w:320,h:250,x0:-6,x1:6,y0:-6,y1:6,lx:2,ly:2}),dr=S('path',{cls:'c1'},s0);
  P.forEach(function(x,i){S('circle',{cx:R.X(x),cy:R.Y(A*x+B),r:6,cls:'f3 pt'},s0);S('text',{x:R.X(x)+8,y:R.Y(A*x+B)-8,cls:'b'},s0,'AB'[i])});
  var a=rng(z,'a',-3,3,.5,0,null,maj),b=rng(z,'b',-5,5,1,0,null,maj),fin=false;
  function maj(){dr.setAttribute('d',L.courbe(function(x){return a.v*x+b.v},R,-6,6,2))}maj();
  var r=ligne(z);btn(r,'Valider',function(){if(fin)return;fin=true;var ok=a.v===A&&b.v===B;
    fini(ok?1:0,ok?'Bravo : y = '+nf(A)+'x '+(B<0?'− '+nf(-B):'+ '+nf(B))+'.':'Il fallait y = '+nf(A)+'x '+(B<0?'− '+nf(-B):'+ '+nf(B))+' (a = différence des y ÷ différence des x).')},'go');
  return function(){fin=true;return 'Il fallait a = '+nf(A)+' et b = '+nf(B)+'.'}}});

/* ---------- 3. Ordre de grandeur (puissances de 10) ---------- */
var OG=[['le rayon d\'un atome','0,1 nm',-10],['la largeur d\'une molécule d\'ADN','2 nm',-9],['un virus de la grippe','100 nm',-7],['une bactérie','2 µm',-6],['un globule rouge','7 µm',-5],
 ['l\'épaisseur d\'une feuille de papier','0,1 mm',-4],['une puce','2 mm',-3],['une fourmi','8 mm',-2],['une main','18 cm',-1],['un adulte','1,75 m',0],['un terrain de football','105 m',2],['la tour Eiffel','330 m',2],
 ['le mont Everest','8,8 km',4],['la largeur de la France','1 000 km',6],['le rayon de la Terre','6 400 km',7],['la distance Terre-Lune','384 000 km',8],['la distance Terre-Soleil','150 millions de km',11],['le noyau d\'un atome','2 fm (1 fm = 10⁻¹⁵ m)',-15]];
J.push({id:'grandeur',t:'Ordre de grandeur',ico:'🔭',m:['3e-physique-chimie','2nde-physique-chimie','3e-maths'],temps:30,
 d:'Place chaque objet sur l\'échelle des puissances de 10.',
 regle:'Écris la taille en mètres avec une puissance de 10 : a × 10ⁿ. Si a est inférieur à 5, l\'ordre de grandeur est 10ⁿ ; sinon c\'est 10ⁿ⁺¹. Juste : 100 points ; à une puissance près : 40.',
 manche:function(z,k,fini){
  var o=pick(OG),fin=false;consigne(z,'Ordre de grandeur de <b>'+o[0]+'</b> ('+o[1]+') en mètres ?');
  var s0=svg(z,320,70),cur=S('circle',{r:9,cy:35,cls:'f1 pt'},s0);
  for(var n=-15;n<=12;n++){var x=14+(n+15)*10.6;S('line',{x1:x,x2:x,y1:n%5?30:24,y2:40,cls:'ax'},s0);if(n%5===0)S('text',{x:x,y:58,'text-anchor':'middle',cls:'s'},s0,'10'+(n<0?'⁻':'')+String(Math.abs(n)).replace(/\d/g,function(c){return '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]}))}
  var p=rng(z,'10ⁿ m',-15,12,1,0,function(v){return '10'+L.sup(v)+' m'},function(v){cur.setAttribute('cx',14+(v+15)*10.6)});cur.setAttribute('cx',14+15*10.6);
  btn(ligne(z),'Valider',function(){if(fin)return;fin=true;var e=Math.abs(p.v-o[2]);
    fini(e===0?1:e===1?.4:0,(e===0?'Exact : ':'Réponse : ')+'10'+L.sup(o[2])+' m pour '+o[0]+'.')},'go');
  return function(){fin=true;return 'Réponse : 10'+L.sup(o[2])+' m.'}}});

/* ---------- 4. Circuit express (loi d'Ohm) ---------- */
J.push({id:'circuit',t:'Circuit express',ico:'🔌',m:['3e-physique-chimie','2nde-physique-chimie'],temps:40,
 d:'Choisis la résistance qui donne l\'intensité demandée.',
 regle:'Loi d\'Ohm : U = R × I, donc R = U ÷ I (I en ampères : 20 mA = 0,020 A). Aux 3 premières manches l\'ampèremètre t\'aide ; ensuite, il faut calculer !',
 manche:function(z,k,fini){
  var U=pick([3,4.5,6,9,12]),Rv,I;for(var t=0;t<80;t++){Rv=hasard(2,100)*10;I=U/Rv*1000;if(Math.abs(Math.round(I*10)-I*10)<1e-9&&I>=2){I=Math.round(I*10)/10;break}}
  var aide=k<3,fin=false;consigne(z,'Générateur : <b>U = '+nf(U)+' V</b>. Règle R pour obtenir <b>I = '+nf(I,1)+' mA</b>.');
  var s0=svg(z,320,130),af;
  S('rect',{x:40,y:25,width:240,height:80,rx:10,cls:'fin'},s0);S('rect',{x:30,y:52,width:20,height:26,cls:'f2'},s0);S('text',{x:18,y:70,'text-anchor':'end',cls:'s'},s0,'');
  S('text',{x:40,y:20,'text-anchor':'middle',cls:'b'},s0,nf(U)+' V');S('rect',{x:130,y:15,width:60,height:20,rx:3,style:'fill:var(--lp)',cls:'c1'},s0);
  var tR=S('text',{x:160,y:52,'text-anchor':'middle',cls:'b'},s0,'');S('circle',{cx:280,cy:65,r:22,style:'fill:var(--lp)',cls:'c2'},s0);S('text',{x:280,y:60,'text-anchor':'middle',cls:'s'},s0,'A');
  af=S('text',{x:280,y:76,'text-anchor':'middle',cls:'b'},s0,'');
  var r=rng(z,'R',10,1000,10,100,function(v){return v+' Ω'},maj);
  function maj(){tR.textContent='R = '+r.v+' Ω';af.textContent=aide?nf(U/r.v*1000,1)+' mA':'? mA'}maj();
  btn(ligne(z),'Valider',function(){if(fin)return;fin=true;var e=Math.abs(r.v-Rv)/Rv;
    fini(e<.001?1:e<=.05?.5:0,'R = U ÷ I = '+nf(U)+' ÷ '+nf(I/1000,4)+' = <b>'+Rv+' Ω</b>'+(e<.001?' : parfait.':'.'))},'go');
  return function(){fin=true;return 'Il fallait R = '+Rv+' Ω.'}}});

/* ---------- 5. Labo de chimie (dilution) ---------- */
J.push({id:'dilution',t:'Labo de chimie',ico:'🧪',m:['2nde-physique-chimie'],temps:45,
 d:'Prélève le bon volume de solution mère pour la dilution.',
 regle:'Lors d\'une dilution, la quantité de soluté se conserve : C₀ × V₀ = C₁ × V₁, donc V₀ = C₁ × V₁ ÷ C₀. La couleur t\'aide à vérifier.',
 manche:function(z,k,fini){
  var V1,F,C0,V0;for(var t=0;t<80;t++){V1=pick([50,100,200,250]);F=pick([2,4,5,10,20,25]);V0=V1/F;if(V0%1===0&&V0<=50)break}
  C0=pick([0.5,1,2,5,10]);var C1=C0/F,fin=false;
  consigne(z,'Solution mère : <b>C₀ = '+nf(C0)+' g/L</b>. Prépare <b>'+V1+' mL</b> à <b>C₁ = '+nf(C1,3)+' g/L</b>.');
  var s0=svg(z,320,150);function fiole(x,c,lab){S('path',{d:'M'+(x-8)+' 20 V60 L'+(x-40)+' 128 H'+(x+40)+' L'+(x+8)+' 60 V20',cls:'fin'},s0);
    var p=S('path',{d:'M'+(x-26)+' 98 L'+(x-38)+' 126 H'+(x+38)+' L'+(x+26)+' 98 Z',style:'fill:var(--lb);opacity:'+c},s0);S('text',{x:x,y:146,'text-anchor':'middle',cls:'s'},s0,lab);return p}
  fiole(90,Math.min(.95,.15+.8*C1/C0),'objectif');var f=fiole(230,.05,'ta fiole');
  var r=rng(z,'V₀ prélevé',1,50,1,10,function(v){return v+' mL'},function(v){f.style.opacity=Math.min(.95,.15+.8*(v/V1))});f.style.opacity=Math.min(.95,.15+.8*(10/V1));
  btn(ligne(z),'Valider',function(){if(fin)return;fin=true;var e=Math.abs(r.v-V0)/V0;
    fini(e<.001?1:e<=.1?.5:0,'V₀ = C₁ × V₁ ÷ C₀ = '+nf(C1,3)+' × '+V1+' ÷ '+nf(C0)+' = <b>'+V0+' mL</b> (facteur de dilution '+F+').')},'go');
  return function(){fin=true;return 'Il fallait prélever '+V0+' mL.'}}});

/* ---------- 6. Généticien (groupes sanguins) ---------- */
J.push({id:'genetique',t:'Généticien',ico:'🧬',m:['3e-svt','2nde-svt'],temps:40,
 d:'Prédis le groupe sanguin des enfants avant le croisement.',
 regle:'Chaque parent donne un de ses deux allèles au hasard. A et B dominent O ; A et B ensemble donnent le groupe AB. Fais le tableau de croisement dans ta tête !',
 manche:function(z,k,fini){
  var GT=['AA','AO','BB','BO','AB','OO'];function grp(g){return g.indexOf('A')>=0&&g.indexOf('B')>=0?'AB':g.indexOf('A')>=0?'A':g.indexOf('B')>=0?'B':'O'}
  var p=pick(GT),m=pick(GT),cible=pick(['A','B','AB','O']),n=0,T=[];
  for(var i=0;i<2;i++)for(var j=0;j<2;j++){var g=grp(p[i]+m[j]);T.push(p[i]+m[j]);if(g===cible)n++}
  if(n===0&&Math.random()<.6){cible=grp(T[hasard(0,3)]);n=T.filter(function(x){return grp(x)===cible}).length}
  var fr=['0','1/4','1/2','3/4','1'],fin=false;
  consigne(z,'Père <b>['+p[0]+'//'+p[1]+']</b> (groupe '+grp(p)+') × mère <b>['+m[0]+'//'+m[1]+']</b> (groupe '+grp(m)+').<br>Probabilité qu\'un enfant soit du groupe <b>'+cible+'</b> ?');
  var tb=E('div',{cls:'lab-out'},z,'<small>Le tableau de croisement s\'affichera après ta réponse.</small>');
  var c=chips(z,fr.map(function(x,i){return [i,x]}),-1,function(v){if(fin)return;fin=true;c.sel(v);montre();
    fini(v===n?1:0,v===n?'Exact : '+fr[n]+'.':'La bonne réponse était '+fr[n]+'.')});
  function montre(){tb.innerHTML='<table class="lab-tab"><tr><th></th><th>'+m[0]+'</th><th>'+m[1]+'</th></tr>'+[0,1].map(function(i){return '<tr><th>'+p[i]+'</th>'+[0,1].map(function(j){var g=p[i]+m[j];
    return '<td'+(grp(g)===cible?' style="background:var(--la);color:#fff"':'')+'>'+g[0]+'//'+g[1]+'<br><b>'+grp(g)+'</b></td>'}).join('')+'</tr>'}).join('')+'</table><small>'+n+' case'+(n>1?'s':'')+' sur 4 donnent le groupe '+cible+'.</small>'}
  return function(){fin=true;montre();return 'La bonne réponse était '+fr[n]+'.'}}});

/* ---------- 7. Stop l'épidémie (vaccination, immunité collective) ---------- */
J.push({id:'epidemie',t:'Stop l\'épidémie',ico:'🦠',m:['2nde-svt','3e-svt'],temps:40,
 d:'Vaccine juste assez de monde pour que l\'épidémie s\'éteigne.',
 regle:'R₀ est le nombre de personnes qu\'un malade contamine. Si on vaccine une part v de la population, chaque malade n\'en contamine plus que R₀ × (1 − v). L\'épidémie s\'éteint quand ce nombre passe sous 1. Trop peu : elle flambe ; beaucoup trop : tu gaspilles des doses.',
 manche:function(z,k,fini){
  var R0=pick([1.5,2,2.5,3,4,5,6,8]),seuil=1-1/R0,fin=false;
  consigne(z,'Maladie avec <b>R₀ = '+nf(R0)+'</b>. Quelle part de la population vacciner ?');
  var s0=svg(z,320,150),R=L.repere(s0,{w:320,h:150,x0:0,x1:200,y0:0,y1:60,px:50,py:20,ly:20,m:22}),cb=S('path',{cls:'c3'},s0);
  var v=rng(z,'Vaccinés',0,100,5,0,function(x){return x+' %'}),o=out(z);o.innerHTML='<small>Choisis puis lance la simulation.</small>';
  function sim(p){var S_=1-p-.001,I=.001,g=.1,b=R0*g,pts=[],m=0;for(var t=0;t<=200;t++){pts.push(I*100);if(I*100>m)m=I*100;var n=b*S_*I;S_-=n;I+=n-g*I}return{pts:pts,max:m}}
  btn(ligne(z),'Lancer',function(){if(fin)return;fin=true;var p=v.v/100,r=sim(p),Re=R0*(1-p);
    cb.setAttribute('d',L.courbe(function(x){return r.pts[Math.round(x)]},R,0,200,200));
    var bon=Re<=1.0001,trop=p>seuil+.15,f=bon?(trop?.6:1):0;
    o.innerHTML='<span>Chaque malade contamine <b>'+nf(Re,2)+'</b> personne'+(Re>=2?'s':'')+' · pic : '+nf(r.max,1)+' % de malades</span>';
    fini(f,(bon?(trop?'L\'épidémie s\'éteint, mais ':'Bien vu : '):'L\'épidémie se propage. ')+'il suffisait de vacciner 1 − 1/R₀ ≈ <b>'+Math.round(seuil*100)+' %</b> de la population.')},'go');
  return function(){fin=true;return 'Seuil d\'immunité collective : 1 − 1/R₀ ≈ '+Math.round(seuil*100)+' %.'}}});

/* ---------- 8. Frise express (histoire) ---------- */
J.push({id:'frise',t:'Frise express',ico:'⏳',m:['3e-histoire-geo-emc','2nde-histoire-geo'],temps:40,
 d:'Remets les événements dans l\'ordre chronologique.',
 regle:'Touche les quatre événements du plus ancien au plus récent. Chaque événement bien placé rapporte des points.',
 manche:function(z,k,fini){
  var lv=(window.LVL==='2nde')?['antique','medievale','renaissance','gb','lumieres']:(window.LVL==='6e')?['antique']:(window.LVL==='5e')?['medievale','renaissance']:(window.LVL==='4e')?['lumieres','revolution','xix']:(window.LVL==='1re')?['revolution','xix','14-18']:(window.LVL==='tle')?['crise29','paix','espace','dictatures','39-45','resistance','liberation','decolo','gf','europe','ve','actuel']:['14-18','dictatures','39-45','resistance','liberation','decolo','gf','europe','ve','actuel'];
  var D,ev=[];for(var t=0;t<30&&ev.length<4;t++){D=(L.FR||{})[pick(lv)]||[];ev=[];melange(D).forEach(function(e){if(ev.length<4&&ev.every(function(f){return Math.abs(f[0]-e[0])>=.25}))ev.push(e)})}
  var ord=ev.slice().sort(function(a,b){return a[0]-b[0]}),choix=[],fin=false;
  consigne(z,'Du plus ancien au plus récent :');var l=E('div',{cls:'jeu-liste'},z),o=out(z);
  var bs=melange(ev).map(function(e){var b=E('button',{type:'button',cls:'lab-chip jeu-ev'},l,e[2]);b.addEventListener('click',function(){if(fin||b.disabled)return;b.disabled=true;choix.push(e);
    b.insertAdjacentHTML('afterbegin','<i>'+choix.length+'</i>');if(choix.length===4)corrige()});return b});
  btn(ligne(z),'Recommencer',function(){if(fin)return;choix=[];bs.forEach(function(b){b.disabled=false;var i=b.querySelector('i');if(i)i.remove()})});
  function solution(){return ord.map(function(e,i){return (i+1)+'. '+e[1]+' : '+e[2]}).join('<br>')}
  function corrige(){fin=true;var n=0;choix.forEach(function(e,i){if(e===ord[i])n++});o.innerHTML='<span style="text-align:left">'+solution()+'</span>';
    fini(n===4?1:n/4*.6,n===4?'Ordre parfait !':n+' événement'+(n>1?'s':'')+' sur 4 à la bonne place.')}
  return function(){fin=true;o.innerHTML='<span style="text-align:left">'+solution()+'</span>';return 'Voici le bon ordre.'}}});

/* ---------- 9. Binaire flash ---------- */
J.push({id:'binaire',t:'Binaire flash',ico:'💡',m:['3e-technologie','2nde-snt'],temps:30,
 d:'Allume les bons bits pour écrire le nombre en binaire.',
 regle:'Chaque bit allumé ajoute sa valeur : 128, 64, 32, 16, 8, 4, 2, 1. À partir de la 6e manche, le total n\'est plus affiché : à toi de calculer !',
 manche:function(z,k,fini){
  var max=k<3?15:k<6?63:255,n=hasard(k<3?3:16,max),b=[0,0,0,0,0,0,0,0],fin=false,aide=k<5;
  consigne(z,'Écris <b>'+n+'</b> en binaire.');var g=E('div',{cls:'jeu-bits'},z),o=out(z);
  var bt=b.map(function(_,i){var v=128>>i,e=E('button',{type:'button',cls:'jeu-bit'},g,'<b>0</b><small>'+v+'</small>');e.addEventListener('click',function(){if(fin)return;b[i]^=1;maj()});return e});
  function val(){return b.reduce(function(s,x,i){return s+(x?128>>i:0)},0)}
  function maj(){bt.forEach(function(e,i){e.classList.toggle('on',!!b[i]);e.firstChild.textContent=b[i]});o.innerHTML='<span class="big">'+b.join('')+'</span><small>'+(aide?'= '+val()+' en décimal':'total caché')+'</small>'}maj();
  function rep(){return (n>>>0).toString(2).padStart(8,'0')}
  btn(ligne(z),'Valider',function(){if(fin)return;fin=true;var ok=val()===n;fini(ok?1:0,ok?'Exact : '+n+' = '+rep()+'.':n+' s\'écrit '+rep()+' (tu as écrit '+val()+').')},'go');
  return function(){fin=true;return n+' s\'écrit '+rep()+'.'}}});

/* ---------- 10. Mixeur RGB ---------- */
J.push({id:'rgb',t:'Mixeur RGB',ico:'🎨',m:['2nde-snt','3e-technologie'],temps:35,
 d:'Retrouve le code rouge-vert-bleu d\'une couleur.',
 regle:'Un pixel mélange du rouge, du vert et du bleu, chacun de 0 à 255. Rouge + vert = jaune, tout à 255 = blanc, tout à 0 = noir. À partir de la 6e manche, seul le code est donné : imagine la couleur avant de la régler.',
 manche:function(z,k,fini){
  var pas=k<4?[0,128,255]:[0,64,128,192,255],C=[pick(pas),pick(pas),pick(pas)],fin=false,code=k>=5;
  consigne(z,code?'Règle les curseurs sur <b>rgb('+C.join(', ')+')</b>.':'Reproduis la couleur de gauche.');
  var w=E('div',{cls:'jeu-coul'},z),c1=E('div',{},w),c2=E('div',{},w);c1.style.background=code?'repeating-linear-gradient(45deg,var(--lp) 0 8px,transparent 8px 16px)':'rgb('+C+')';
  if(code)c1.innerHTML='<b>?</b>';var st=256/(pas.length-1);
  var V=['Rouge','Vert','Bleu'].map(function(n){return rng(z,n,0,255,pas[1],0,function(v){return v},maj)});
  function maj(){c2.style.background='rgb('+V.map(function(r){return r.v})+')'}maj();
  btn(ligne(z),'Valider',function(){if(fin)return;fin=true;var d=V.reduce(function(s,r,i){return s+Math.abs(r.v-C[i])},0)/765;c1.style.background='rgb('+C+')';c1.innerHTML='';
    fini(d===0?1:Math.max(0,1-d*3),(d===0?'Parfait : ':'La couleur était ')+'rgb('+C.join(', ')+').')},'go');
  return function(){fin=true;c1.style.background='rgb('+C+')';c1.innerHTML='';return 'La couleur était rgb('+C.join(', ')+').'}}});

/* ---------- 11. Routeur (plus court chemin) ---------- */
J.push({id:'routeur',t:'Routeur',ico:'🛰️',m:['2nde-snt','3e-technologie'],temps:40,
 d:'Envoie le paquet de A à F par le chemin le plus rapide.',
 regle:'Chaque liaison indique un temps de transmission en millisecondes. Touche les routeurs un par un, de A jusqu\'à F, pour tracer le chemin le plus rapide.',
 manche:function(z,k,fini){
  var N={A:[30,95],B:[110,30],C:[110,160],D:[210,30],E:[210,160],F:[290,95]},AR=[['A','B'],['A','C'],['B','C'],['B','D'],['C','E'],['B','E'],['C','D'],['D','E'],['D','F'],['E','F']];
  var P={};AR.forEach(function(a){P[a[0]+a[1]]=P[a[1]+a[0]]=hasard(1,9)});
  function voisins(x){return AR.filter(function(a){return a[0]===x||a[1]===x}).map(function(a){return a[0]===x?a[1]:a[0]})}
  var dist={A:0},prec={},vu={},ks=Object.keys(N);for(var t=0;t<6;t++){var u=null;ks.forEach(function(x){if(!vu[x]&&dist[x]!=null&&(u==null||dist[x]<dist[u]))u=x});if(!u)break;vu[u]=1;
    voisins(u).forEach(function(v){var d=dist[u]+P[u+v];if(dist[v]==null||d<dist[v]){dist[v]=d;prec[v]=u}})}
  var best=dist.F,chem=['F'];while(chem[0]!=='A')chem.unshift(prec[chem[0]]);
  consigne(z,'Trace le chemin le plus rapide de <b>A</b> à <b>F</b>.');var s0=svg(z,320,190),o=out(z),path=['A'],fin=false,L1={},Nd={};
  AR.forEach(function(a){var p=N[a[0]],q=N[a[1]];L1[a[0]+a[1]]=L1[a[1]+a[0]]=S('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],cls:'fin'},s0);
    var mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;S('circle',{cx:mx,cy:my,r:9,style:'fill:var(--lp)'},s0);S('text',{x:mx,y:my+4,'text-anchor':'middle',cls:'s'},s0,P[a[0]+a[1]])});
  ks.forEach(function(x){var g=S('g',{style:'cursor:pointer'},s0);Nd[x]=S('circle',{cx:N[x][0],cy:N[x][1],r:15,cls:'f2 pt'},g);S('text',{x:N[x][0],y:N[x][1]+5,'text-anchor':'middle',style:'fill:#fff'},g,x);
    g.addEventListener('click',function(){clic(x)})});
  function cout(){var c=0;for(var i=1;i<path.length;i++)c+=P[path[i-1]+path[i]];return c}
  function maj(){ks.forEach(function(x){Nd[x].setAttribute('class',(path.indexOf(x)>=0?'f1':'f2')+' pt')});for(var k2 in L1)L1[k2].setAttribute('class','fin');
    for(var i=1;i<path.length;i++)L1[path[i-1]+path[i]].setAttribute('class','c1');o.innerHTML='<span>'+path.join(' → ')+'</span><small>'+cout()+' ms</small>'}
  function clic(x){if(fin)return;var d=path[path.length-1];if(path.indexOf(x)>=0||voisins(d).indexOf(x)<0)return;path.push(x);maj();
    if(x==='F'){fin=true;var c=cout();fini(c===best?1:c<=best+2?.5:0,c===best?'Chemin optimal : '+best+' ms.':'Le plus rapide : '+chem.join(' → ')+' en '+best+' ms (toi : '+c+' ms).')}}
  btn(ligne(z),'Recommencer',function(){if(fin)return;path=['A'];maj()});maj();
  return function(){fin=true;return 'Le plus rapide : '+chem.join(' → ')+' en '+best+' ms.'}}});

/* ---------- 12. Scansion (versification) ---------- */
var VS=[['Heureux qui, comme Ulysse, a fait un beau voyage','Du Bellay',12,'Le e de « comme » et d\'« Ulysse » s\'élide devant une voyelle.'],
 ['Demain, dès l\'aube, à l\'heure où blanchit la campagne','Hugo',12,'« aube » et « heure » perdent leur e devant une voyelle.'],
 ['Je suis le Ténébreux, le Veuf, l\'Inconsolé','Nerval',12,''],['Mignonne, allons voir si la rose','Ronsard',8,'Le e de « Mignonne » s\'élide devant « allons ».'],
 ['Le violon frémit comme un cœur qu\'on afflige','Baudelaire',12,'Diérèse : vi-o-lon compte 3 syllabes.'],['Les sanglots longs','Verlaine',4,''],
 ['Il pleure dans mon cœur','Verlaine',6,'Le e de « pleure » se prononce devant une consonne.'],['Sous le pont Mirabeau coule la Seine','Apollinaire',10,''],
 ['Maître Corbeau, sur un arbre perché','La Fontaine',10,'Le e d\'« arbre » se prononce devant une consonne.'],['Tenait en son bec un fromage','La Fontaine',8,''],
 ['La Cigale, ayant chanté','La Fontaine',7,'Le e de « Cigale » s\'élide devant « ayant ».'],['Rodrigue, as-tu du cœur ? Tout autre que mon père','Corneille',12,''],
 ['Ô rage ! ô désespoir ! ô vieillesse ennemie !','Corneille',12,'Les e de « rage » et « vieillesse » s\'élident.'],['Le Poète est semblable au prince des nuées','Baudelaire',12,'Diérèse : nu-ées compte 2 syllabes.'],
 ['Comme je descendais des Fleuves impassibles','Rimbaud',12,''],['Waterloo ! Waterloo ! Waterloo ! morne plaine !','Hugo',12,''],
 ['J\'ai plus de souvenirs que si j\'avais mille ans','Baudelaire',12,''],['Ô temps ! suspends ton vol','Lamartine',6,''],
 ['Le ciel est, par-dessus le toit','Verlaine',8,''],['Je fais souvent ce rêve étrange et pénétrant','Verlaine',12,''],
 ['Oh ! combien de marins, combien de capitaines','Hugo',12,''],['C\'est un trou de verdure où chante une rivière','Rimbaud',12,'Le e de « verdure » et de « chante » s\'élide devant une voyelle.'],
 ['Un soir, t\'en souvient-il ? nous voguions en silence','Lamartine',12,''],['Il pleut doucement sur la ville','Rimbaud (cité par Verlaine)',8,'']];
var NOMV={4:'tétrasyllabe',6:'hexasyllabe',7:'heptasyllabe',8:'octosyllabe',10:'décasyllabe',12:'alexandrin'};
J.push({id:'scansion',t:'Scansion',ico:'🪶',m:['3e-francais','2nde-francais'],temps:25,
 d:'Compte les syllabes du vers : octosyllabe, décasyllabe ou alexandrin ?',
 regle:'Le e muet se prononce devant une consonne, mais s\'élide devant une voyelle et ne compte jamais en fin de vers. Attention aux diérèses (vi-o-lon).',
 manche:function(z,k,fini){
  var v=VS[(window.JEU_TIRAGE=(window.JEU_TIRAGE||melange(VS.map(function(_,i){return i}))))[k%VS.length]],fin=false;
  consigne(z,'Combien de syllabes ?');E('div',{cls:'lab-out'},z,'<span class="big" style="font-style:italic">« '+v[0]+' »</span><small>'+v[1]+'</small>');
  var c=chips(z,[4,6,7,8,10,12].map(function(n){return [n,String(n)]}),-1,function(n){if(fin)return;fin=true;c.sel(n);
    fini(n===v[2]?1:0,(n===v[2]?'Oui : ':'Non : ')+v[2]+' syllabes, un '+NOMV[v[2]]+'.'+(v[3]?' '+v[3]:''))});
  return function(){fin=true;return v[2]+' syllabes, un '+NOMV[v[2]]+'.'}}});

L.JEUX=J;
})(window.LABO);
/* v2.6 : nouveaux modules du Labo (fractions, x² = k, échantillonnage, circuits de lampes, tests d'ions, arc réflexe,
   participe passé, l'heure en langues) et les jeux qui vont avec. */
(function(L){'use strict';
var R=L.SIMS,S=L.S,E=L.E,svg=L.svg,nf=L.nf,rng=L.rng,chips=L.chips,btn=L.btn,out=L.out,ligne=L.ligne,vide=L.vide,hasard=L.hasard;
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function melange(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function pgcd(a,b){return b?pgcd(b,a%b):a}
function frac(n,d){var g=pgcd(n,d);return d/g===1?String(n/g):(n/g)+'/'+(d/g)}
/* une pizza coupée en d parts, n colorées */
function pizza(s,cx,cy,r,n,d,cls){S('circle',{cx:cx,cy:cy,r:r+3,style:'fill:#b98b52'},s);S('circle',{cx:cx,cy:cy,r:r,style:'fill:#f1ece3'},s);
  for(var i=0;i<d;i++){var a0=-Math.PI/2+i*2*Math.PI/d,a1=a0+2*Math.PI/d;
    if(i<n)S('path',{d:'M'+cx+' '+cy+'L'+(cx+r*Math.cos(a0))+' '+(cy+r*Math.sin(a0))+'A'+r+' '+r+' 0 '+(d===1?1:0)+' 1 '+(cx+r*Math.cos(a1))+' '+(cy+r*Math.sin(a1))+'Z',cls:cls||'f1',style:'opacity:.85'},s);
    if(d>1)S('line',{x1:cx,y1:cy,x2:cx+r*Math.cos(a0),y2:cy+r*Math.sin(a0),style:'stroke:#8a6a3f;stroke-width:1.5'},s)}
  if(d===1&&n===1)S('circle',{cx:cx,cy:cy,r:r,cls:cls||'f1',style:'opacity:.85'},s)}

/* ---------- Fractions en parts de pizza ---------- */
R.fractions=function(el){
  var s=svg(el,320,150),o,a,b,c,d,m='c';
  chips(el,[['c','Comparer'],['s','Additionner']],'c',function(v){m=v;maj()});
  a=rng(el,'Pizza 1 : parts mangées',0,12,1,3,null,lim);b=rng(el,'coupée en',1,12,1,4,null,lim);c=rng(el,'Pizza 2 : parts mangées',0,12,1,2,null,lim);d=rng(el,'coupée en',1,12,1,3,null,lim);o=out(el);
  function lim(){if(a.v>b.v)a.set(b.v);if(c.v>d.v)c.set(d.v);maj()}
  function maj(){vide(s);pizza(s,80,72,58,a.v,b.v,'f1');pizza(s,240,72,58,c.v,d.v,'f2');
    var x=a.v/b.v,y=c.v/d.v,den=b.v*d.v/pgcd(b.v,d.v);
    if(m==='c')o.innerHTML='<span class="big"><span class="k1">'+a.v+'/'+b.v+'</span> '+(Math.abs(x-y)<1e-9?'=':x<y?'<':'>')+' <span class="k2">'+c.v+'/'+d.v+'</span></span><small>Même dénominateur '+den+' : '+(a.v*den/b.v)+'/'+den+' et '+(c.v*den/d.v)+'/'+den+'.'+(Math.abs(x-y)<1e-9?' Ce sont deux écritures du même nombre.':'')+'</small>';
    else o.innerHTML='<span class="big"><span class="k1">'+a.v+'/'+b.v+'</span> + <span class="k2">'+c.v+'/'+d.v+'</span> = '+(a.v*den/b.v)+'/'+den+' + '+(c.v*den/d.v)+'/'+den+' = '+frac(a.v*den/b.v+c.v*den/d.v,den)+'</span><small>On met au même dénominateur, puis on ajoute les numérateurs (jamais les dénominateurs !).</small>'}
  maj()};

/* ---------- x² = k ---------- */
R.carre=function(el){
  var s=svg(el,320,240),o,k,m='e';
  chips(el,[['e','x² = k'],['i','x² ≤ k'],['s','x² ≥ k']],'e',function(v){m=v;maj()});k=rng(el,'k',-2,9,.25,4,function(v){return nf(v)},maj);o=out(el);
  function maj(){vide(s);var Rp=L.repere(s,{w:320,h:240,x0:-4,x1:4,y0:-3,y1:10,lx:1,ly:2,m:20}),K=k.v,r=K>=0?Math.sqrt(K):null;
    if(m!=='e'&&r!==null){if(m==='i')S('rect',{x:Rp.X(-r),y:Rp.Y(10),width:Rp.X(r)-Rp.X(-r),height:Rp.Y(-3)-Rp.Y(10),cls:'f4',style:'opacity:.15'},s);
      else{S('rect',{x:Rp.X(-4),y:Rp.Y(10),width:Rp.X(-r)-Rp.X(-4),height:Rp.Y(-3)-Rp.Y(10),cls:'f4',style:'opacity:.15'},s);S('rect',{x:Rp.X(r),y:Rp.Y(10),width:Rp.X(4)-Rp.X(r),height:Rp.Y(-3)-Rp.Y(10),cls:'f4',style:'opacity:.15'},s)}}
    S('path',{d:L.courbe(function(x){return x*x},Rp,-4,4),cls:'c1'},s);S('line',{x1:Rp.X(-4),x2:Rp.X(4),y1:Rp.Y(K),y2:Rp.Y(K),cls:'c2'},s);
    if(r!==null)(r?[-r,r]:[0]).forEach(function(x){S('line',{x1:Rp.X(x),x2:Rp.X(x),y1:Rp.Y(K),y2:Rp.Y(0),cls:'g',style:'stroke-dasharray:3 3;opacity:1'},s);S('circle',{cx:Rp.X(x),cy:Rp.Y(K),r:5,cls:'f3 pt'},s)});
    var rs=r===null?'':(Math.abs(r-Math.round(r))<1e-9?nf(r):'√'+nf(K)),t;
    if(m==='e')t=K<0?'Aucune solution : un carré n\'est jamais négatif.':K===0?'Une seule solution : x = 0.':'Deux solutions : x = −'+rs+' ou x = '+rs+'.';
    else if(m==='i')t=K<0?'Aucune solution.':K===0?'Seule solution : x = 0.':'S = [−'+rs+' ; '+rs+'] : la parabole est sous la droite.';
    else t=K<=0?'Tous les réels sont solutions.':'S = ]−∞ ; −'+rs+'] ∪ ['+rs+' ; +∞[ : la parabole est au-dessus de la droite.';
    o.innerHTML='<span class="big">'+(m==='e'?'x² = ':m==='i'?'x² ≤ ':'x² ≥ ')+nf(K)+'</span><small>'+t+'</small>'}
  maj()};

/* ---------- Échantillonnage ---------- */
R.echantillon=function(el){
  var s=svg(el,320,190),o,p,n=100,F=[];
  p=rng(el,'Proportion p',0.1,0.9,0.05,0.5,function(v){return nf(v,2)},function(){F=[];maj()});
  chips(el,[[25,'n = 25'],[100,'n = 100'],[400,'n = 400'],[1000,'n = 1 000']],100,function(v){n=v;F=[];maj()});
  var r=ligne(el);btn(r,'1 échantillon',function(){tire(1)},'go');btn(r,'+ 50 échantillons',function(){tire(50)});btn(r,'Effacer',function(){F=[];maj()});o=out(el);
  function tire(k){for(var j=0;j<k;j++){var c=0;for(var i=0;i<n;i++)if(Math.random()<p.v)c++;F.push(c/n)}if(F.length>300)F=F.slice(-300);maj()}
  function maj(){vide(s);var e=1/Math.sqrt(n),X=function(f){return 20+f*280};
    S('rect',{x:X(Math.max(0,p.v-e)),y:20,width:X(Math.min(1,p.v+e))-X(Math.max(0,p.v-e)),height:140,cls:'f4',style:'opacity:.18'},s);
    S('line',{x1:X(p.v),x2:X(p.v),y1:16,y2:164,cls:'c1'},s);S('line',{x1:20,x2:300,y1:164,y2:164,cls:'ax'},s);
    for(var t=0;t<=10;t++){S('line',{x1:X(t/10),x2:X(t/10),y1:164,y2:168,cls:'ax'},s);if(t%2===0)S('text',{x:X(t/10),y:182,'text-anchor':'middle',cls:'s'},s,nf(t/10))}
    var dans=0;F.forEach(function(f,i){var ok=Math.abs(f-p.v)<=e;if(ok)dans++;S('circle',{cx:X(f),cy:156-(i%46)*3,r:2.6,cls:ok?'f2':'f3'},s)});
    o.innerHTML='<span>Intervalle de fluctuation : [p − 1/√n ; p + 1/√n] = [<b>'+nf(Math.max(0,p.v-e),3)+'</b> ; <b>'+nf(Math.min(1,p.v+e),3)+'</b>]</span><small>'+(F.length?F.length+' échantillon'+(F.length>1?'s':'')+' : '+Math.round(dans/F.length*100)+' % dans l\'intervalle (on s\'attend à environ 95 %). ':'Tire des échantillons. ')+'Plus n est grand, plus les fréquences se resserrent autour de p.</small>'}
  maj()};

/* ---------- Circuits : série ou dérivation ---------- */
R.lampes=function(el){
  var s=svg(el,320,190),o,m='s',on=[true,true];
  chips(el,[['s','En série'],['d','En dérivation']],'s',function(v){m=v;maj()});
  var r=ligne(el);[0,1].forEach(function(i){btn(r,'Dévisser / revisser L'+(i+1),function(){on[i]=!on[i];maj()})});o=out(el);
  function lampe(x,y,lum,ok){if(lum>0)S('circle',{cx:x,cy:y,r:10+18*lum,style:'fill:#ffd84a;opacity:'+(.25+.5*lum)},s);
    S('circle',{cx:x,cy:y,r:12,style:'fill:'+(lum>0?'#ffe680':'var(--lp)')+';stroke:var(--lt);stroke-width:1.5'},s);
    S('path',{d:'M'+(x-8)+' '+(y-8)+'L'+(x+8)+' '+(y+8)+'M'+(x+8)+' '+(y-8)+'L'+(x-8)+' '+(y+8),cls:'fin'},s);if(!ok)S('text',{x:x,y:y-18,'text-anchor':'middle',cls:'s'},s,'dévissée')}
  function maj(){vide(s);var U=6,Rl=12,l1,l2,I;
    S('rect',{x:24,y:80,width:14,height:34,cls:'f2'},s);S('text',{x:31,y:132,'text-anchor':'middle',cls:'s'},s,'6 V');
    if(m==='s'){S('path',{d:'M31 80 V30 H290 V160 H31 V114',cls:'fin'},s);var ok=on[0]&&on[1];I=ok?U/(2*Rl):0;l1=l2=ok?.5:0;
      if(on[0])lampe(120,30,l1,true);else lampe(120,30,0,false);if(on[1])lampe(220,30,l2,true);else lampe(220,30,0,false);
      o.innerHTML='<span>'+(ok?'Chaque lampe reçoit 3 V : elles brillent moins. I = <b>'+nf(I,2)+' A</b> partout.':'Le circuit est ouvert : <b>plus rien ne brille</b>, I = 0 A.')+'</span><small>En série, il n\'y a qu\'une boucle : le courant traverse tous les dipôles, et les tensions s\'additionnent (U = U₁ + U₂).</small>'}
    else{S('path',{d:'M31 80 V30 H290 V160 H31 V114 M120 30 V160 M220 30 V160',cls:'fin'},s);var i1=on[0]?U/Rl:0,i2=on[1]?U/Rl:0;
      S('rect',{x:110,y:85,width:20,height:20,style:'fill:var(--lp)'},s);S('rect',{x:210,y:85,width:20,height:20,style:'fill:var(--lp)'},s);
      lampe(120,95,on[0]?1:0,on[0]);lampe(220,95,on[1]?1:0,on[1]);
      o.innerHTML='<span>Chaque lampe reçoit les 6 V : elles brillent normalement. I = I₁ + I₂ = '+nf(i1,1)+' + '+nf(i2,1)+' = <b>'+nf(i1+i2,1)+' A</b>.</span><small>En dérivation, chaque branche est indépendante : dévisser une lampe n\'éteint pas l\'autre (comme dans une maison).</small>'}}
  maj()};

/* ---------- Tests caractéristiques des ions ---------- */
var IONS=[['Cu²⁺','ion cuivre II','soude','bleu','#3a7bd5'],['Fe²⁺','ion fer II','soude','vert','#5a8f3a'],['Fe³⁺','ion fer III','soude','rouille','#b5561d'],
  ['Zn²⁺','ion zinc','soude','blanc','#f4f4f4'],['Cl⁻','ion chlorure','nitrate d\'argent','blanc qui noircit à la lumière','#ececec']];
R.tests=function(el){
  var s=svg(el,320,170),o,i=0,re='soude';
  chips(el,IONS.map(function(x,k){return [k,x[0]]}),0,function(k){i=k;maj(false)});chips(el,[['soude','+ soude'],['nitrate d\'argent','+ nitrate d\'argent']],'soude',function(v){re=v;maj(false)});
  btn(ligne(el),'Verser quelques gouttes',function(){maj(true)},'go');o=out(el);
  function maj(verse){vide(s);var I=IONS[i],pr=verse&&I[2]===re;
    S('path',{d:'M130 20 V140 A30 30 0 0 0 190 140 V20',cls:'fin'},s);S('path',{d:'M132 70 V140 A28 28 0 0 0 188 140 V70 Z',style:'fill:#cfe6ff;opacity:.6'},s);
    if(pr)for(var k=0;k<26;k++)S('circle',{cx:140+Math.random()*40,cy:120+Math.random()*44-(k%5)*3,r:3+Math.random()*3,style:'fill:'+I[4]+';stroke:#888;stroke-width:.4'},s);
    if(verse){S('path',{d:'M160 2 V18',cls:'c2'},s);S('circle',{cx:160,cy:40,r:3,cls:'f2'},s)}
    S('text',{x:230,y:110,cls:'s'},s,'solution de '+I[0]);
    o.innerHTML=!verse?'<span>Choisis l\'ion, le réactif, puis verse.</span><small>Un précipité est un solide qui apparaît dans la solution.</small>':pr?'<span class="big">Précipité '+I[3]+'</span><small>Il révèle l\''+I[1]+' '+I[0]+'.</small>':'<span>Rien ne se passe.</span><small>L\''+I[1]+' se teste avec '+(I[2]==='soude'?'la soude (hydroxyde de sodium)':'le nitrate d\'argent')+'.</small>'}
  maj(false)};

/* ---------- Arc réflexe ---------- */
R.reflexe=function(el){
  var s=svg(el,320,190),o,v,P=[[40,165],[150,125],[245,80],[245,50],[150,62],[62,96]],ab=null;
  v=rng(el,'Vitesse de l\'influx',1,100,1,50,function(x){return x+' m/s'},function(){maj(0)});
  btn(ligne(el),'Piquer le doigt',function(){if(ab)ab.stop();var T=dur();ab=L.anim(s,function(t){var f=Math.min(1,t/Math.max(.8,T*4));maj(f);if(f>=1)ab.stop()})},'go');o=out(el);
  function dur(){return 1.6/v.v+0.002}
  function pl(a){return 'M'+a.map(function(p){return p.join(' ')}).join(' L')}
  function maj(f){vide(s);
    S('rect',{x:232,y:28,width:56,height:76,rx:14,cls:'f4',style:'opacity:.35'},s);S('text',{x:260,y:120,'text-anchor':'middle',cls:'s'},s,'moelle épinière');
    S('ellipse',{cx:46,cy:100,rx:24,ry:12,cls:'f3',style:'opacity:.45'},s);S('text',{x:46,y:80,'text-anchor':'middle',cls:'s'},s,'muscle');
    S('path',{d:pl(P.slice(0,3)),cls:'c2'},s);S('path',{d:pl(P.slice(3)),cls:'c3'},s);S('circle',{cx:40,cy:165,r:6,cls:'f2'},s);
    S('text',{x:50,y:182,cls:'s'},s,'récepteur (peau)');S('text',{x:150,y:150,cls:'s'},s,'nerf sensitif');S('text',{x:120,y:50,cls:'s'},s,'nerf moteur');
    if(f>0){var tot=P.length-1,x=f*tot,k=Math.min(tot-1,Math.floor(x)),u=x-k,a=P[k],b=P[k+1];
      S('circle',{cx:a[0]+(b[0]-a[0])*u,cy:a[1]+(b[1]-a[1])*u,r:7,style:'fill:#ffd84a;stroke:var(--lt)'},s)}
    o.innerHTML='<span>Trajet ≈ 1,6 m à '+v.v+' m/s : <b>'+nf(dur()*1000,0)+' ms</b> avant que le muscle se contracte.</span><small>Récepteur → nerf sensitif → moelle épinière (centre nerveux) → nerf moteur → muscle. Le réflexe ne passe pas par le cerveau : c\'est pour ça qu\'il est si rapide.</small>'}
  maj(0)};

/* ---------- Participe passé ---------- */
R.participe=function(el){
  var aux='avoir',cod='avant',g='fp',o;
  var G={ms:['masculin singulier',''],fs:['féminin singulier','e'],mp:['masculin pluriel','s'],fp:['féminin pluriel','es']};
  chips(el,[['etre','Auxiliaire être'],['avoir','Auxiliaire avoir']],aux,function(v){aux=v;maj()});
  chips(el,[['avant','COD placé avant'],['apres','COD placé après'],['aucun','Pas de COD']],cod,function(v){cod=v;maj()});
  chips(el,Object.keys(G).map(function(k){return [k,G[k][0]]}),g,function(v){g=v;maj()});o=out(el);
  function maj(){var accord,qui,ex;
    if(aux==='etre'){accord=true;qui='le sujet';ex={ms:'Il est parti.',fs:'Elle est partie.',mp:'Ils sont partis.',fp:'Elles sont parties.'}[g]}
    else if(cod==='avant'){accord=true;qui='le COD placé avant';ex={ms:'Ce livre, je l\'ai lu.',fs:'La lettre que j\'ai écrite.',mp:'Les films que j\'ai vus.',fp:'Les pommes qu\'il a mangées.'}[g]}
    else{accord=false;qui='';ex=cod==='apres'?'Elle a mangé des pommes.':'Elles ont mangé.'}
    o.innerHTML='<span class="big">'+(accord?'Accord avec '+qui+' : -'+(G[g][1]||'∅'):'Pas d\'accord')+'</span><small>'+ex+(aux==='etre'?' Avec être, on accorde avec le sujet (sauf verbes pronominaux suivis d\'un COD).':aux==='avoir'&&!accord?' Avec avoir, pas d\'accord si le COD est après le verbe ou s\'il n\'y en a pas.':' Avec avoir, on accorde avec le COD seulement s\'il est placé avant le verbe (que, l\', les…).')+'</small>'}
  maj()};

/* ---------- L'heure en langues ---------- */
var NB={en:['twelve','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'],
  es:['doce','una','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce'],
  de:['zwölf','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf'],
  it:['dodici','una','due','tre','quattro','cinque','sei','sette','otto','nove','dieci','undici','dodici']};
var MN={en:{5:'five',10:'ten',20:'twenty',25:'twenty-five'},es:{5:'cinco',10:'diez',20:'veinte',25:'veinticinco'},de:{5:'fünf',10:'zehn',20:'zwanzig'},it:{5:'cinque',10:'dieci',20:'venti',25:'venticinque'}};
function hh(h){return ((h-1)%12+12)%12+1}
function heure(l,h,m){var n=NB[l],H=hh(h),H1=hh(h+1),r=60-m;
  if(l==='en'){if(!m)return 'It\'s '+n[H]+' o\'clock.';if(m===15)return 'It\'s a quarter past '+n[H]+'.';if(m===30)return 'It\'s half past '+n[H]+'.';if(m===45)return 'It\'s a quarter to '+n[H1]+'.';
    return m<30?'It\'s '+MN.en[m]+' past '+n[H]+'.':'It\'s '+MN.en[r]+' to '+n[H1]+'.'}
  if(l==='es'){var b=function(x){return x===1?'Es la una':'Son las '+n[x]};if(!m)return b(H)+' en punto.';
    if(m<=30)return b(H)+' y '+(m===15?'cuarto':m===30?'media':MN.es[m])+'.';return b(H1)+' menos '+(r===15?'cuarto':MN.es[r])+'.'}
  if(l==='de'){var z=function(x){return x===1?'eins':n[x]};if(!m)return 'Es ist '+(H===1?'ein':n[H])+' Uhr.';if(m===15)return 'Es ist Viertel nach '+z(H)+'.';if(m===30)return 'Es ist halb '+z(H1)+'.';
    if(m===45)return 'Es ist Viertel vor '+z(H1)+'.';if(m===25)return 'Es ist fünf vor halb '+z(H1)+'.';if(m===35)return 'Es ist fünf nach halb '+z(H1)+'.';
    return m<30?'Es ist '+MN.de[m]+' nach '+z(H)+'.':'Es ist '+MN.de[r]+' vor '+z(H1)+'.'}
  var c=function(x){return x===1?'È l\'una':'Sono le '+n[x]};if(!m)return c(H)+' in punto.';
  if(m<=30)return c(H)+' e '+(m===15?'un quarto':m===30?'mezza':MN.it[m])+'.';return c(H1)+' meno '+(r===15?'un quarto':MN.it[r])+'.'}
function horloge(s,h,m){var cx=80,cy=80;S('circle',{cx:cx,cy:cy,r:66,style:'fill:var(--lp);stroke:var(--lt);stroke-width:3'},s);
  for(var i=1;i<=12;i++){var a=i*Math.PI/6;S('text',{x:cx+52*Math.sin(a),y:cy-52*Math.cos(a)+4,'text-anchor':'middle',cls:'s'},s,i)}
  var am=m*Math.PI/30,ah=(h%12+m/60)*Math.PI/6;S('line',{x1:cx,y1:cy,x2:cx+30*Math.sin(ah),y2:cy-30*Math.cos(ah),cls:'c1',style:'stroke-width:5'},s);
  S('line',{x1:cx,y1:cy,x2:cx+48*Math.sin(am),y2:cy-48*Math.cos(am),cls:'c2'},s);S('circle',{cx:cx,cy:cy,r:4,style:'fill:var(--lt)'},s)}
var MINS={en:[0,5,10,15,20,25,30,35,40,45,50,55],es:[0,5,10,15,20,25,30,35,40,45,50,55],de:[0,5,10,15,20,25,30,35,40,45,50,55],it:[0,5,10,15,20,25,30,35,40,45,50,55]};
R.heure=function(el,d){
  var l=d.v||'en',s=svg(el,320,160),o,h,m;
  h=rng(el,'Heure',1,12,1,3,null,maj);m=rng(el,'Minutes',0,55,5,30,function(v){return (v<10?'0':'')+v},maj);o=out(el);
  function maj(){vide(s);horloge(s,h.v,m.v);S('text',{x:240,y:84,'text-anchor':'middle',cls:'b',style:'font-size:28px'},s,h.v+':'+(m.v<10?'0':'')+m.v);
    o.innerHTML='<span class="big">'+heure(l,h.v,m.v)+'</span><small>'+({en:'Jusqu\'à la demie : « past » + l\'heure ; après : « to » + l\'heure suivante.',es:'Jusqu\'à la demie : « y » ; après : « menos » + l\'heure suivante. « Es la una » mais « son las dos ».',
      de:'Attention : « halb vier » veut dire 3 h 30 (la moitié avant quatre heures) !',it:'Jusqu\'à la demie : « e » ; après : « meno » + l\'heure suivante. « È l\'una » mais « sono le due ».'})[l]+'</small>'}
  maj()};

/* =================== jeux associés =================== */
var J=L.JEUX||(L.JEUX=[]);
function consigne(z,h){return E('div',{cls:'jeu-q'},z,h)}
function qcm(z,opts,bon,fini,expl){var fin=false,c=chips(z,opts.map(function(x,i){return [i,x]}),-1,function(i){if(fin)return;fin=true;c.sel(i);
    [].forEach.call(c.el.children,function(b,k){if(k===bon)b.classList.add('bon');else if(k===i)b.classList.add('faux')});fini(i===bon?1:0,expl(i===bon))});
  c.el.classList.add('jeu-qcm');return function(){fin=true;c.el.children[bon].classList.add('bon');return expl(false)}}

J.push({id:'pizza',t:'Pizzeria des fractions',ico:'🍕',m:['3e-maths','2nde-maths'],temps:30,
 d:'Lis, compare et additionne des fractions… en parts de pizza.',
 regle:'Aux premières manches, trouve la fraction de pizza colorée (pense à simplifier !). Ensuite, additionne deux pizzas : même dénominateur d\'abord, puis on ajoute les numérateurs.',
 manche:function(z,k,fini){
  var s;if(k<4){var d=pick([2,3,4,6,8,10,12]),n=hasard(1,d-1),bon=frac(n,d);
    consigne(z,'Quelle fraction de la pizza est colorée ?');s=svg(z,320,150);pizza(s,160,75,66,n,d,'f1');
    var p=[bon,n+'/'+(d+n)===bon?(n+1)+'/'+d:n+'/'+(d+n),(d-n)+'/'+d,frac(n+(n<d-1?1:-1),d)].filter(function(x,i,a){return a.indexOf(x)===i});
    while(p.length<4)p.push(frac(hasard(1,d-1),d)+'');p=p.filter(function(x,i,a){return a.indexOf(x)===i});while(p.length<4)p.push((p.length+1)+'/'+(d+3));
    p=melange(p);return qcm(z,p,p.indexOf(bon),fini,function(ok){return (ok?'Oui : ':'C\'était ')+n+'/'+d+(bon!==n+'/'+d?' = '+bon+' (on simplifie par '+pgcd(n,d)+')':'')+'.'})}
  var b=pick([2,3,4,6]),d2=pick([2,3,4,6].filter(function(x){return x!==b||k>6})),a=hasard(1,b-1),c=hasard(1,d2-1),den=b*d2/pgcd(b,d2),num=a*den/b+c*den/d2,bon2=frac(num,den);
  consigne(z,'Combien font <b>'+a+'/'+b+' + '+c+'/'+d2+'</b> de pizza ?');s=svg(z,320,150);pizza(s,80,75,62,a,b,'f1');pizza(s,240,75,62,c,d2,'f2');S('text',{x:160,y:82,'text-anchor':'middle',cls:'b',style:'font-size:22px'},s,'+');
  var q=[bon2,(a+c)+'/'+(b+d2),frac(a*c,b*d2),frac(num+1,den)].filter(function(x,i,arr){return arr.indexOf(x)===i});while(q.length<4)q.push(frac(num+q.length,den));
  q=melange(q);return qcm(z,q,q.indexOf(bon2),fini,function(ok){return (ok?'Exact : ':'Réponse : ')+a+'/'+b+' + '+c+'/'+d2+' = '+(a*den/b)+'/'+den+' + '+(c*den/d2)+'/'+den+' = '+bon2+'. On n\'ajoute jamais les dénominateurs.'})}});

J.push({id:'chimiste',t:'Détective chimiste',ico:'⚗️',m:['3e-physique-chimie','2nde-physique-chimie'],temps:25,
 d:'Identifie l\'ion grâce au précipité.',
 regle:'Soude : précipité bleu = Cu²⁺, vert = Fe²⁺, rouille = Fe³⁺, blanc = Zn²⁺. Nitrate d\'argent : précipité blanc qui noircit à la lumière = Cl⁻. Une manche sur deux, on te donne l\'ion et tu choisis le résultat.',
 manche:function(z,k,fini){var I=pick(IONS),s;
  if(k%2===0){consigne(z,'On ajoute <b>'+I[2]+'</b> : il se forme un précipité <b>'+I[3]+'</b>. Quel ion ?');s=svg(z,320,110);
    S('path',{d:'M140 10 V80 A20 20 0 0 0 180 80 V10',cls:'fin'},s);for(var i=0;i<20;i++)S('circle',{cx:146+Math.random()*28,cy:78+Math.random()*18,r:3,style:'fill:'+I[4]+';stroke:#888;stroke-width:.4'},s);
    var p=melange(IONS.map(function(x){return x[0]})).slice(0,4);if(p.indexOf(I[0])<0)p[0]=I[0];p=melange(p);
    return qcm(z,p,p.indexOf(I[0]),fini,function(ok){return (ok?'Bien vu : ':'C\'était ')+I[1]+' '+I[0]+'.'})}
  consigne(z,'Que donne le test de l\'<b>'+I[1]+' '+I[0]+'</b> ?');
  var o=IONS.map(function(x){return x[2]+' → '+x[3]});o=[o[IONS.indexOf(I)]].concat(melange(o.filter(function(_,j){return j!==IONS.indexOf(I)})).slice(0,3));var bon=o[0];o=melange(o);
  return qcm(z,o,o.indexOf(bon),fini,function(ok){return (ok?'Exact : ':'Réponse : ')+bon+'.'})}});

J.push({id:'reflexes',t:'Réflexes',ico:'⚡',m:['3e-svt','2nde-svt'],temps:8,
 d:'Touche l\'écran dès qu\'il devient vert : mesure ton temps de réaction.',
 regle:'Attends que la zone devienne verte, puis touche-la le plus vite possible. Si tu touches trop tôt, la manche est perdue. Ton temps de réaction est plus long qu\'un réflexe : ton cerveau doit décider !',
 manche:function(z,k,fini){var t0=0,fin=false,zone=E('button',{type:'button',cls:'jeu-reflexe'},z,'Attends le vert…'),T=setTimeout(function(){if(!fin){t0=performance.now();zone.classList.add('go');zone.textContent='Touche !'}},1200+Math.random()*2500);
  zone.addEventListener('pointerdown',function(){if(fin)return;fin=true;clearTimeout(T);if(!t0){zone.classList.add('tot');zone.textContent='Trop tôt !';fini(0,'Il fallait attendre le vert.');return}
    var ms=Math.round(performance.now()-t0);zone.textContent=ms+' ms';fini(Math.max(0,Math.min(1,(650-ms)/400)),'Temps de réaction : <b>'+ms+' ms</b>. Œil → nerf optique → cerveau (décision) → moelle épinière → nerf moteur → muscle. Un réflexe médullaire, sans le cerveau, ne prend que 30 à 50 ms.')});
  return function(){fin=true;clearTimeout(T);return ''}}});

var PP=[['Les lettres que j\'ai ___ sont parties ce matin.','écrit',3,'COD « que » (= les lettres) placé avant avoir : féminin pluriel.'],
 ['Elles sont ___ hier soir.','arrivé',3,'Avec être, accord avec le sujet « elles ».'],['Nous avons ___ nos devoirs.','fini',0,'Avec avoir et le COD après le verbe : pas d\'accord.'],
 ['La pomme qu\'il a ___ était verte.','mangé',1,'COD « qu\' » (= la pomme) placé avant : féminin singulier.'],['Ils se sont ___ les mains.','lavé',0,'Le COD « les mains » est après le verbe : pas d\'accord.'],
 ['Ce matin, Léa s\'est ___ tôt.','levé',1,'Verbe pronominal sans autre COD : accord avec le sujet.'],['Les fleurs que tu as ___ sont fanées.','cueilli',3,'COD « que » (= les fleurs) avant avoir.'],
 ['Mes amies sont ___ au cinéma.','allé',3,'Avec être, accord avec « mes amies ».'],['Les enfants ont ___ toute la journée.','joué',0,'Avoir, pas de COD : pas d\'accord.'],
 ['Cette histoire, je l\'ai ___ deux fois.','lu',1,'COD « l\' » (= cette histoire) placé avant : féminin singulier.'],['Les voitures ont été ___ hier.','réparé',3,'Voix passive (être) : accord avec le sujet.'],
 ['Elles se sont ___ tous les soirs.','téléphoné',0,'On téléphone À quelqu\'un : « se » n\'est pas COD, donc pas d\'accord.'],['La maison qu\'ils ont ___ est grande.','acheté',1,'COD « qu\' » (= la maison) placé avant.'],
 ['Paul et moi, nous nous sommes ___ dans le parc.','promené',2,'Pronominal, accord avec le sujet « nous » (Paul et moi : masculin pluriel).'],['Les gâteaux que vous avez ___ étaient délicieux.','fait',2,'COD « que » (= les gâteaux) placé avant.'],
 ['Elle a ___ une lettre.','reçu',0,'COD « une lettre » après le verbe : pas d\'accord.'],['Marie et Léa sont ___ me voir.','venu',3,'Avec être, accord avec le sujet.'],
 ['Les livres, je les ai ___ sur l\'étagère.','rangé',2,'COD « les » (= les livres) placé avant.'],['Elles se sont ___ des cadeaux.','offert',0,'Le COD « des cadeaux » est après le verbe : pas d\'accord.'],
 ['La porte a été ___ par le vent.','ouvert',1,'Voix passive : accord avec « la porte ».'],['Les heures que j\'ai ___ à lire sont passées vite.','passé',3,'COD « que » (= les heures) placé avant.'],
 ['Les élèves sont ___ en avance.','parti',2,'Avec être, accord avec « les élèves ».'],['Ma sœur a ___ ses clés.','perdu',0,'COD après le verbe : pas d\'accord.'],['Ces chansons, il les a ___ cent fois.','chanté',3,'COD « les » (= ces chansons) placé avant.']];
J.push({id:'accords',t:'Accords express',ico:'✍️',m:['3e-francais','2nde-francais'],temps:20,
 d:'Accorde le participe passé : -é, -ée, -és ou -ées ?',
 regle:'Avec être : accord avec le sujet. Avec avoir : accord avec le COD seulement s\'il est placé avant le verbe. Sinon, pas d\'accord.',
 manche:function(z,k,fini){var T=window.JEU_PP=(k===0||!window.JEU_PP)?melange(PP):window.JEU_PP,p=T[k%T.length],f=[p[1],p[1]+'e',p[1]+'s',p[1]+'es'];
  consigne(z,'Complète :');E('div',{cls:'lab-out'},z,'<span class="big">'+p[0].replace('___','<u>……</u>')+'</span>');
  return qcm(z,f,p[2],fini,function(ok){return (ok?'Oui : ':'Il fallait « '+f[p[2]]+' ». ')+p[3]})}});

[['en','3e-anglais','2nde-anglais','What time is it?'],['es','3e-espagnol','2nde-espagnol','¿Qué hora es?'],['de','3e-allemand','2nde-allemand','Wie spät ist es?'],['it','3e-italien','2nde-italien','Che ore sono?']].forEach(function(x){
 J.push({id:'heure-'+x[0],t:x[3],ico:'🕒',m:[x[1],x[2]],temps:20,
  d:'Lis l\'horloge et choisis la bonne phrase.',
  regle:'Regarde la petite aiguille (les heures) et la grande (les minutes), puis choisis la bonne façon de dire l\'heure. Attention aux pièges de la demie et du « moins ».',
  manche:function(z,k,fini){var h=hasard(1,12),m=pick(MINS[x[0]]),s;consigne(z,x[3]);s=svg(z,320,160);horloge(s,h,m);
   if(k<3)S('text',{x:240,y:84,'text-anchor':'middle',cls:'b',style:'font-size:28px'},s,h+':'+(m<10?'0':'')+m);
   var bon=heure(x[0],h,m),o=[bon];
   [[h+1,m],[h,m===30?0:30],[h-1,m],[h,(m+30)%60],[h,60-m===60?15:60-m],[h+1,60-m===60?45:60-m]].forEach(function(t){var p=heure(x[0],t[0],t[1]);if(o.indexOf(p)<0&&o.length<4)o.push(p)});
   o=melange(o);return qcm(z,o,o.indexOf(bon),fini,function(ok){return (ok?'Oui : ':'Il est '+h+' h '+(m<10?'0':'')+m+' : ')+bon})}})});
})(window.LABO);
/* LABO : quelles pages ajouter à quels chapitres. [chapitre (nom ou partie du nom), simulateur, titre, consigne, variante] */
window.LABO_PAGES={
'3e-maths':[
 ['Planète Prime','fractions','Le labo : fractions en parts de pizza','Compare deux fractions, puis additionne-les.'],
 ['Planète Signes','signe','Le labo : le signe d\'une puissance','Change la base et l\'exposant : quand le résultat est-il négatif ?'],
 ['Planète Miroir','expneg','Le labo : l\'exposant négatif','Fais passer l\'exposant sous zéro et regarde la part qui reste.'],
 ['Planète Science','notsci','Le labo : du noyau d\'atome à la galaxie','Parcours les tailles de l\'Univers en notation scientifique.'],
 ['Planète Racine','racine','Le labo : le côté d\'un carré','Choisis l\'aire du carré : son côté est la racine carrée.'],
 ['Planète Prime','crible','Le labo : le crible d\'Ératosthène','Barre les multiples pour faire apparaître les nombres premiers. Touche un nombre pour le décomposer.'],
 ['Planète Distrib','distrib','Le labo : développer, c\'est découper','Le grand rectangle et les petits ont la même aire.'],
 ['Planète Facto','identite','Le labo : l\'identité remarquable en image','Pourquoi (a + b)² n\'est pas égal à a² + b² ?'],
 ['Planète Équation','balance','Le labo : la balance','Fais la même chose des deux côtés pour isoler x.'],
 ['Planète Stat','stats','Le labo : moyenne et médiane','Modifie les notes et compare moyenne et médiane.'],
 ['Planète Hasard','des','Le labo : lancer des dés','Lance des centaines de dés : la fréquence se rapproche de la probabilité.'],
 ['Planète Pourcent','pourcent','Le labo : le coefficient multiplicateur','Augmenter ou baisser d\'un pourcentage, c\'est multiplier.'],
 ['Planète Fonction','fonction','Le labo : image et antécédents','Lis une image, puis cherche des antécédents sur la courbe.'],
 ['Planète Droite','affine','Le labo : la droite y = ax + b','Bouge a et b : que fait chacun à la droite ?'],
 ['Planète Pythagore','pythagore','Le labo : les carrés de Pythagore','Les deux petits carrés ont toujours la même aire totale que le grand.'],
 ['Planète Thalès','thales','Le labo : glisser une parallèle','Déplace M : les rapports restent égaux.'],
 ['Planète Trigo','trigo','Le labo : cosinus et sinus','Change l\'angle et regarde les côtés du triangle.'],
 ['Planète Transfo','transfo','Le labo : transformer une figure','Teste les cinq transformations sur le drapeau.'],
 ['Planète Vitesse','vitesse','Le labo : distance, vitesse, durée','d = v × t, avec les bonnes unités.'],
 ['Planète Volume','volume','Le labo : volumes des solides','Change les dimensions et compare les formules.'],
 ['Planète Zoom','zoom','Le labo : agrandir et réduire','Longueurs × k, aires × k², volumes × k³.'],
 ['Planète Scratch','tortue','Le labo : la tortue','Règle la boucle et regarde la figure se dessiner.']],
'2nde-maths':[
 ['Équations','carre','Le labo : x² = k','Déplace la droite y = k : combien de solutions ?'],
 ['Probabilités','echantillon','Le labo : l\'échantillonnage','Tire des échantillons : leurs fréquences fluctuent autour de p.'],
 ['Arithmétique','crible','Le labo : le crible d\'Ératosthène','Barre les multiples ; touche un nombre pour le décomposer en facteurs premiers.'],
 ['Valeur absolue','valabs','Le labo : la distance sur la droite','|a − b| est la distance entre a et b.'],
 ['Puissances et racines','racine','Le labo : la racine carrée','La racine carrée de l\'aire donne le côté du carré.'],
 ['Identités remarquables','identite','Le labo : (a + b)² en image','Le carré se découpe en a², b² et deux rectangles ab.'],
 ['Équations','balance','Le labo : la balance','Fais la même chose des deux côtés pour isoler x.'],
 ['Tableaux de signes','signes','Le labo : tableau de signes en direct','Déplace les valeurs d\'annulation et regarde le tableau se construire.'],
 ['Vecteurs','vecteurs','Le labo : additionner des vecteurs','On met v au bout de u : relation de Chasles.'],
 ['Coordonnées','coord','Le labo : milieu et distance','Fais glisser A et B.'],
 ['Colinéarité','vecteurs','Le labo : le déterminant','Rends u et v colinéaires : le déterminant s\'annule.'],
 ['Droites du plan','affine','Le labo : pente et ordonnée à l\'origine','Bouge a et b et observe la droite.'],
 ['Systèmes','systeme','Le labo : deux droites, un système','La solution est le point d\'intersection.'],
 ['Fonctions : les bases','fonction','Le labo : image et antécédents','Lis une image, puis cherche des antécédents.'],
 ['Fonctions de référence','reference','Le labo : les fonctions de référence','Compare les courbes et leurs variations.'],
 ['Variations','reference','Le labo : lire des variations','Suis le point sur la courbe : monte-t-il ou descend-il ?'],
 ['Fonctions affines','affine','Le labo : fonctions affines','Le coefficient a règle la pente, b le point de départ.'],
 ['Proportions et évolutions','evolutions','Le labo : évolutions successives','Les pourcentages ne s\'additionnent pas !'],
 ['Statistiques','stats','Le labo : indicateurs statistiques','Modifie la série : moyenne, médiane, quartiles, écart type.','2'],
 ['Probabilités','des','Le labo : la loi des grands nombres','Lance un dé, puis deux dés.'],
 ['Probabilités conditionnelles','arbre','Le labo : l\'arbre pondéré','Règle les probabilités des branches.'],
 ['Python','tortue','Le labo : boucle for et tortue','Le programme Python dessine la figure.','py']],
'3e-physique-chimie':[
 ['Station Circuit','lampes','Le labo : série ou dérivation ?','Dévisse une lampe : que devient l\'autre ?'],
 ['Station Ion','tests','Le labo : tests des ions','Verse le réactif : quelle couleur de précipité ?'],
 ['Station Atome','atome','Le labo : construis un atome','Choisis protons, neutrons et électrons.'],
 ['Station Ion','atome','Le labo : de l\'atome à l\'ion','Retire ou ajoute des électrons : l\'atome devient un ion.'],
 ['Station pH','ph','Le labo : l\'échelle de pH','Fais glisser le pH et regarde la couleur de l\'indicateur.'],
 ['Station Réaction','equation','Le labo : équilibrer une équation','Rien ne se perd : autant d\'atomes avant et après.'],
 ['Station Densité','densite','Le labo : flotte ou coule ?','Change le matériau et le volume du bloc.'],
 ['Station Vitesse','vitesse','Le labo : d = v × t','Règle la vitesse et la durée.'],
 ['Station Force','forces','Le labo : forces et mouvement','Les forces se compensent-elles ?'],
 ['Station Poids','poids','Le labo : ton poids dans le système solaire','Change d\'astre : ta masse reste la même, ton poids non.'],
 ['Station Gravité','gravitation','Le labo : la gravitation','Éloigne le satellite de la Terre.'],
 ['Station Cinétique','cinetique','Le labo : vitesse et énergie','Pourquoi rouler deux fois plus vite est quatre fois plus dangereux.'],
 ['Station Puissance','conso','Le labo : ce que consomment tes appareils','Choisis un appareil et une durée d\'utilisation.'],
 ['Station Circuit','ohm','Le labo : la loi d\'Ohm','Change la tension et la résistance.'],
 ['Station Son','son','Le labo : écouter une fréquence','Règle la fréquence, puis écoute (monte le volume).'],
 ['Station Lumière','lumiere','Le labo : la lumière voyage','Combien de temps met la lumière pour nous parvenir ?'],
 ['Station Univers','notsci','Le labo : les échelles de l\'Univers','Du noyau d\'atome à la Voie lactée.']],
'2nde-physique-chimie':[
 ['Solutions aqueuses','dilution','Le labo : la dilution','Prélève, complète avec de l\'eau, compare.'],
 ['Tableau périodique et molécules','atome','Le labo : couches électroniques','Construis un atome et compte ses électrons de valence.'],
 ['La mole','mole','Le labo : compter en moles','Pèse une espèce et compte ses entités.'],
 ['Transformations physiques','etats','Le labo : solide, liquide, gaz','Chauffe et refroidis l\'eau.'],
 ['Transformations chimiques','limitant','Le labo : le réactif limitant','Change les quantités de départ.'],
 ['Décrire un mouvement','mouvement','Le labo : chronophotographies','Compare quatre mouvements et leurs vecteurs vitesse.'],
 ['Forces et interactions','gravitation','Le labo : l\'interaction gravitationnelle','Éloigne le satellite de la Terre.'],
 ['Principe','forces','Le labo : le principe d\'inertie','Les forces se compensent-elles ?'],
 ['Le son','son','Le labo : fréquence et timbre','Règle la fréquence, écoute, ajoute des harmoniques.'],
 ['Lumière et spectres','spectre','Le labo : couleurs et spectres','Une radiation, puis un corps chaud.'],
 ['Réfraction et lentilles','refraction','Le labo : la réfraction','Change l\'angle d\'incidence et le milieu.'],
 ['Signaux et capteurs','ohm','Le labo : la loi d\'Ohm','La caractéristique d\'un conducteur ohmique.']],
'3e-svt':[
 ['Station Neurone','reflexe','Le labo : l\'arc réflexe','Pique le doigt et suis le message nerveux.'],
 ['Station ADN','croisement','Le labo : les groupes sanguins','Choisis les allèles des parents : quels groupes pour les enfants ?'],
 ['Station Évolution','selection','Le labo : la sélection naturelle','Les phalènes du bouleau : pollution ou air pur ?'],
 ['Station Immunité','epidemie','Le labo : l\'immunité collective','Combien de vaccinés faut-il pour arrêter une épidémie ?'],
 ['Station Puberté','cycle','Le labo : le cycle de 28 jours','Fais avancer les jours et suis hormones, ovaire et utérus.'],
 ['Station Énergie','effort','Le labo : l\'effort','Augmente l\'intensité : comment le corps s\'adapte-t-il ?'],
 ['Station Tectonique','plaques','Le labo : les plaques bougent','Fais passer les millions d\'années.'],
 ['Station Climat','serre','Le labo : l\'effet de serre','Augmente le CO₂ dans l\'atmosphère.']],
'2nde-svt':[
 ['ADN','adn','Le labo : le brin complémentaire','Reconstitue le second brin : A avec T, G avec C.'],
 ['Le métabolisme','photosynthese','Le labo : photosynthèse et respiration','Fais varier la lumière reçue par la plante.'],
 ['La biodiversité','derive','Le labo : la dérive génétique','Le hasard suffit-il à changer une population ?'],
 ['Mécanismes','selection','Le labo : la sélection naturelle','Les phalènes du bouleau : pollution ou air pur ?'],
 ['Hormones et procréation','cycle','Le labo : le cycle ovarien et utérin','Suis les hormones jour après jour.'],
 ['Agents pathogènes','epidemie','Le labo : propagation et vaccination','Lance une épidémie avec plus ou moins de vaccinés.']],
'3e-technologie':[
 ['Station Énergie','rendement','Le labo : rendement d\'une chaîne d\'énergie','Où passe l\'énergie perdue ?'],
 ['Station Information','binaire','Le labo : compter en binaire','Allume les bits pour coder un nombre.'],
 ['Station Mouvement','engrenages','Le labo : les engrenages','Change le nombre de dents des roues.'],
 ['Station Réseau','routage','Le labo : le voyage des paquets','Coupe des liaisons et regarde les paquets changer de route.'],
 ['Station Données','motdepasse','Le labo : la force d\'un mot de passe','Longueur ou complexité : qu\'est-ce qui compte le plus ?'],
 ['Station Code','tortue','Le labo : programme la tortue','Une boucle, deux instructions, une figure.']],
'2nde-snt':[
 ['Internet','routage','Le labo : le routage','Coupe des liaisons : Internet trouve un autre chemin.'],
 ['Réseaux sociaux','graphe','Le labo : le graphe des amis','Degré, distance, diamètre.'],
 ['Données structurées','binaire','Le labo : bits et octets','Toute donnée est codée en binaire.'],
 ['Localisation et cartes','gps','Le labo : comment le GPS te trouve','Déplace le récepteur entre les trois satellites.'],
 ['Photographie numérique','rgb','Le labo : la couleur d\'un pixel','Mélange rouge, vert et bleu.'],
 ['Objets connectés','thermostat','Le labo : un thermostat programmé','Capteur, programme, actionneur en boucle.'],
 ['Python','tortue','Le labo : boucle for et tortue','Le programme Python dessine la figure.','py']],
'2nde-ses':[
 ['Outils statistiques','evolutions','Le labo : taux et coefficients','Deux évolutions successives ne s\'additionnent pas.'],
 ['Offre et demande','marche','Le labo : le marché','Déplace l\'offre et la demande, ajoute une taxe.'],
 ['La vie politique','scrutin','Le labo : modes de scrutin','Mêmes voix, résultats différents.'],
 ['Salaires et inégalités','salaires','Le labo : moyenne ou médiane ?','Augmente le salaire du dirigeant.']],
'3e-histoire-geo-emc':[
 ['Station 14-18','frise','La frise : 1914-1919','Fais défiler et touche les événements.','14-18'],
 ['Station Dictatures','frise','La frise : l\'entre-deux-guerres','Fais défiler et touche les événements.','dictatures'],
 ['Station 39-45','frise','La frise : 1939-1945','Fais défiler et touche les événements.','39-45'],
 ['Station Résistance','frise','La frise : Vichy et la Résistance','Fais défiler et touche les événements.','resistance'],
 ['Station Indépendances','frise','La frise : la décolonisation','Fais défiler et touche les événements.','decolo'],
 ['Station Guerre froide','frise','La frise : la guerre froide','Fais défiler et touche les événements.','gf'],
 ['Station Europe','frise','La frise : la construction européenne','Fais défiler et touche les événements.','europe'],
 ['Station Monde actuel','frise','La frise : le monde depuis 1989','Fais défiler et touche les événements.','actuel'],
 ['Station Libération','frise','La frise : refonder la République','Fais défiler et touche les événements.','liberation'],
 ['Station Ve République','frise','La frise : la Ve République','Fais défiler et touche les événements.','ve']],
'2nde-histoire-geo':[
 ['La Méditerranée antique','frise','La frise : Athènes et Rome','Fais défiler et touche les événements.','antique'],
 ['La Méditerranée médiévale','frise','La frise : la Méditerranée médiévale','Fais défiler et touche les événements.','medievale'],
 ['Renaissance et réformes','frise','La frise : Renaissance et Réformes','Fais défiler et touche les événements.','renaissance'],
 ['Le modèle britannique','frise','La frise : Angleterre et États-Unis','Fais défiler et touche les événements.','gb'],
 ['Lumières et sciences','frise','La frise : Lumières et sciences','Fais défiler et touche les événements.','lumieres']],
'2nde-francais':[
 ['Les accords','participe','Le labo : accorder le participe passé','Choisis l\'auxiliaire et la place du COD.'],
 ['La versification','vers','Le labo : compter les syllabes','Compte syllabe par syllabe : e muets, élisions, diérèse.'],
 ['Le verbe','temps','Le labo : les temps sur l\'axe','Situe chaque temps par rapport au moment où l\'on parle.']],
'3e-francais':[
 ['Station Participe','participe','Le labo : accorder le participe passé','Choisis l\'auxiliaire et la place du COD.'],
 ['Station Temps','temps','Le labo : les temps sur l\'axe','Situe chaque temps par rapport au moment où l\'on parle.'],
 ['Station Concordance','temps','Le labo : antériorité et postériorité','Quel temps pour une action avant une autre ?']]
};

window.LABO_PAGES['3e-anglais']=[['Station Vocabulaire','heure','Le labo : what time is it?','Règle l\'horloge et lis l\'heure en anglais.','en']];
window.LABO_PAGES['3e-espagnol']=[['Estación Números','heure','Le labo : ¿qué hora es?','Règle l\'horloge et lis l\'heure en espagnol.','es']];
window.LABO_PAGES['3e-allemand']=[['Station Zahlen','heure','Le labo : wie spät ist es?','Règle l\'horloge et lis l\'heure en allemand.','de']];
window.LABO_PAGES['3e-italien']=[['Stazione Numeri','heure','Le labo : che ore sono?','Règle l\'horloge et lis l\'heure en italien.','it']];
/* XPert Collège : frises de 4e, jeux et pages du Labo pour la 6e, la 5e et la 4e (la 3e garde celles de XPert 3e). */
(function(L){'use strict';
var FR=L.FR||{};
FR.revolution=[[1789.34,'5 mai 1789','Ouverture des États généraux','Louis XVI les réunit pour résoudre la crise financière.'],[1789.47,'20 juin 1789','Serment du Jeu de paume','Les députés du tiers état jurent de donner une Constitution à la France.'],[1789.54,'14 juillet 1789','Prise de la Bastille','Symbole de la fin de l\'absolutisme.'],[1789.59,'4 août 1789','Abolition des privilèges','Fin de la société d\'ordres.'],[1789.65,'26 août 1789','Déclaration des droits de l\'homme et du citoyen','« Les hommes naissent et demeurent libres et égaux en droits. »'],[1791.47,'juin 1791','Fuite à Varennes','Le roi tente de quitter la France ; il perd la confiance du peuple.'],[1792.61,'10 août 1792','Chute de la monarchie','Les Tuileries sont prises ; le roi est suspendu.'],[1792.72,'22 septembre 1792','Proclamation de la République','An I de la République.'],[1793.06,'21 janvier 1793','Exécution de Louis XVI','Guillotiné place de la Révolution.'],[1793.9,'1793-1794','La Terreur','Robespierre et le Comité de salut public.'],[1799.86,'9 novembre 1799','Coup d\'État de Bonaparte','18 brumaire : fin de la Révolution.'],[1804.92,'2 décembre 1804','Napoléon Ier sacré empereur','À Notre-Dame de Paris.'],[1815.47,'18 juin 1815','Défaite de Waterloo','Fin de l\'Empire napoléonien.']];
FR.xix=[[1830.57,'1830','Les Trois Glorieuses','Révolution de juillet : Charles X est chassé.'],[1848.15,'février 1848','Révolution de 1848','IIe République et suffrage universel masculin.'],[1848.32,'27 avril 1848','Abolition de l\'esclavage','Décret porté par Victor Schœlcher.'],[1851.92,'2 décembre 1851','Coup d\'État de Louis-Napoléon Bonaparte','Il devient Napoléon III l\'année suivante.'],[1870.68,'4 septembre 1870','Proclamation de la IIIe République','Après la défaite de Sedan.'],[1871.3,'mars-mai 1871','La Commune de Paris','Insurrection parisienne, écrasée lors de la Semaine sanglante.'],[1879.5,'1879-1880','La Marseillaise et le 14 Juillet','Symboles officiels de la République.'],[1882.25,'1881-1882','Lois Jules Ferry','École gratuite, laïque et obligatoire.'],[1885.1,'1885','Conférence de Berlin','Les Européens se partagent l\'Afrique.'],[1894.95,'1894','Début de l\'affaire Dreyfus','Un officier juif accusé à tort de trahison.'],[1905.94,'9 décembre 1905','Séparation des Églises et de l\'État','La laïcité devient une loi.']];
L.FR=FR;

/* Jeux : chaque jeu est proposé aux classes dont le programme le permet */
var AJ={pizza:['6e-maths','5e-maths','4e-maths'],equilibre:['4e-maths'],grandeur:['4e-maths','4e-physique-chimie'],circuit:['4e-physique-chimie'],
 frise:['6e-histoire-geo-emc','5e-histoire-geo-emc','4e-histoire-geo-emc'],binaire:['4e-technologie'],rgb:['4e-technologie','4e-physique-chimie'],
 routeur:['5e-technologie','4e-technologie'],scansion:['4e-francais'],accords:['5e-francais','4e-francais'],reflexes:['4e-svt'],epidemie:['5e-svt']};
['anglais','espagnol','allemand','italien'].forEach(function(l){var c={anglais:'en',espagnol:'es',allemand:'de',italien:'it'}[l];AJ['heure-'+c]=['6e-'+l,'5e-'+l,'4e-'+l]});
(L.JEUX||[]).forEach(function(j){(AJ[j.id]||[]).forEach(function(s){if(j.m.indexOf(s)<0)j.m.push(s)})});

/* Pages du Labo ajoutées aux rappels des stations */
var P=window.LABO_PAGES=window.LABO_PAGES||{};
function f(t,v){return ['frise','La frise : '+t,'Fais défiler et touche les événements.',v]}
function h(st,l,t){return [st,'heure','Le labo : '+t,'Règle l\'horloge et lis l\'heure.',l]}
var X={
'6e-maths':[['Station Fractions','fractions','Le labo : fractions en parts de pizza','Compare deux fractions, puis additionne-les.'],
 ['Station Diviseurs','crible','Le labo : le crible d\'Ératosthène','Barre les multiples pour faire apparaître les nombres premiers.'],
 ['Station Volumes','volume','Le labo : volume des solides','Choisis le pavé et règle ses dimensions.']],
'6e-sciences':[['Station États','etats','Le labo : solide, liquide, gaz','Chauffe et refroidis l\'eau.'],
 ['Station Mouvement','mouvement','Le labo : décrire un mouvement','Compare quatre mouvements.'],
 ['Station Énergie','conso','Le labo : ce que consomment tes appareils','Choisis un appareil et une durée d\'utilisation.']],
'6e-francais':[['Station Passés','temps','Le labo : les temps sur l\'axe','Situe chaque temps par rapport au moment où l\'on parle.'],
 ['Station Futur','temps','Le labo : passé, présent, futur','Où se place le futur sur l\'axe du temps ?']],
'6e-histoire-geo-emc':[['Station Grèce'].concat(f('Athènes et Rome','antique')),['Station Rome'].concat(f('de Rome à la fin de l\'Empire','antique'))],
'6e-anglais':[h('Station Numbers','en','what time is it?')],'6e-espagnol':[h('Station Números','es','¿qué hora es?')],
'6e-allemand':[h('Station Zahlen','de','wie spät ist es?')],'6e-italien':[h('Station Numeri','it','che ore sono?')],
'5e-maths':[['Station Fractions','fractions','Le labo : fractions en parts de pizza','Compare deux fractions, puis additionne-les.'],
 ['Station Diviseurs','crible','Le labo : le crible d\'Ératosthène','Barre les multiples ; touche un nombre pour le décomposer.'],
 ['Station Littéral','distrib','Le labo : développer, c\'est découper','Le grand rectangle et les petits ont la même aire.'],
 ['Station Statistiques','stats','Le labo : moyenne et médiane','Modifie les notes et regarde la moyenne bouger.'],
 ['Station Probabilités','des','Le labo : lancer des dés','La fréquence se rapproche de la probabilité.'],
 ['Station Aires et volumes','volume','Le labo : volume des solides','Change de solide et règle ses dimensions.'],
 ['Station Symétrie','transfo','Le labo : les transformations','Observe la figure et son image.']],
'5e-physique-chimie':[['Station Changements d\'état','etats','Le labo : solide, liquide, gaz','Chauffe et refroidis l\'eau.'],
 ['Station Masse et volume','densite','Le labo : flotte ou coule ?','Change le matériau et le volume du bloc.'],
 ['Station Mouvement','mouvement','Le labo : décrire un mouvement','Compare quatre mouvements.'],
 ['Station Énergie','conso','Le labo : ce que consomment tes appareils','Choisis un appareil et une durée.'],
 ['Station Circuits','lampes','Le labo : série ou dérivation ?','Dévisse une lampe : que devient l\'autre ?'],
 ['Station Lumière','lumiere','Le labo : la lumière voyage','Combien de temps met la lumière pour nous parvenir ?'],
 ['Station Son','son','Le labo : écouter une fréquence','Règle la fréquence, puis écoute.']],
'5e-svt':[['Station Photosynthèse','photosynthese','Le labo : photosynthèse et respiration','Fais varier la lumière reçue par la plante.'],
 ['Station Effort','effort','Le labo : l\'effort','Augmente l\'intensité : comment le corps s\'adapte-t-il ?'],
 ['Station Microbes','epidemie','Le labo : la propagation d\'un microbe','Combien de vaccinés faut-il pour arrêter une épidémie ?'],
 ['Station Séismes et volcans','plaques','Le labo : les plaques bougent','Fais passer les millions d\'années.'],
 ['Station Météo et climat','serre','Le labo : l\'effet de serre','Augmente le CO₂ dans l\'atmosphère.']],
'5e-technologie':[['Station Chaîne d\'énergie','rendement','Le labo : rendement d\'une chaîne d\'énergie','Où passe l\'énergie perdue ?'],
 ['Station Chaîne d\'information','binaire','Le labo : compter en binaire','Allume les bits pour coder un nombre.'],
 ['Station Réseaux','routage','Le labo : le voyage des paquets','Coupe des liaisons et regarde les paquets changer de route.'],
 ['Station Boucles','tortue','Le labo : programme la tortue','Une boucle, deux instructions, une figure.']],
'5e-francais':[['Station Récit au passé','temps','Le labo : les temps sur l\'axe','Situe chaque temps par rapport au moment où l\'on parle.'],
 ['Station Accords','participe','Le labo : accorder le participe passé','Choisis l\'auxiliaire et la place du COD.']],
'5e-histoire-geo-emc':[['Station Islam'].concat(f('la Méditerranée médiévale','medievale')),['Station Découvertes'].concat(f('Renaissance et grandes découvertes','renaissance'))],
'5e-anglais':[h('Station Weather and dates','en','what time is it?')],'5e-espagnol':[h('Station Hora','es','¿qué hora es?')],
'5e-allemand':[h('Station Uhrzeit','de','wie spät ist es?')],'5e-italien':[h('Station Ora','it','che ore sono?')],
'4e-maths':[['Station Fractions','fractions','Le labo : fractions en parts de pizza','Compare deux fractions, puis additionne-les.'],
 ['Station Puissances','signe','Le labo : le signe d\'une puissance','Change la base et l\'exposant : quand le résultat est-il négatif ?'],
 ['Station Puissances','notsci','Le labo : du noyau d\'atome à la galaxie','Parcours les tailles de l\'Univers en notation scientifique.'],
 ['Station Littéral','distrib','Le labo : développer, c\'est découper','Le grand rectangle et les petits ont la même aire.'],
 ['Station Équations','balance','Le labo : la balance','Fais la même chose des deux côtés pour isoler x.'],
 ['Station Proportions','pourcent','Le labo : le coefficient multiplicateur','Augmenter ou baisser d\'un pourcentage, c\'est multiplier.'],
 ['Station Pythagore','pythagore','Le labo : les carrés de Pythagore','Les deux petits carrés ont toujours la même aire totale que le grand.'],
 ['Station Cosinus','trigo','Le labo : cosinus et sinus','Change l\'angle et regarde les côtés du triangle.'],
 ['Station Transformations','transfo','Le labo : les transformations','Symétrie, translation, rotation : observe l\'image.'],
 ['Station Statistiques','stats','Le labo : moyenne et médiane','Modifie les notes et compare moyenne et médiane.'],
 ['Station Probabilités','des','Le labo : lancer des dés','Lance des centaines de dés : la fréquence se rapproche de la probabilité.'],
 ['Station Pyramides et cônes','volume','Le labo : volume des solides','Compare le cône et le cylindre, la pyramide et le pavé.']],
'4e-physique-chimie':[['Station Atomes et molécules','atome','Le labo : construis un atome','Choisis protons, neutrons et électrons.'],
 ['Station Transformations','equation','Le labo : équilibrer une équation','Rien ne se perd : autant d\'atomes avant qu\'après.'],
 ['Station Masse volumique','densite','Le labo : flotte ou coule ?','Change le matériau et le volume du bloc.'],
 ['Station Acides et bases','ph','Le labo : l\'échelle de pH','Fais glisser le pH et regarde la couleur de l\'indicateur.'],
 ['Station Mouvement','vitesse','Le labo : d = v × t','Règle la vitesse et la durée.'],
 ['Station Intensité','lampes','Le labo : série ou dérivation ?','Dévisse une lampe : que devient l\'autre ?'],
 ['Station Loi d\'Ohm','ohm','Le labo : la loi d\'Ohm','Change la tension et la résistance.'],
 ['Station Lumière','lumiere','Le labo : la lumière voyage','Combien de temps met la lumière pour nous parvenir ?'],
 ['Station Couleurs','spectre','Le labo : couleurs et spectres','Change la longueur d\'onde de la lumière.'],
 ['Station Son','son','Le labo : écouter une fréquence','Règle la fréquence, puis écoute (monte le volume).']],
'4e-svt':[['Station Puberté','cycle','Le labo : le cycle de 28 jours','Fais avancer les jours et suis hormones, ovaire et utérus.'],
 ['Station Réflexes','reflexe','Le labo : l\'arc réflexe','Pique le doigt et suis le message nerveux.'],
 ['Station Hygiène de vie','effort','Le labo : l\'effort','Augmente l\'intensité : comment le corps s\'adapte-t-il ?'],
 ['Station Plaques','plaques','Le labo : les plaques bougent','Fais passer les millions d\'années.']],
'4e-technologie':[['Station Conversions','rendement','Le labo : rendement d\'une chaîne d\'énergie','Où passe l\'énergie perdue ?'],
 ['Station Domotique','thermostat','Le labo : un thermostat programmé','Capteur, programme, actionneur en boucle.'],
 ['Station Actionneurs','engrenages','Le labo : les engrenages','Change le nombre de dents des roues.'],
 ['Station Événements','tortue','Le labo : programme la tortue','Une boucle, deux instructions, une figure.'],
 ['Station Adresses IP','routage','Le labo : le voyage des paquets','Coupe des liaisons et regarde les paquets changer de route.'],
 ['Station Données','binaire','Le labo : compter en binaire','Allume les bits pour coder un nombre.'],
 ['Station Données','motdepasse','Le labo : la force d\'un mot de passe','Longueur ou complexité : qu\'est-ce qui compte le plus ?']],
'4e-francais':[['Station Participe passé','participe','Le labo : accorder le participe passé','Choisis l\'auxiliaire et la place du COD.'],
 ['Station Poésie lyrique','vers','Le labo : compter les syllabes','Compte syllabe par syllabe : e muets, élisions, diérèse.'],
 ['Station Conditionnel','temps','Le labo : les temps sur l\'axe','Situe chaque temps par rapport au moment où l\'on parle.']],
'4e-histoire-geo-emc':[['Station Lumières'].concat(f('Lumières et sciences','lumieres')),['Station Révolution'].concat(f('la Révolution et l\'Empire','revolution')),['Station République'].concat(f('la France au XIXe siècle','xix'))]
};
for(var k in X)P[k]=X[k];
})(window.LABO);
/* XPert Lycée : frises, jeux et pages du Labo pour la 1re et la Tle (la 2de garde celles de XPert 2de).
   Nouvelle spécialité : ajouter ses pages dans X (clé 1re-<code> ou tle-<code>) et ses jeux dans AJ. */
(function(L){'use strict';
var FR=L.FR||{};
FR.revolution=FR.revolution||[[1789.34,'5 mai 1789','Ouverture des États généraux','Louis XVI les réunit pour résoudre la crise financière.'],[1789.47,'20 juin 1789','Serment du Jeu de paume','Les députés du tiers état jurent de donner une Constitution à la France.'],[1789.54,'14 juillet 1789','Prise de la Bastille','Symbole de la fin de l\'absolutisme.'],[1789.65,'26 août 1789','Déclaration des droits de l\'homme et du citoyen','« Les hommes naissent et demeurent libres et égaux en droits. »'],[1792.72,'22 septembre 1792','Proclamation de la République','An I de la République.'],[1799.86,'9 novembre 1799','Coup d\'État de Bonaparte','18 brumaire : fin de la Révolution.'],[1804.92,'2 décembre 1804','Napoléon Ier sacré empereur','À Notre-Dame de Paris.'],[1815.47,'18 juin 1815','Défaite de Waterloo','Fin de l\'Empire napoléonien.']];
FR.crise29=[[1929.81,'24 octobre 1929','Jeudi noir à Wall Street','Krach de la Bourse de New York.'],[1931.4,'1931','Faillite de la Creditanstalt','La crise bancaire gagne l\'Europe.'],[1932.5,'1932','Pic du chômage','Environ un quart des actifs américains sont sans emploi.'],[1933.2,'1933','New Deal de Roosevelt','L\'État fédéral intervient dans l\'économie.'],[1936.4,'1936','Front populaire','Congés payés et semaine de 40 heures en France.'],[1936.5,'1936','Théorie générale de Keynes','Relancer la demande pour sortir de la crise.']];
FR.paix=[[1648.8,'1648','Traités de Westphalie','Fin de la guerre de Trente Ans ; souveraineté des États.'],[1815.5,'1815','Congrès de Vienne','Les puissances réorganisent l\'Europe après Napoléon.'],[1919.5,'1919','Traité de Versailles','Fin de la Première Guerre mondiale.'],[1920.05,'1920','Société des Nations','Première organisation pour la sécurité collective.'],[1945.48,'juin 1945','Charte des Nations unies','Création de l\'ONU à San Francisco.'],[1945.9,'1945-1946','Procès de Nuremberg','Naissance de la notion de crime contre l\'humanité.'],[1948.95,'1948','Convention sur le génocide','Adoptée par l\'ONU.'],[1978.7,'1978','Accords de Camp David','Paix entre l\'Égypte et Israël.'],[1993.7,'1993','Accords d\'Oslo','Reconnaissance mutuelle entre Israël et l\'OLP.'],[2002.5,'2002','Cour pénale internationale','Elle juge des individus, à La Haye.'],[2015.95,'2015','Accord de Paris sur le climat','Contributions de tous les pays.']];
FR.espace=[[1957.76,'4 octobre 1957','Spoutnik','Premier satellite artificiel (URSS).'],[1961.28,'12 avril 1961','Gagarine','Premier humain dans l\'espace.'],[1967.1,'1967','Traité de l\'espace','Aucune appropriation nationale.'],[1969.55,'21 juillet 1969','Apollo 11','Premiers pas sur la Lune.'],[1979.95,'1979','Premier vol d\'Ariane','Lanceur européen, depuis Kourou.'],[1998.9,'1998','Station spatiale internationale','Début de l\'assemblage de l\'ISS.'],[2016.9,'2016','Galileo en service','Système de navigation européen.'],[2019.01,'2019','Chang\'e 4','Atterrissage sur la face cachée de la Lune (Chine).'],[2021.3,'2021','Station Tiangong','La Chine lance sa station spatiale.'],[2022.9,'2022','Artemis I','Vers un retour humain sur la Lune.']];
FR.climat=[[1824.5,'1824','Fourier et l\'effet de serre','Première description de l\'effet de serre.'],[1896.5,'1896','Arrhenius','Lien entre CO₂ et température.'],[1958.2,'1958','Courbe de Keeling','Mesure continue du CO₂ à Hawaï.'],[1972.45,'1972','Conférence de Stockholm','Première conférence de l\'ONU sur l\'environnement.'],[1988.9,'1988','Création du GIEC','Synthèse des connaissances sur le climat.'],[1992.45,'1992','Sommet de la Terre à Rio','Convention-cadre sur le climat.'],[1997.95,'1997','Protocole de Kyoto','Objectifs pour les pays développés.'],[2015.95,'2015','Accord de Paris','Limiter le réchauffement nettement sous 2 °C.']];
L.FR=FR;

/* Jeux : chaque jeu est proposé aux classes dont le programme le permet */
var AJ={frise:['1re-histoire-geo-emc','tle-histoire-geo-emc','1re-hggsp','tle-hggsp'],binaire:['1re-nsi','tle-nsi'],routeur:['1re-nsi','tle-nsi'],rgb:['1re-nsi'],
 scansion:['1re-francais'],accords:['1re-francais'],grandeur:['1re-enseignement-scientifique'],circuit:['tle-enseignement-scientifique'],
 genetique:['tle-enseignement-scientifique'],epidemie:['tle-enseignement-scientifique']};
(L.JEUX||[]).forEach(function(j){(AJ[j.id]||[]).forEach(function(s){if(j.m.indexOf(s)<0)j.m.push(s)})});

/* Pages du Labo ajoutées aux rappels des modules */
var P=window.LABO_PAGES=window.LABO_PAGES||{};
function f(t,v){return ['frise','La frise : '+t,'Fais défiler et touche les événements.',v]}
var X={
'1re-francais':[['La versification','vers','Le labo : compter les syllabes','Compte syllabe par syllabe : e muets, élisions, diérèse.'],
 ['Les subordonnées circonstancielles','temps','Le labo : antériorité et postériorité','Quel temps pour une action avant une autre ?']],
'1re-histoire-geo-emc':[['La Révolution et l\'Empire'].concat(f('la Révolution et l\'Empire','revolution')),['L\'Europe entre restauration'].concat(f('le XIXe siècle','xix')),
 ['La IIIe République'].concat(f('le XIXe siècle','xix')),['La Première Guerre mondiale'].concat(f('1914-1919','14-18'))],
'tle-histoire-geo-emc':[['La crise de 1929'].concat(f('la crise de 1929','crise29')),['Les régimes totalitaires'].concat(f('l\'entre-deux-guerres','dictatures')),
 ['La Seconde Guerre mondiale'].concat(f('1939-1945','39-45')),['La guerre froide'].concat(f('la guerre froide','gf')),
 ['Décolonisation'].concat(f('la décolonisation','decolo')),['La France de 1945'].concat(f('la Ve République','ve')),
 ['Le monde depuis 1991'].concat(f('le monde depuis 1989','actuel')),['L\'UE et la France'].concat(f('la construction européenne','europe'))],
'1re-enseignement-scientifique':[['Le rayonnement solaire','spectre','Le labo : couleurs et spectres','Change la longueur d\'onde de la lumière.'],
 ['Le bilan radiatif','serre','Le labo : l\'effet de serre','Augmente le CO₂ dans l\'atmosphère.'],
 ['La photosynthèse','photosynthese','Le labo : photosynthèse et respiration','Fais varier la lumière reçue par la plante.'],
 ['La Terre dans l\'Univers','gravitation','Le labo : la gravitation','Change les masses et la distance.'],
 ['Le son, une onde','son','Le labo : écouter une fréquence','Règle la fréquence, puis écoute (monte le volume).'],
 ['Pourcentages et évolutions','evolutions','Le labo : évolutions successives','Deux évolutions successives ne s\'additionnent pas.'],
 ['Suites, fonctions et probabilités','echantillon','Le labo : l\'échantillonnage','Tire des échantillons : leurs fréquences fluctuent autour de p.']],
'tle-enseignement-scientifique':[['Le climat change'].concat(f('l\'étude du climat','climat')),['Le système climatique','serre','Le labo : l\'effet de serre','Augmente le CO₂ dans l\'atmosphère.'],
 ['Conversion et rendement','rendement','Le labo : rendement d\'une chaîne d\'énergie','Où passe l\'énergie perdue ?'],
 ['Énergie et choix','conso','Le labo : ce que consomment les appareils','Choisis un appareil et une durée d\'utilisation.'],
 ['Biodiversité et évolution','selection','Le labo : la sélection naturelle','Les phalènes du bouleau : pollution ou air pur ?']],
'1re-ses':[['Le marché concurrentiel','marche','Le labo : le marché','Déplace l\'offre et la demande, ajoute une taxe.'],
 ['Les défaillances du marché','marche','Le labo : taxer une pollution','Une taxe fait monter le prix et baisser la quantité échangée.'],
 ['Le vote','scrutin','Le labo : modes de scrutin','Mêmes voix, résultats différents.']],
'tle-ses':[['La croissance économique','evolutions','Le labo : taux de croissance','Deux évolutions successives ne s\'additionnent pas.'],
 ['Justice sociale','salaires','Le labo : moyenne ou médiane ?','Augmente le plus haut revenu : qui bouge ?'],
 ['L\'action publique pour l\'environnement','marche','Le labo : taxer une pollution','Une taxe fait monter le prix et baisser la quantité échangée.']],
'1re-hggsp':[['La construction européenne'].concat(f('la construction européenne','europe'))],
'tle-hggsp':[['Faire la paix'].concat(f('faire la paix','paix')),['Justice et mémoire'].concat(f('juger les crimes de masse','paix')),
 ['L\'espace extra-atmosphérique'].concat(f('la conquête spatiale','espace')),['Le changement climatique'].concat(f('l\'étude du climat','climat'))],
'1re-nsi':[['Les entiers','binaire','Le labo : bits et octets','Toute donnée est codée en binaire.'],
 ['Python : les bases','tortue','Le labo : boucle for et tortue','Le programme Python dessine la figure.','py'],
 ['Les réseaux','routage','Le labo : le routage','Coupe des liaisons : le réseau trouve un autre chemin.'],
 ['Le Web','motdepasse','Le labo : la force d\'un mot de passe','Longueur ou complexité : qu\'est-ce qui compte le plus ?']],
'tle-nsi':[['Les graphes','graphe','Le labo : le graphe des amis','Degré, distance, diamètre.'],
 ['Routage et sécurité','routage','Le labo : le routage','Coupe des liaisons : le réseau trouve un autre chemin.'],
 ['Routage et sécurité','motdepasse','Le labo : la force d\'un mot de passe','Longueur ou complexité : qu\'est-ce qui compte le plus ?']]
};
[['anglais','en','what time is it?'],['espagnol','es','¿qué hora es?'],['allemand','de','wie spät ist es?'],['italien','it','che ore sono?']].forEach(function(x){
  X['1re-'+x[0]]=[[x[0]==='anglais'?'Raconter au passé':x[0]==='allemand'?'Les temps du passé':'Le présent','heure','Le labo : '+x[2],'Règle l\'horloge et lis l\'heure.',x[1]]]});
for(var k in X)P[k]=X[k];
})(window.LABO);
