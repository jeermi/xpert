/* v2.3 : progression commune à toutes les matières (tout reste sur le téléphone, clé localStorage « xpert »).
   Série de jours, statistiques par chapitre, « Mes erreurs » (révision espacée), défi du jour, notes d'examen, badges,
   rappel quotidien (pont Android « XPertNatif », absent dans un navigateur). Chargé après commun.js. */
(function(){
'use strict';
var CLE='xpert',INTER=[1,3,7,14],MAXERR=200;
function pad(n){return (n<10?'0':'')+n}
function jour(d){d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function plus(j,n){var p=j.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);d.setDate(d.getDate()+n);return jour(d)}
function vide(){return{j:{},b:{},s:{},bo:0,to:0,e:[],em:0,d:{date:'',fait:0,score:0,nb:0,parf:0},x:[],r:{on:false,h:18,vu:false},g:{}}}
function lire(){var o=vide();try{var d=JSON.parse(localStorage.getItem(CLE));if(d&&typeof d==='object'){for(var k in o)if(d[k]!=null&&typeof d[k]===typeof o[k])o[k]=d[k];
  if(!Array.isArray(o.e))o.e=[];if(!Array.isArray(o.x))o.x=[];}}catch(e){}return o}
var X=lire();
function sauver(){try{localStorage.setItem(CLE,JSON.stringify(X))}catch(e){
  // stockage plein : on allège les erreurs les plus anciennes puis on réessaie
  try{X.e=X.e.slice(-60);localStorage.setItem(CLE,JSON.stringify(X))}catch(e2){}}}
function slugPage(){var m=location.pathname.match(/\/([0-9a-z-]+)\.html$/);return m?m[1]:''}
function txt(h){return String(h==null?'':h).replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()}

/* ---------- série de jours ---------- */
function actif(){var t=jour();X.j[t]=(X.j[t]||0)+1;
  var ks=Object.keys(X.j).sort();if(ks.length>420)ks.slice(0,ks.length-420).forEach(function(k){delete X.j[k]})}
function serie(){var t=jour(),n=0,d=X.j[t]?t:plus(t,-1);while(X.j[d]){n++;d=plus(d,-1)}return n}
function record(){var ks=Object.keys(X.j).sort(),b=0,c=0,prev='';ks.forEach(function(k){c=(prev&&plus(prev,1)===k)?c+1:1;if(c>b)b=c;prev=k});return b}
function semaine(){var t=jour(),r=[];for(var i=6;i>=0;i--){var d=plus(t,-i);r.push({j:d,on:!!X.j[d],auj:i===0})}return r}

/* ---------- une réponse donnée (jeux, défi, erreurs, examen) ---------- */
function cleQ(m,i,q){return m+'|'+i+'|'+txt(q.q).slice(0,160)+'|'+(q.t==='mcq'?txt(q.ch[q.ok]):q.ans)}
function compact(q,Fx){var f=typeof Fx==='function'?Fx:String;
  return q.t==='mcq'?{t:'mcq',q:q.q,ch:q.ch.slice(),ok:q.ok,ex:q.ex||'',hint:q.hint||''}:{t:'num',q:q.q,ans:q.ans,af:q.af||f(q.ans),ex:q.ex||'',hint:q.hint||''}}
function noter(m,i,q,ok,Fx,ajouterErreur){
  actif();X.to++;if(ok)X.bo++;
  if(m&&i>=0){var s=X.s[m]=X.s[m]||{};var c=s[i]=s[i]||[0,0];c[1]++;if(ok)c[0]++}
  if(!ok&&ajouterErreur!==false&&m&&i>=0){
    var k=cleQ(m,i,q),e=null;for(var n=0;n<X.e.length;n++)if(X.e[n].k===k){e=X.e[n];break}
    if(e){e.box=0;e.due=plus(jour(),1);e.n=(e.n||1)+1}
    else{e=compact(q,Fx);e.k=k;e.m=m;e.i=i;e.box=0;e.due=plus(jour(),1);e.n=1;X.e.push(e);if(X.e.length>MAXERR)X.e.shift()}
  }
  sauver();natif();
}
/* appelé par chaque jeu après une réponse (patch.py) */
function trace(Q,q,ok,Fx){try{var i=Q&&Q.mi>=0?Q.mi:(q&&q._mi>=0?q._mi:-1);noter(slugPage(),i,q,ok,Fx,!(Q&&Q.sprint))}catch(e){}}
/* révision d'une erreur : réussie -> on l'espace, ratée -> on recommence demain */
function revoir(e,ok){
  actif();X.to++;if(ok)X.bo++;
  var s=X.s[e.m]=X.s[e.m]||{},c=s[e.i]=s[e.i]||[0,0];c[1]++;if(ok)c[0]++;
  for(var n=0;n<X.e.length;n++)if(X.e[n].k===e.k){var x=X.e[n];
    if(ok){x.box++;if(x.box>=INTER.length){X.e.splice(n,1);X.em++;sauver();natif();return 'maitrise'}x.due=plus(jour(),INTER[x.box])}
    else{x.box=0;x.due=plus(jour(),1);x.n=(x.n||1)+1}
    break}
  sauver();natif();return ok?'espace':'demain';
}
/* XPert Collège : seules les erreurs de la classe choisie (slug « 5e-… ») */
function deMaClasse(e){var c=window.REV&&REV.classe&&REV.classe();return !c||String(e.m).indexOf(c+'-')===0}
function erreurs(){return X.e.filter(deMaClasse)}
function aRevoir(){var t=jour();return X.e.filter(function(e){return e.due<=t&&deMaClasse(e)})}
function oublier(m){ // réinitialisation d'une matière (Paramètres)
  delete X.s[m];X.e=X.e.filter(function(e){return e.m!==m});sauver()}

/* ---------- défi du jour et examens ---------- */
function defiFait(){return X.d.date===jour()&&X.d.fait}
function finDefi(score,total){var t=jour();if(X.d.date===t&&X.d.fait)return false;X.d.date=t;X.d.fait=1;X.d.score=score;X.d.nb++;if(score===total)X.d.parf++;sauver();return true}
/* v2.6 : jeux (record et nombre de parties par jeu) ; renvoie true si nouveau record */
function finJeu(id,score){actif();var g=X.g[id]||{b:0,n:0},rec=score>g.b;g.n++;if(rec)g.b=score;g.d=jour();X.g[id]=g;sauver();natif();return rec}
function partiesJeux(){var n=0;for(var k in X.g)n+=X.g[k].n||0;return n}
function recordJeux(){var b=0;for(var k in X.g)if(X.g[k].b>b)b=X.g[k].b;return b}
function noteExamen(note,mode,m){X.x.push({date:jour(),note:note,mode:mode,m:m||''});if(X.x.length>40)X.x=X.x.slice(-40);sauver()}

/* ---------- XP versée dans une matière (le joueur courant de ce jeu) ---------- */
function donnerXP(cle,xp){
  var P=REV.profil();if(!P||!cle||!(xp>0))return;
  try{var d=JSON.parse(localStorage.getItem(cle))||{};if(!d.pl)d.pl={};if(d.sound===undefined)d.sound=true;
    var k=P.nom.toLowerCase();if(!d.pl[k])d.pl[k]={name:P.nom,xp:0};
    d.pl[k].xp=(+d.pl[k].xp||0)+xp;d.cur=k;localStorage.setItem(cle,JSON.stringify(d))}catch(e){}
}

/* ---------- rappel quotidien (Android) ---------- */
function aNatif(){return typeof window.XPertNatif==='object'&&window.XPertNatif!==null}
function natif(){if(!aNatif())return;try{var ks=Object.keys(X.j).sort();window.XPertNatif.activite(ks.length?ks[ks.length-1]:'',serie())}catch(e){}}
function rappel(on,h){X.r.on=!!on;if(h>=6&&h<=22)X.r.h=h|0;X.r.vu=true;sauver();
  if(aNatif()){try{window.XPertNatif.rappel(X.r.on,X.r.h)}catch(e){}}}
function autorise(){if(!aNatif())return true;try{return !!window.XPertNatif.autorise()}catch(e){return true}}

window.XP={jour:jour,plus:plus,serie:serie,record:record,semaine:semaine,noter:noter,trace:trace,revoir:revoir,erreurs:erreurs,aRevoir:aRevoir,
  oublier:oublier,defiFait:defiFait,finDefi:finDefi,noteExamen:noteExamen,finJeu:finJeu,partiesJeux:partiesJeux,recordJeux:recordJeux,donnerXP:donnerXP,aNatif:aNatif,rappel:rappel,autorise:autorise,
  etat:function(){return X},sauver:sauver,recharger:function(){X=lire()},INTER:INTER};
natif();
})();
