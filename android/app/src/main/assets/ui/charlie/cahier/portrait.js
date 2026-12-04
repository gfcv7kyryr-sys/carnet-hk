/* Mise en page portrait des pages du cahier.
   Les pages sont dessinées en paysage (1280×800). En portrait (tablette tenue debout), la feuille devient 800×1280 :
   les éléments sont regroupés par blocs (moitié gauche / moitié droite, ou blocs propres au type de page),
   puis chaque bloc est mis à l'échelle et déplacé avec les propriétés CSS « translate » et « scale » (sans toucher aux
   positions d'origine, donc le paysage reste identique). */
(function(){
  var PW=800,PH=1280,LW=1280,LH=800;
  var P=function(){return innerHeight>innerWidth*1.02};
  window.SW=LW;window.SH=LH;
  var cur='';
  var ID=function(i){return document.getElementById(i)};
  function box(el){var q=el.style,f=parseFloat;return {l:f(q.left)||0,t:f(q.top)||0,w:f(q.width)||0,h:f(q.height)||0}}
  function placeGroup(els,tx,ty,s,ox,oy){ /* point source (x,y) → (tx+s*(x-ox), ty+s*(y-oy)) pour chaque élément */
    els.forEach(function(e){var b=box(e),o=origin(e,b);
      /* l'échelle s'applique autour de l'origine de transformation de l'élément (parfois décentrée) : on compense pour que le coin haut-gauche tombe au bon endroit */
      e.style.translate=(tx+s*(b.l-ox)-b.l-(1-s)*o[0])+'px '+(ty+s*(b.t-oy)-b.t-(1-s)*o[1])+'px';e.style.scale=s});}
  function origin(e,b){var v=(getComputedStyle(e).transformOrigin||'').split(' '),f=function(t,full){return /%$/.test(t)?parseFloat(t)/100*full:(parseFloat(t)||0)};
    return [f(v[0]||'50%',b.w),f(v[1]||'50%',b.h)]}
  function bbox(els){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;els.forEach(function(e){var b=box(e);
      x0=Math.min(x0,b.l);y0=Math.min(y0,b.t);x1=Math.max(x1,b.l+b.w);y1=Math.max(y1,b.t+b.h)});return {x0:x0,y0:y0,x1:x1,y1:y1,w:x1-x0,h:y1-y0}}
  function fitZone(els,zx,zy,zw,zh,maxS,align){ /* centre le bloc dans la zone, échelle la plus grande qui y tient */
    if(!els.length)return;var core=els.filter(function(e){var q=box(e);return !(q.w>=1100&&q.h>=700)}),b=bbox(core.length?core:els),s=Math.min(zw/b.w,zh/b.h,maxS||1.3);
    var tx=zx+(zw-b.w*s)/2,ty=zy+(align==='top'?0:(zh-b.h*s)/2);placeGroup(els,tx,ty,s,b.x0,b.y0)}
  function reset(){document.querySelectorAll('.el,#fond .in').forEach(function(e){e.style.translate='';e.style.scale=''});
    ['stage','sheet','ovl','fixed','light','grain'].forEach(function(i){var e=ID(i);if(!e)return;e.style.width='';e.style.height='';if(i==='ovl'&&e.dataset.t0!==undefined){e.style.transform=e.dataset.t0;e.style.transformOrigin=e.dataset.o0}});
    var f=ID('fond');if(f){f.style.width='';f.style.height='';var n=f.querySelector('.in');if(n){n.style.transform='';n.style.width='';n.style.height='';n.style.transformOrigin=''}}
    var v=ID('voile');if(v){v.style.left='';v.style.top='';v.style.width='';v.style.height=''}
    document.documentElement.classList.remove('port')}
  var CFG=window.PORTRAIT_LAYOUTS||{};
  window.PORTRAIT_LAYOUTS=CFG;
  function kind(){var m=location.pathname.match(/\d+-(?:j\d+-)?([a-z]+)\.html/);return m?m[1]:''}
  function apply(){
    var p=P();SW=p?PW:LW;SH=p?PH:LH;var key=p?'p':'l';
    if(key!==cur){cur=key;reset();if(p)build()}
    if(window.fit)window.fit()}
  function build(){
    document.documentElement.classList.add('port');
    ['stage','sheet','ovl','fixed','light','grain'].forEach(function(i){var e=ID(i);if(e){e.style.width=PW+'px';e.style.height=PH+'px'}});
    var f=ID('fond');if(f){f.style.width=PW+'px';f.style.height=PH+'px';var n=f.querySelector('.in');
      if(n){n.style.width=LW+'px';n.style.height=LH+'px';n.style.transformOrigin='0 0';n.style.transform='translateX('+PW+'px) rotate(90deg)'}}
    /* surcouche (carte retournée, visionneuse…) : zoom d'origine retiré, centrée et agrandie à la largeur de l'écran */
    var o=ID('ovl');if(o){if(o.dataset.t0===undefined){o.dataset.t0=o.style.transform;o.dataset.o0=o.style.transformOrigin}o.style.transform='none';
      var v=ID('voile');if(v){v.style.left='-40px';v.style.top='-40px';v.style.width=(PW+80)+'px';v.style.height=(PH+80)+'px'}
      var oe=[].slice.call(o.querySelectorAll('.el')).filter(function(e){return e.id!=='voile'});
      var spec=(CFG[kind()]||{}).ovl;
      if(spec&&spec.pad!==undefined)fitZone(oe,spec.pad,spec.pad,PW-2*spec.pad,PH-2*spec.pad,spec.max||1.2);else fitZone(oe,20,20,PW-40,PH-40,1.2)}
    /* coins tournants et marque-page */
    var cp=ID('coin-precedent'),cs=ID('coin-suivant');
    if(cp)cp.style.translate='0px '+(PH-LH)+'px';if(cs)cs.style.translate=(PW-LW)+'px '+(PH-LH)+'px';
    var sheet=ID('sheet'),els=[].slice.call(sheet.querySelectorAll('.el')).filter(function(e){return e.id!=='fond'});
    var c=CFG[kind()];
    if(c&&c.build)c.build({els:els,ID:ID,box:box,bbox:bbox,placeGroup:placeGroup,fitZone:fitZone,PW:PW,PH:PH});
    else auto(els)}
  /* repli : moitié gauche en haut, moitié droite en bas */
  function auto(els){var L=[],R=[];els.forEach(function(e){var b=box(e);(b.l+b.w/2<640?L:R).push(e)});
    fitZone(L,20,20,PW-40,PH/2-30,1.25);fitZone(R,20,PH/2+10,PW-40,PH/2-30,1.25)}
  window.PORTRAIT_API={apply:apply};
  addEventListener('resize',function(){apply()});
  document.addEventListener('DOMContentLoaded',function(){window.fit&&0;apply()});
})();

/* ---- dispositions portrait par type de page ---- */
(function(){
  var C=window.PORTRAIT_LAYOUTS;
  var pick=function(els,ids){return els.filter(function(e){return ids.indexOf(e.id)>=0})};
  var pre=function(els,p){return els.filter(function(e){return e.id.indexOf(p)===0})};
  /* matin : étiquette et titre en haut ; Xiao Long, post-it et mot du jour en bande ; la lettre de Mamie en bas */
  C.matin={build:function(a){
    var E=a.els,A=pick(E,['etiquette-jour','etiquette-jour-txt','date','titre']),X=pick(E,['xl']),PS=pick(E,['postit','postit-texte']),M=pre(E,'mot-');
    var used=A.concat(X,PS,M),R=E.filter(function(e){return used.indexOf(e)<0});
    a.fitZone(A,100,10,680,250,1.3,'top');
    a.placeGroup(X,26,268,1.05,96,246);
    a.fitZone(PS,350,268,430,190,1.25);
    a.fitZone(M,350,470,430,172,1.0,'top');
    a.fitZone(R,60,668,680,590,1.0)}};

  /* cherche et trouve : titre, grande scène, texte d'aide, puis la liste à cocher à gauche et le compteur avec Xiao Long à droite */
  C.cherche={build:function(a){
    var E=a.els,has=function(id,pf){return pf.some(function(p){return id.indexOf(p)===0})};
    var A=pick(E,['titre','lieu']),I=pick(E,['intro']),K=pick(E,['compteur','bravo','xl']);
    var S=E.filter(function(e){return e.id==='scene'||has(e.id,['coin-photo','btn-plein'])||/^anneau-\d$/.test(e.id)});
    var Lst=E.filter(function(e){return e.id==='feuille'||has(e.id,['scotch-feuille','liste-titre','rang-','miniature-','libelle-','case-','coche-'])});
    a.fitZone(A,100,14,660,112,1.25,'top');
    a.fitZone(S,24,128,752,590,1.0,'top');
    a.fitZone(I,40,722,720,70,1.15,'top');
    a.fitZone(Lst,36,806,330,430,1.05,'top');
    a.fitZone(K,392,860,380,380,1.5)}};

  /* souvenirs : un collage de photos ; on le coupe en trois paquets cohérents (gauche, milieu, droite) puis on les range sur deux rangées */
  C.souvenirs={build:function(a){
    var E=a.els,has=function(id,pf){return pf.some(function(p){return id.indexOf(p)===0})};
    var T=pick(E,['titre','sous-titre']);
    var P1=E.filter(function(e){return has(e.id,['photo-xl','legende-xl','etiquette-jour'])});
    var P3=pick(E,['polaroid','trombone','photo-dechiree','washi-3','tampon-2']);
    var used=T.concat(P1,P3),P2=E.filter(function(e){return used.indexOf(e)<0});
    a.fitZone(T,100,12,660,106,1.3,'top');
    a.fitZone(P1,128,122,296,620,.86,'top');
    a.fitZone(P3,448,122,234,620,.86,'top');
    a.fitZone(P2,110,716,580,548,.9,'top')}};

  /* sommaire : les 13 cartes et les deux étiquettes redistribuées sur 3 colonnes */
  C.sommaire={build:function(a){
    var E=a.els,g=function(id){return E.filter(function(e){return e.id===id||e.id.indexOf(id+'-')===0&&!/^carte-\d+-\d/.test(e.id)})};
    a.fitZone(pick(E,['titre','sous-titre']),100,14,660,112,1.3,'top');
    var cw=240,ch=212,x0=40,y0=140,cells=[];
    for(var i=1;i<=13;i++){var col=(i-1)%3,row=Math.floor((i-1)/3);
      a.fitZone(pick(E,['carte-'+i,'carte-'+i+'-scotch','pastille-'+i]),x0+col*cw,y0+row*ch,cw-8,ch-12,1.12,'top')}
    [0,1].forEach(function(k){a.fitZone(pick(E,['etiquette-'+k,'etiquette-'+k+'-txt']),x0+(k+1)*cw,y0+4*ch+10,cw-8,ch-30,.95,'top')})}};
})();
