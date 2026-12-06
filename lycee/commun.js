/* Socle commun à toutes les matières (v2.1) : profil unique, avatars, ligues détaillées,
   explications d'erreur détaillées. Chargé dans le <head> de chaque page (CSP : script-src 'self'). */
(function(){
'use strict';
// Avatars : 100 personnages dessinés en SVG (avatars.js, chargé avant ce fichier).
var AVL=window.AVATARS||[],AV=AVL.map(function(x){return x.svg});
var FONDS=['#ffd166','#ef476f','#06d6a0','#118ab2','#8338ec','#ff9f1c','#2ec4b6','#e76f51','#90be6d','#f15bb5'];
// Messages après une erreur : à la place de « Raté ». Modifier cette liste suffit.
var KO=['Dommage !','Pas cette fois !','Bien tenté !','Oups, pas tout à fait !','On y est presque ? Regarde :'];

function esc(s){return String(s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function txt(h){return String(h==null?'':h).replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()}
/* v2.4 : langues vivantes (LV1 obligatoire, LV2 facultative) */
var LANGUES=[['en','Anglais','🇬🇧'],['de','Allemand','🇩🇪'],['es','Espagnol','🇪🇸'],['it','Italien','🇮🇹']];
function lvOk(c){return LANGUES.some(function(l){return l[0]===c})}
/* XPert Lycée : la classe de l'élève choisie au profil ; seules ses matières s'affichent. [code, chiffre, nom, exposant] */
var CLASSES=[['2nde','2','Seconde','de'],['1re','1','Première','re'],['tle','T','Terminale','le']];
function puceCl(c){for(var i=0;i<CLASSES.length;i++)if(CLASSES[i][0]===c)return esc(CLASSES[i][1])+'<sup>'+esc(CLASSES[i][3])+'</sup>';return esc(c)}
function clOk(c){return CLASSES.some(function(l){return l[0]===c})}
/* XPert Lycée : spécialités [code, nom, classes où elle existe]. Pour en ajouter une : une ligne ici + ses matières dans menu.py (NOUV_LYCEE).
   Nombre maximal par classe dans SPEMAX (3 en 1re, 2 en Tle). Le choix est gardé par classe dans le profil (sp: {'1re':[...], 'tle':[...]}). */
var SPES=[['ses','SES',['1re','tle']],['hggsp','HGGSP',['1re','tle']],['hlp','HLP',['1re','tle']],['nsi','NSI',['1re','tle']],['maths','Maths',['1re','tle']],['physique-chimie','Physique-chimie',['1re','tle']],['svt','SVT',['1re','tle']],['si','SI',['1re','tle']],['llcer-anglais','LLCER anglais',['1re','tle']],['llcer-allemand','LLCER allemand',['1re','tle']],['llcer-espagnol','LLCER espagnol',['1re','tle']],['llcer-italien','LLCER italien',['1re','tle']],['amc','AMC',['1re','tle']],['latin','LLCA latin',['1re','tle']],['grec','LLCA grec',['1re','tle']],['bio-eco','Biologie-écologie',['1re','tle']],['eppcs','EPPCS',['1re','tle']],['arts-plastiques','Arts plastiques',['1re','tle']],['cinema','Cinéma-audiovisuel',['1re','tle']],['danse','Danse',['1re','tle']],['histoire-des-arts','Histoire des arts',['1re','tle']],['musique','Musique',['1re','tle']],['theatre','Théâtre',['1re','tle']]];
var SPEMAX={'1re':3,'tle':2};
var SPENOMS={ses:'Sciences économiques et sociales',hggsp:'Histoire-géographie, géopolitique et sciences politiques',hlp:'Humanités, littérature et philosophie',nsi:'Numérique et sciences informatiques',maths:'Mathématiques','physique-chimie':'Physique-chimie',svt:'Sciences de la vie et de la Terre',si:'Sciences de l\'ingénieur','llcer-anglais':'Langues, littératures et cultures étrangères : anglais','llcer-allemand':'Langues, littératures et cultures étrangères : allemand','llcer-espagnol':'Langues, littératures et cultures étrangères : espagnol','llcer-italien':'Langues, littératures et cultures étrangères : italien',amc:'Anglais, monde contemporain',latin:'Langues, littératures et cultures de l\'Antiquité : latin',grec:'Langues, littératures et cultures de l\'Antiquité : grec','arts-plastiques':'Arts plastiques',cinema:'Cinéma-audiovisuel',danse:'Danse','histoire-des-arts':'Histoire des arts',musique:'Musique',theatre:'Théâtre','bio-eco':'Biologie-écologie',eppcs:'Éducation physique, pratiques et culture sportives'};
function spesDe(c){return SPES.filter(function(s){return s[2].indexOf(c)>=0})}
function spOk(sp){var o={};if(sp&&typeof sp==='object')for(var c in SPEMAX){var l=Array.isArray(sp[c])?sp[c]:[];o[c]=l.filter(function(x,i){return spesDe(c).some(function(s){return s[0]===x})&&l.indexOf(x)===i}).slice(0,SPEMAX[c])}return o}
function profil(){
  try{var p=JSON.parse(localStorage.getItem('profil'));
    if(p&&typeof p.nom==='string'){var n=p.nom.trim().replace(/\s+/g,' ').slice(0,16);
      if(n){var l1=lvOk(p.lv1)?p.lv1:'en',l2=lvOk(p.lv2)&&p.lv2!==l1?p.lv2:'';
        return{nom:n,av:(p.av>=0&&p.av<AV.length)?p.av|0:0,lv1:l1,lv2:l2,lvChoisi:lvOk(p.lv1),cl:clOk(p.cl)?p.cl:'',sp:spOk(p.sp)}}}}catch(e){}
  return null;
}
function setProfil(nom,av,lv1,lv2,cl,sp){var o=profil()||{};if(lv1===undefined){lv1=o.lvChoisi?o.lv1:undefined;lv2=o.lv2}
  var d={nom:nom,av:av,cl:clOk(cl)?cl:(o.cl||''),sp:spOk(sp||o.sp)};if(lv1){d.lv1=lv1;d.lv2=lv2||''}try{localStorage.setItem('profil',JSON.stringify(d))}catch(e){}}
/* garde les matières sans langue + les langues choisies (LV1, LV2) */
function filtre(M){var p=profil(),l1=p?p.lv1:'en',l2=p?p.lv2:'',c=p&&p.cl?p.cl:CLASSES[0][0];var sp=(p&&p.sp&&p.sp[c])||[];return (M||[]).filter(function(m){return (!m.cl||m.cl===c)&&(!m.lv||m.lv===l1||m.lv===l2)&&(!m.spe||sp.indexOf(m.spe)>=0)})}
function classe(){var p=profil();return p&&p.cl?p.cl:''}
function nomClasse(c){for(var i=0;i<CLASSES.length;i++)if(CLASSES[i][0]===c)return CLASSES[i][2];return c}
function pastille(av,cls){av=av|0;if(!(av>=0&&av<AV.length))av=0;return '<span class="rv-av'+(cls?' '+cls:'')+'" aria-hidden="true">'+(AV[av]||'')+'</span>'}
function nomAv(av){return (AVL[av]&&AVL[av].nom)||'Avatar'}
function moi(){
  var p=profil();if(!p)return '';
  return '<a class="rv-moi" href="index.html#parametres" aria-label="Mon profil et les paramètres">'+pastille(p.av)+'<span>'+esc(p.nom)+'</span><span class="rv-roue" aria-hidden="true">⚙</span></a>';
}

/* Échelle des ligues : où j'en suis dans ma ligue (XP) et toutes les ligues, y compris celles qui restent. */
function ligues(R,xp,mot){
  var g=mot==='grade',L=g?'Grade':'Ligue',l=g?'grade':'ligue',ls=g?'grades':'ligues';
  var r=0;for(var k=0;k<R.length;k++)if(xp>=R[k][0])r=k;
  var nx=R[r+1],base=R[r][0],dans=xp-base,larg=nx?nx[0]-base:1,pc=nx?Math.max(2,Math.round(dans/larg*100)):100;
  var reste=R.length-1-r;
  var h='<section class="rv-lig" aria-label="'+L+'s">'
   +'<div class="rv-lig-t"><div><span class="rv-k">'+L+' actuel'+(g?'':'le')+'</span><b>'+esc(R[r][1])+'</b></div>'
   +'<div class="rv-pos"><b>'+(r+1)+'</b><span>sur '+R.length+'</span></div></div>'
   +'<div class="rv-bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+(nx?larg:1)+'" aria-valuenow="'+(nx?dans:1)+'"><i style="width:'+pc+'%"></i></div>'
   +(nx?'<p class="rv-lig-p"><b>'+dans+' / '+larg+' XP</b> dans '+(g?'ce grade':'cette ligue')+' · encore <b>'+(nx[0]-xp)+' XP</b> pour '+(g?'le grade':'la ligue')+' <b>'+esc(nx[1])+'</b></p>'
       :'<p class="rv-lig-p"><b>'+L+' maximal'+(g?'':'e')+' atteint'+(g?'':'e')+' !</b> Tu as conquis tou'+(g?'s les':'tes les')+' '+ls+'.</p>')
   +'<ol class="rv-ech">';
  for(var i=0;i<R.length;i++){
    var c=i<r?'fait':i===r?'ici':'avenir';
    h+='<li class="'+c+'"'+(i===r?' aria-current="step"':'')+'><span class="rv-n">'+(i<r?'✓':i+1)+'</span><b>'+esc(R[i][1])+'</b><span class="rv-x">'+(i===0?'départ':R[i][0]+' XP')+'</span></li>';
  }
  h+='</ol><p class="rv-lig-p rv-m">Total : '+xp+' XP · '+(reste?'encore '+reste+' '+(reste>1?ls:l)+' à conquérir après celle-ci'.replace('celle-ci',g?'celui-ci':'celle-ci'):'plus rien au-dessus, bravo')+'</p></section>';
  return h;
}

/* Erreurs : on garde la trace pour l'explication détaillée et le récapitulatif de fin de série. */
function err(Q,q,val,Fx){
  var f=typeof Fx==='function'?Fx:String,e;
  if(q.t==='mcq')e={q:q.q,mine:q.ch[val],good:q.ch[q.ok],ex:q.ex,hint:q.hint};
  else e={q:q.q,mine:f(val),good:f(q.ans),ex:q.ex,hint:q.hint,v:val,a:q.ans};
  Q.err=Q.err||[];Q.err.push(e);
  Q.komsg=KO[Math.floor(Math.random()*KO.length)];
}
function diag(v,a){
  if(typeof v!=='number'||typeof a!=='number'||!isFinite(v)||!isFinite(a))return '';
  var near=function(x,y){return Math.abs(x-y)<=1e-9*Math.max(1,Math.abs(y))};
  if(a!==0&&near(v,-a))return 'Tu as trouvé l\'opposé de la bonne réponse : c\'est une erreur de signe. Vérifie les « moins » (règle des signes, soustraction, parenthèses).';
  if(a!==0&&v!==0){var q=v/a,l=Math.log10(Math.abs(q));
    if(Math.abs(l-Math.round(l))<1e-9&&Math.round(l)!==0)return 'Les bons chiffres, mais pas la bonne taille : tu es '+(Math.abs(q)>1?Math.round(Math.abs(q)).toLocaleString('fr-FR')+' fois trop grand':Math.round(1/Math.abs(q)).toLocaleString('fr-FR')+' fois trop petit')+'. Vérifie la virgule, les puissances de 10 ou la conversion d\'unités.';
    if(near(v,2*a))return 'Tu trouves le double de la bonne réponse : n\'aurais-tu pas oublié de diviser par 2 (rayon et diamètre, moyenne, aire d\'un triangle…) ?';
    if(near(v,a/2))return 'Tu trouves la moitié de la bonne réponse : il manque sans doute une multiplication par 2.';
    if(a>0&&near(v,a*a))return 'Tu trouves le carré de la bonne réponse : n\'aurais-tu pas oublié la racine carrée ?';
    if(v>0&&near(v*v,a))return 'Tu trouves la racine carrée de la bonne réponse : n\'aurais-tu pas oublié d\'élever au carré ?';
    if(Math.abs(v-a)/Math.abs(a)<0.03)return 'Tu es tout près ! L\'écart vient sans doute d\'un arrondi : arrondis seulement à la fin, et à la précision demandée.';
    if(Number.isInteger(a)&&Number.isInteger(v)&&Math.abs(v-a)===1)return 'À une unité près : vérifie si tu as compté un élément de trop ou de moins (bornes, intervalles, « inclus » ou « exclu »).';
  }
  return '';
}
function detail(Q,q){
  var e=Q.err&&Q.err[Q.err.length-1];if(!e)return '<span>'+q.ex+'</span>';
  var h='<div class="rv-det"><div class="rv-cmp"><div class="rv-mine"><span class="rv-k">Ta réponse</span><b>'+e.mine+'</b></div><div class="rv-good"><span class="rv-k">Bonne réponse</span><b>'+e.good+'</b></div></div>';
  var d=diag(e.v,e.a);if(d)h+='<div class="rv-diag"><span class="rv-k">Ce qui s\'est sans doute passé</span>'+d+'</div>';
  h+='<div class="rv-why"><span class="rv-k">L\'explication</span>'+q.ex+'</div>';
  if(!Q.sprint&&q.hint&&txt(q.hint)!==txt(q.ex)&&!Q.hint)h+='<div class="rv-tip"><span class="rv-k">Le réflexe à retenir</span>'+q.hint+'</div>';
  if(!Q.sprint&&!Q.boss)h+='<p class="rv-note">Cette question sera rangée dans « Tes erreurs à revoir » à la fin de la série.</p>';
  return h+'</div>';
}
function recap(Q){
  var E=Q&&Q.err;if(!E||!E.length)return '';
  var h='<section class="card rv-recap"><h3>Tes erreurs à revoir ('+E.length+')</h3><p class="rv-m">Relis-les maintenant : c\'est le meilleur moment pour retenir la bonne réponse.</p><ol>';
  E.forEach(function(e){
    var d=diag(e.v,e.a);
    h+='<li><div class="rv-q">'+e.q+'</div><div class="rv-cmp"><div class="rv-mine"><span class="rv-k">Ta réponse</span><b>'+e.mine+'</b></div><div class="rv-good"><span class="rv-k">Bonne réponse</span><b>'+e.good+'</b></div></div>'
      +(d?'<p class="rv-m">'+d+'</p>':'')+'<p>'+e.ex+'</p></li>';
  });
  return h+'</ol></section>';
}

/* v2.5 : les clés de sauvegarde « lise-… » et « seconde-nature-… » deviennent « xpert3-… » et « xpert2-… ».
   On recopie une seule fois les anciennes données (scores, étoiles, badges) sous le nouveau nom : rien n'est perdu. */
(function migrer(){try{var L=localStorage,a=[],i,k,n;for(i=0;i<L.length;i++)a.push(L.key(i));
  for(i=0;i<a.length;i++){k=a[i];n=k.indexOf('lise-')===0?'xpert3-'+k.slice(5):k.indexOf('seconde-nature-')===0?'xpert2-'+k.slice(15):null;
    if(!n)continue;if(L.getItem(n)===null)L.setItem(n,L.getItem(k));L.removeItem(k)}}catch(e){}})();
/* v2.5 : questions déjà vues. On retient quand chaque question a été posée (clé `xpert-vus`, propre à la page de
   chaque matière) pour proposer d'abord celles que l'élève n'a jamais eues, puis les plus anciennes. */
var VUK='xpert-vus:'+location.pathname,VU=null;
function hq(t){t=txt(t);var h=5381;for(var i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)}
function vusL(){if(VU)return VU;try{VU=JSON.parse(localStorage.getItem(VUK))||{}}catch(e){VU={}}return VU}
/* une question = son texte + sa bonne réponse (plusieurs « Quelle phrase est correcte ? » différentes) */
function idq(q){return typeof q==='string'?q:(q.q||'')+(q.ch&&q.ch[q.ok]!=null?'\u0001'+q.ch[q.ok]:'')}
function vuQuand(q){var v=vusL()[hq(idq(q))];return v||0}
function vu(q){var V=vusL(),n=Date.now();V[hq(idq(q))]=n;var k=Object.keys(V);
  if(k.length>2500){k.sort(function(a,b){return V[a]-V[b]});for(var i=0;i<k.length-2000;i++)delete V[k[i]]}
  try{localStorage.setItem(VUK,JSON.stringify(V))}catch(e){}}
function mel(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
/* série de k questions : jamais deux fois la même, jamais vues (ou vues il y a longtemps) d'abord */
function serie(gens,k){
  var c=mel(gens).map(function(g){var q=g();return{g:g,q:q,a:vuQuand(q)}});
  c.sort(function(x,y){return x.a-y.a});
  var out=[],dej={};
  for(var i=0;i<c.length&&out.length<k;i++){if(dej[idq(c[i].q)])continue;dej[idq(c[i].q)]=1;out.push(c[i].q)}
  for(var t=0;out.length<k&&t<k*20;t++){var q=c[t%c.length].g();if(!dej[idq(q)]||t>k*10){dej[idq(q)]=1;out.push(q)}} // très peu de modèles : on complète
  return out}
/* épreuves mélangées (Trou Noir, boss, sprint, match) : on vide un paquet de toutes les questions des chapitres
   sans remise ; une question n'est reposée qu'après que toutes les autres soient passées. */
function pioche(ids,GENS){
  var paquet=[],dej={};
  function remplir(){var l=[];ids.forEach(function(i){(GENS[i]||[]).forEach(function(g){var q=g();l.push({i:i,g:g,q:q,a:vuQuand(q)})})});
    l=mel(l);l.sort(function(x,y){return y.a-x.a});paquet=l} // on pioche par la fin : les jamais vues d'abord
  return function(){
    for(var t=0;t<400;t++){
      if(!paquet.length){remplir();if(t>0)dej={}}
      var c=paquet.pop(),q=c.q;if(dej[idq(q)]){q=c.g();if(dej[idq(q)])continue}
      dej[idq(q)]=1;q._mi=c.i;return q}
    var c2=paquet.pop()||{i:ids[0],g:GENS[ids[0]][0]},q2=c2.g();q2._mi=c2.i;return q2}}

/* v2.5 : balayer l'écran (swipe) dans les fiches du briefing : vers la gauche = page suivante, vers la droite = précédente.
   Les curseurs, champs et simulateurs gardent leurs gestes. */
(function(){
  var x0=0,y0=0,t0=0,ok=false;
  function bloque(el){for(;el&&el!==document.body;el=el.parentElement){
    if(/^(INPUT|TEXTAREA|SELECT|CANVAS)$/.test(el.tagName)||el.hasAttribute('data-noswipe')||el.classList.contains('sim'))return true;
    if(el.scrollWidth>el.clientWidth+4){var o=getComputedStyle(el).overflowX;if(o==='auto'||o==='scroll')return true}}return false}
  document.addEventListener('touchstart',function(e){if(e.touches.length!==1){ok=false;return}var t=e.touches[0];x0=t.clientX;y0=t.clientY;t0=Date.now();
    ok=!!document.querySelector('[data-act="nextc"],[data-act="prev"]')&&!bloque(e.target)},{passive:true});
  document.addEventListener('touchend',function(e){if(!ok)return;ok=false;var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;
    if(Date.now()-t0>900||Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.6)return;
    var b=document.querySelector(dx<0?'[data-act="nextc"]':'[data-act="prev"]:not([disabled])'),c;
    if(!b){c=document.querySelector('article.card');if(c){c.classList.remove('rv-bute');void c.offsetWidth;c.classList.add('rv-bute')}return}
    b.click();c=document.querySelector('article.card');if(c){c.classList.add(dx<0?'rv-de-d':'rv-de-g')}},{passive:true});
})();
window.REV={CLASSES:CLASSES,SPES:SPES,SPEMAX:SPEMAX,SPENOMS:SPENOMS,spesDe:spesDe,puceCl:puceCl,classe:classe,nomClasse:nomClasse,LANGUES:LANGUES,filtre:filtre,AV:AV,FONDS:FONDS,KO:KO,esc:esc,profil:profil,setProfil:setProfil,pastille:pastille,nomAv:nomAv,moi:moi,ligues:ligues,err:err,detail:detail,recap:recap,diag:diag,vu:vu,vuQuand:vuQuand,serie:serie,pioche:pioche};
})();
