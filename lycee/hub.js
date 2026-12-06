/* v2.3 : outils communs aux pages « hub » (accueil, entraînement, progression) : banque de questions, badges.
   Chargé après progres.js et banque.js ; la page définit MAT (matières) avant. */
(function(){
'use strict';
var BQ=(window.BANQUE||[]).slice(),ORD=(window.MAT||[]).map(function(m){return m.slug});
if(ORD.length)BQ=BQ.filter(function(b){return ORD.indexOf(b.slug)>=0}); // v2.4 : seulement les langues choisies
BQ.sort(function(a,b){var i=ORD.indexOf(a.slug),j=ORD.indexOf(b.slug);return (i<0?99:i)-(j<0?99:j)});
function mat(slug){for(var i=0;i<BQ.length;i++)if(BQ[i].slug===slug)return BQ[i];return null}
function nomMat(slug){var M=window.MAT||[];for(var i=0;i<M.length;i++)if(M[i].slug===slug)return M[i].nom;return slug}
function lireJ(c){try{return JSON.parse(localStorage.getItem(c))}catch(e){return null}}
function joueur(cle){var P=REV.profil(),d=lireJ(cle);if(!P||!d||!d.pl)return null;return d.pl[P.nom.toLowerCase()]||null}
function chapitres(p){return p?(Array.isArray(p.m)?p.m:Array.isArray(p.stars)?p.stars:[]):[]}
function ligue(b,xp){var R=b.ranks||[[0,'']],r=0;for(var k=0;k<R.length;k++)if(xp>=R[k][0])r=k;return{i:r,nom:R[r][1],n:R.length,suiv:R[r+1]||null}}
function taux(slug,i){var s=XP.etat().s[slug];var c=s&&s[i];return c?{ok:c[0],tot:c[1],t:c[1]?c[0]/c[1]:0}:{ok:0,tot:0,t:0}}
/* bilan d'une matière */
function bilan(b){var p=joueur(b.cle),ch=chapitres(p),v=0;for(var i=0;i<b.mods.length;i++)if(ch[i]>0)v++;
  var s=XP.etat().s[b.slug]||{},ok=0,tot=0;for(var k in s){ok+=s[k][0];tot+=s[k][1]}
  var xp=p?(+p.xp||0):0;return{xp:xp,lig:ligue(b,xp),val:v,n:b.mods.length,ok:ok,tot:tot,ch:ch}}
/* points faibles : chapitres avec au moins 4 réponses et moins de 75 % de réussite */
function faibles(n){var r=[];BQ.forEach(function(b){var s=XP.etat().s[b.slug]||{};for(var k in s){var c=s[k];if(c[1]>=4&&c[0]/c[1]<.75&&b.mods[k])r.push({m:b.slug,i:+k,t:c[0]/c[1],tot:c[1],nom:b.mods[k].n})}});
  r.sort(function(a,b){return a.t-b.t||b.tot-a.tot});return r.slice(0,n||5)}

/* ---------- badges ---------- */
function exMax(){var x=XP.etat().x,m=-1;x.forEach(function(e){if(e.note>m)m=e.note});return m}
var BADGES=[
 ['ligue','Promu !','Monter d\'une ligue ou d\'un grade dans une matière',function(){return BQ.some(function(b){return bilan(b).lig.i>=1})}],
 ['curieux','Touche-à-tout','Gagner de l\'XP dans toutes les matières',function(){return BQ.length>0&&BQ.every(function(b){return bilan(b).xp>0})}],
 ['matiere','Matière à 100 %','Valider tous les chapitres d\'une matière',function(){return BQ.some(function(b){var x=bilan(b);return x.val===x.n})}],
 ['b100','100 bonnes réponses','Cumuler 100 bonnes réponses',function(){return XP.etat().bo>=100},function(){return [XP.etat().bo,100]}],
 ['b500','500 bonnes réponses','Cumuler 500 bonnes réponses',function(){return XP.etat().bo>=500},function(){return [XP.etat().bo,500]}],
 ['b1000','Mille bonnes réponses','Cumuler 1 000 bonnes réponses',function(){return XP.etat().bo>=1000},function(){return [XP.etat().bo,1000]}],
 ['s3','Lancé·e','3 jours d\'affilée',function(){return XP.record()>=3},function(){return [XP.record(),3]}],
 ['s7','Une semaine pile','7 jours d\'affilée',function(){return XP.record()>=7},function(){return [XP.record(),7]}],
 ['s30','Inarrêtable','30 jours d\'affilée',function(){return XP.record()>=30},function(){return [XP.record(),30]}],
 ['d1','Premier défi','Terminer un défi du jour',function(){return XP.etat().d.nb>=1}],
 ['d7','Habitué·e du défi','Terminer 7 défis du jour',function(){return XP.etat().d.nb>=7},function(){return [XP.etat().d.nb,7]}],
 ['dp','Défi parfait','Réussir un défi du jour 10 sur 10',function(){return XP.etat().d.parf>=1}],
 ['e10','Plus jamais ça','Maîtriser 10 de ses erreurs',function(){return XP.etat().em>=10},function(){return [XP.etat().em,10]}],
 ['e50','Chasseur d\'erreurs','Maîtriser 50 de ses erreurs',function(){return XP.etat().em>=50},function(){return [XP.etat().em,50]}],
 ['j1','À toi de jouer','Terminer une partie dans les Jeux',function(){return XP.partiesJeux()>=1}],
 ['j25','Joueur·se assidu·e','Terminer 25 parties dans les Jeux',function(){return XP.partiesJeux()>=25},function(){return [XP.partiesJeux(),25]}],
 ['j800','Champion·ne','Marquer au moins 800 points à un jeu',function(){return XP.recordJeux()>=800},function(){return [XP.recordJeux(),800]}],
 ['n10','La moyenne','Avoir au moins 10/20 à un '+(window.EXAMEN||'examen'),function(){return exMax()>=10}],
 ['n16','Très bien !','Avoir au moins 16/20 à un '+(window.EXAMEN||'examen'),function(){return exMax()>=16}],
 ['n20','20 sur 20','Avoir 20/20 à un '+(window.EXAMEN||'examen'),function(){return exMax()>=20}]
];
/* vérifie les badges, enregistre les nouveaux, renvoie la liste des nouveaux */
function badges(){var X=XP.etat(),nv=[];BADGES.forEach(function(b){var ok=false;try{ok=b[3]()}catch(e){}if(ok&&!X.b[b[0]]){X.b[b[0]]=XP.jour();nv.push(b)}});if(nv.length)XP.sauver();return nv}

/* ---------- tirages ---------- */
function graine(s){var h=1779033703^s.length;for(var i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}
  return function(){h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return (h>>>0)/4294967296}}
function melange(a,R){R=R||Math.random;a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function tirer(slug,i,R,vus){var b=mat(slug);if(!b||!b.mods[i])return null;var qs=b.mods[i].q;if(!qs.length)return null;
  for(var t=0;t<12;t++){var q=qs[Math.floor((R||Math.random)()*qs.length)],k=slug+i+q.q;if(!vus||!vus[k]){if(vus)vus[k]=1;return{m:slug,i:i,q:q}}}
  return null}

window.HUB={BQ:BQ,mat:mat,nomMat:nomMat,joueur:joueur,chapitres:chapitres,ligue:ligue,taux:taux,bilan:bilan,faibles:faibles,
  BADGES:BADGES,badges:badges,graine:graine,melange:melange,tirer:tirer};
})();
