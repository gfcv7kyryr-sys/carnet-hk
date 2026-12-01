{
const I=id=>`a/${id}.webp`;
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.7l-5.6 3.1 1.3-6.2L3 9.3l6.3-.7z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';
const stars=n=>'<span class="stars">'+STAR.repeat(n)+'</span>';
const WX={Soleil:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/></svg>',
 Nuages:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path d="M7 18.5h10.2a3.8 3.8 0 0 0 .4-7.6 5.3 5.3 0 0 0-10.2-1.2A4.4 4.4 0 0 0 7 18.5z"/></svg>',
 Pluie:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14.5h10.2a3.6 3.6 0 0 0 .4-7.2 5 5 0 0 0-9.7-1.1A4.2 4.2 0 0 0 7 14.5z"/><path d="M8.5 17.5l-1 2.5M12.5 17.5l-1 2.5M16.5 17.5l-1 2.5"/></svg>',
 Vent:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M3 9h11.5a2.5 2.5 0 1 0-2.5-2.5M3 13h15.5a2.5 2.5 0 1 1-2.5 2.5M3 17h8"/></svg>'};
const wx=()=>'<div class="wx">'+Object.entries(WX).map(([k,v])=>`<div>${v}${k}</div>`).join('')+'</div>';
let uid=0;
function wavy(cx,cy,r,n){let d='';for(let i=0;i<=n*4;i++){const a=i/(n*4)*Math.PI*2,rr=r+(i%2?1.6:-1.6);d+=(i?'L':'M')+(cx+rr*Math.cos(a)).toFixed(1)+','+(cy+rr*Math.sin(a)).toFixed(1);}return d+'Z';}
function stampSVG(name,zh,date){
  const id='s'+(uid++),col='var(--red)',z=zh.slice(0,4),fs=z.length>3?13:z.length>2?15:18;
  const nm=name.replace(/^(Le |La |Les |L')/,'').toUpperCase();
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><path id="${id}a" d="M 15,50 a 35,35 0 1,1 70,0"/><path id="${id}b" d="M 13,50 a 37,37 0 0,0 74,0"/></defs><g filter="url(#rough)" opacity=".9"><path d="${wavy(50,50,46,22)}" fill="none" stroke="${col}" stroke-width="2"/><circle cx="50" cy="50" r="39" fill="none" stroke="${col}" stroke-width=".8"/><text font-family="Nunito,sans-serif" font-weight="800" font-size="${nm.length>18?6.2:7.6}" letter-spacing="1.3" fill="${col}"><textPath href="#${id}a" startOffset="50%" text-anchor="middle">${nm}</textPath></text><text font-family="Nunito,sans-serif" font-weight="700" font-size="6.4" letter-spacing="1.4" fill="${col}" dominant-baseline="hanging"><textPath href="#${id}b" startOffset="50%" text-anchor="middle">CHARLIE · ${date}</textPath></text><text x="50" y="51" text-anchor="middle" dominant-baseline="central" font-family="Noto Serif TC,serif" font-weight="700" font-size="${fs}" fill="${col}">${z}</text></g></svg>`;
}
const stamp=(p,d,css)=>p.stamp?`<div class="stamp simg" style="${css}"><img src="${I(p.stamp)}" alt=""></div>`:`<div class="stamp" style="${css}">${stampSVG(p.name,p.zh,d.d)}</div>`;
const ph=(label,cls='')=>`<figure class="ill ph ${cls}"><span>Illustration 3D à générer</span><b>${label}</b></figure>`;
const pic=(id,label,cls='')=>id?`<figure class="ill ${cls}"><img src="${I(id)}" alt=""></figure>`:ph(label||'',cls);
const obj=(p,css)=>p.obj?`<div class="obj" style="${css}"><img src="${I(p.obj)}" alt=""></div>`:`<div class="obj slot" style="${css}"><b>${p.objl||''}</b></div>`;
let poseI=0;const pose=()=>XLPOSES[(poseI++)%XLPOSES.length];
const xl=(css,id)=>`<div class="xl" style="${css}"><img src="${I(id||pose())}" alt=""></div>`;
const kickOf=d=>`${d.dest} · Jour ${d.n}`;
const head=(p,kick,side)=>`<header class="head"><div class="kick">${kick}</div><h2 class="title">${p.name}</h2><div class="sub">${p.sub}</div><div class="zhn">${p.zh}</div></header>`;
const figs=(p,col)=>`<div class="figs"${col?' style="flex-direction:column;gap:6px;margin:0"':''}>${p.figs.map(f=>`<div class="fig"><b${f[0].length>5?' style="font-size:10px"':''}>${f[0]}</b><small>${f[1]}</small></div>`).join('')}</div>`;
const anec=p=>`<div class="anec"><span class="rub">Le savais-tu ?</span><p class="small">${p.anec}</p></div>`;
const foot=(p,space)=>`<div class="foot${space?' xlspace':''}"><div class="mis"><span class="cb"></span><p class="small"><span class="rub">Petite mission</span>${p.mis}</p></div><div class="avis"><em>J'ai aimé</em>${stars(5)}</div></div>`;
const short=s=>s.replace(/^(Le |La |Les |L')/,'');


/* ====== v2 : un seul Xiao Long par double page, posé par l'assemblage ====== */
const XLTR=()=>'',XLBR=()=>'',corner=()=>'';
const LN=n=>'<div class="lines">'+'<i></i>'.repeat(n)+'</div>';
const AR_=id=>(window.AR&&AR[id])||0.8;
const FG=(figs,col)=>`<div class="fgs${col?' col':''}">${figs.map(f=>`<div class="fg"><b${f[0].length>6?' class="sm"':''}>${f[0]}</b><small>${f[1]}</small></div>`).join('')}</div>`;
const IM=(id,css='')=>`<img src="${I(id)}" alt="" style="${css}">`;
const footP=p=>`<div class="foot"><div class="mis"><span class="cb"></span><p class="small"><span class="rub">Petite mission</span>${p.mis}</p></div><div class="avis"><em>J'ai aimé</em>${stars(5)}</div></div>`;
const objP=(v,css)=>v.obj?`<div class="obj2" style="${css}"><img src="${I(v.obj)}" alt=""></div>`:'';
const stampP=(v,d,css)=>v.stamp?`<div class="stamp2" style="${css}"><img src="${I(v.stamp)}" alt=""></div>`:`<div class="stamp2 svg" style="${css}">${stampSVG(v.name,v.zh,d.d)}</div>`;
let plI=0;
const headP=(v,d)=>`<header class="head hs"><div class="kick">${kickOf(d)}</div><h2 class="title">${v.name}</h2><div class="sub">${v.sub}</div><div class="zhn">${v.zh}</div>${v.stamp?`<div class="stamp3"><img src="${I(v.stamp)}" alt=""></div>`:`<div class="stamp3 svg">${stampSVG(v.name,v.zh,d.d)}</div>`}</header>`;
function place(d,p0,side){
  const v=Object.assign({},p0,VIS[p0.name]||{});
  const flip=(plI++)%2===1;
  const main=v.img||(v.imgs&&v.imgs[0]);const ar=main?AR_(main):0.8;
  let block='',row=true;
  const cap=`${short(v.name)} · ${d.d.slice(0,5)}`;
  const sideCol=()=>`<div class="vside">${objP(v,'')}${FG(v.figs,1)}</div>`;
  const wide=main&&ar>1.15&&['portrait','arch','polaroid','square'].includes(v.vis);
  const pola=(id,w,h,rot,c)=>`<div class="pola" style="width:${w+14}px;transform:rotate(${rot}deg)">${IM(id,`width:${w}px;height:${h}px`)}<div class="cap">${c}</div></div>`;
  if(!main){
    block=`<div class="vrow${flip?' rev':''}"><div class="vis"><figure class="ill ph" style="width:160px;height:200px;border-radius:14px"><span>Illustration à générer</span><b>${v.ill||''}</b></figure></div>${sideCol()}</div>`;row=false;
  }else if(wide){
    const h=Math.min(156,342/ar),w=Math.round(h*ar);
    const inner=v.vis==='polaroid'?pola(main,w-14,Math.round((w-14)/ar),-1.5,cap):IM(main,`width:${w}px;height:${h}px;display:block;${v.vis==='arch'?`border-radius:${w/2}px ${w/2}px 14px 14px`:'border-radius:14px'}`);
    block=`<div class="vwide">${inner}</div>`;
  }else switch(v.vis){
    case 'portrait':case 'arch':case 'polaroid':case 'square':{
      const sq=v.vis==='square'||ar>0.92;const w=sq?164:150,h=Math.round(w/ar);
      let inner;
      if(v.vis==='polaroid'||v.vis==='square')inner=pola(main,w,h,flip?2:-2,cap);
      else if(v.vis==='arch')inner=IM(main,`width:${w}px;height:${h}px;border-radius:${w/2}px ${w/2}px 16px 16px;display:block`);
      else inner=IM(main,`width:${w}px;height:${h}px;border-radius:14px;display:block`);
      block=`<div class="vrow${flip?' rev':''}"><div class="vis">${inner}</div>${sideCol()}</div>`;row=false;break;}
    case 'specimen':
      block=`<div class="vrow${flip?' rev':''}"><div class="vis spec">${IM(main,'width:176px;height:auto;display:block')}</div>${sideCol()}</div>`;row=false;break;
    case 'duo':{
      const w1=148,h1=Math.round(w1/AR_(v.img)),a2=AR_(v.img2),w2=a2>1?156:112,h2=Math.round(w2/a2);
      block=`<div class="vduo${flip?' rev':''}">${IM(v.img,`width:${w1}px;height:${h1}px;border-radius:14px;display:block`)}${pola(v.img2,w2,h2,flip?-3:3,v.cap2||'en détail')}</div>`;break;}
    case 'trio':{
      const [a,b,c]=v.imgs;const wa=136,ha=Math.round(wa/AR_(a)),hb=Math.round((ha-8)/2),wb=Math.round(hb*AR_(b));
      block=`<div class="vtrio">${IM(a,`width:${wa}px;height:${ha}px;border-radius:12px;display:block`)}<div class="t2">${IM(b,`width:${wb}px;height:${hb}px;border-radius:12px;display:block`)}${IM(c,`width:${wb}px;height:${hb}px;border-radius:12px;display:block;margin-top:8px`)}</div></div>`;break;}
    case 'postcard':{
      const pw=ar>1?176:122,ph=Math.round(pw/ar);
      const tim=`<div class="timbre2 zh">${v.zh[0]}</div>`;
      block=`<div class="vpost" style="height:${ph+40}px"><div class="pc-front" style="width:${pw+14}px">${IM(main,`width:${pw}px;height:${ph}px`)}<div class="cap">${d.dest}</div></div>
       <div class="pc-back">${tim}<p class="msg">${v.card}</p><i></i><i></i><i></i><small>Charlie · ${d.d}</small></div></div>`;break;}
  }
  const figRow=row?`<div class="frow">${FG(v.figs)}${v.obj?`<div class="obj2 inrow"><img src="${I(v.obj)}" alt=""></div>`:''}</div>`:'';
  return `<div class="safe">${headP(v,d)}${block}<p class="txt">${v.txt}</p>${figRow}${anec(v)}${footP(v)}</div>`;
}
function souvenirs(d,side,withDraw){
  const S=(t,n)=>`<div class="sv"><span class="rub">${t}</span>${LN(n)}</div>`;
  return `<div class="safe"><header class="head"><div class="kick">Jour ${d.n} · Le soir venu</div><h2 class="title">Une journée à garder en mémoire</h2></header>
  ${S('Mon plus beau souvenir',3)}${S("Ce qui m'a surprise",2)}${S('Les petits mots de Charlie',2)}${S('Un instant en famille',2)}
  <div class="svboxes${withDraw?'':' one'}"><!--XL--><div class="slotbox tres"><b>Mon petit trésor du jour</b><span>un ticket, une feuille, une gommette…</span></div>${withDraw?`<div class="slotbox tres"><b>Un petit dessin</b><span>si l'envie est là</span></div>`:''}</div></div>`;
}
function dessinJour(d){return `<div class="safe"><header class="head"><div class="kick">Jour ${d.n} · Place aux crayons</div><h2 class="title">Le dessin du jour</h2><div class="sub">Rien d'obligatoire : un trait, un gribouillis, ou toute une scène.</div></header><div class="slotbox dframe" style="flex:1 1 auto;flex-shrink:1;margin-top:10px;position:relative"><!--XL--></div></div>`;}
/* ---------- ouverture du jour ---------- */
function opening(d){
  const big=(typeof OPENXL!=='undefined'&&OPENXL[d.n])||pose();
  return `<div class="bleed">${d.hero?`<figure class="ill"><img src="${I(d.hero)}" style="object-position:center ${(typeof HEROPOS!=='undefined'&&HEROPOS[d.n])||'50%'}" alt=""></figure>`:ph(d.heroL,'c" style="width:100%;height:100%')}</div>
  <div class="safe open"><div class="daynum">${d.n}</div><div class="kick">Jour ${d.n} · ${d.date}</div><h1>${d.titre}</h1><div class="dest">${d.dest} · <span class="zh" style="color:var(--red)">${d.destzh}</span></div>
  <p class="intro"><img class="xlfloat" src="${I(big)}" style="shape-outside:url(${I(big)});width:${Math.round(Math.min(160,Math.max(104,128*AR_(big))))}px" alt="">${d.intro}</p></div>`;
}
function smoothPath(pts){let d=`M${pts[0][0]},${pts[0][1]}`;
  for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
    const c1=[p1[0]+(p2[0]-p0[0])/3,p1[1]+(p2[1]-p0[1])/3],c2=[p2[0]-(p3[0]-p1[0])/3,p2[1]-(p3[1]-p1[1])/3];
    d+=` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;}return d;}
const POS={7:[[46,34],[178,30],[284,92],[166,150],[46,196],[150,276],[282,262]],6:[[50,40],[190,30],[280,120],[150,170],[46,262],[240,276]],5:[[56,50],[210,40],[276,160],[120,200],[226,290]],4:[[60,60],[250,60],[90,200],[246,270]],3:[[70,70],[250,150],[100,280]],2:[[84,100],[236,250]]};
const NUM=['','Une','Deux','Trois','Quatre','Cinq','Six','Sept'];
function program(d){
  const W=322,H=330,pos=POS[d.places.length];
  const th=p0=>{const p=Object.assign({},p0,VIS[p0.name]||{});const t=p.thumb||p.obj;return t?`<span class="thumb real"><img src="${I(t)}" alt=""></span>`:`<span class="thumb">${p.zh[0]}</span>`;};
  const fil=`<div class="fil"><svg viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="${smoothPath(pos)}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray=".1 7" stroke-linecap="round"/></svg>`+
   pos.map(([x,y],i)=>{const p=d.places[i];return `<div style="position:absolute;left:${x/W*100}%;top:${y/H*100}%;transform:translate(-50%,-34px);width:104px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:3px">${th(p)}<div class="sname"><span style="color:var(--red);font-family:var(--title)">${i+1}.</span> ${p.name}</div><div class="szh">${p.zh}</div></div>`}).join('')+`</div>`;
  return `<div class="safe"><header class="head"><div class="kick">Jour ${d.n} · ${NUM[d.places.length]} étapes</div><h2 class="title">Le chemin du jour</h2></header>${fil}<div class="wave"></div>
   <div class="bottom" style="position:relative"><!--XL--><div class="mot"><span class="lbl">Le mot du jour</span><div style="display:flex;gap:10px;align-items:center"><span class="big"${d.mot.zh.length>2?' style="font-size:26px"':''}>${d.mot.zh}</span><div><div class="fr">${d.mot.fr}</div><div class="pr">${d.mot.rom} · ${d.mot.pr}</div></div></div></div><div><span class="lbl">Le temps qu'il fait</span>${wx()}</div></div>${XLTR()}</div>`;
}
function destV(k){const D=DEST[k];return `<div class="bleed" style="height:auto;bottom:0"><figure class="ill" style="width:100%;height:100%"><img src="${I(D.img)}" alt=""></figure></div><div class="destname"><div>${D.name}</div><span class="zh">${D.zh}</span></div>`;}
function destR(k){const D=DEST[k];return `<div class="safe"><header class="head"><div class="kick">${D.kick}</div><h2 class="title" style="font-size:40px;display:inline-block">${D.name}</h2><div class="zhn" style="font-size:30px;margin-top:4px">${D.zh}</div><div class="sub" style="color:var(--muted);font-weight:600">${D.rom}</div></header>
  <p class="txt" style="font-size:12.6px;line-height:1.52">${D.txt}</p><p class="small" style="margin-top:8px;color:var(--acc);font-weight:700">${D.mean}</p>
  ${FG(D.figs)}
  ${MAPS[k]?`<figure class="dmap"><img src="${I(MAPS[k])}" alt=""><figcaption>Où se trouve ${D.name.replace(/^Le /,'le ')}</figcaption></figure>`:`<div class="slotbox" style="margin-top:auto;height:150px">Petite carte : où se trouve ${D.name.replace(/^Le /,'le ')}</div>`}${XLTR()}</div>`;}

/* ---------- début et fin ---------- */
function titlePage(){return `<div class="safe" style="align-items:center;text-align:center;justify-content:center"><div class="kick">Volume 1</div><h1 class="title" style="font-size:40px;margin:10px 0 6px">Le carnet de voyage<br>de Charlie</h1><div class="sub" style="font-size:14px">Hong Kong · Macao · Chine du Sud</div><div class="zhn" style="font-size:16px;margin-top:6px">香港 · 澳門 · 广东 · 广西</div><img src="${I('X_cv_valises')}" style="width:240px;max-height:270px;object-fit:contain;margin:16px 0 10px" alt=""><div class="small" style="color:var(--muted)">du 21 février au 5 mars 2027</div></div>`;}
function moi(){const F=[["Je m'appelle",""],["J'ai","3 ans et demi"],["J'habite à",""],["Mon signe chinois","le Lapin 兔"],["Ma couleur préférée",""],["Ce que j'ai hâte de voir",""]];
 return `<div class="safe"><header class="head"><div class="kick">Avant le départ</div><h2 class="title">Moi, Charlie</h2></header>
 <div style="display:grid;grid-template-columns:150px 1fr;gap:16px;margin-top:6px"><div class="slotbox" style="height:170px;text-align:center;padding:10px">Mon autoportrait</div><div style="display:flex;flex-direction:column;gap:12px">${F.map(f=>`<div><span class="rub" style="font-size:11px">${f[0]}</span><div style="border-bottom:1px solid var(--rule);min-height:16px;font-size:11px">${f[1]}</div></div>`).join('')}</div></div>
 <div style="margin-top:18px"><span class="rub">Ma main avant le voyage</span><div class="slotbox" style="height:130px;margin-top:6px">On trace le contour de la main</div></div>${XLBR()}</div>`;}
function overview(){return `<div class="safe"><header class="head"><div class="kick">Le voyage</div><h2 class="title">Treize jours en Chine du Sud</h2></header>
 <img src="${I('B005')}" style="width:236px;margin:0 auto;display:block" alt="">
 <ol class="iti">${DAYS.map(d=>`<li><b>${d.n}</b><span>${d.date.replace(/ 2027/,'').replace(/^(\w+) /,(m,a)=>a.slice(0,3)+'. ')}</span><em>${d.dest}</em></li>`).join('')}</ol>${XLTR()}</div>`;}
function favs(){const F=["L'animal","Le plat","Le lieu","Le moment","Le transport","Le mot chinois"];return `<div class="safe"><header class="head"><div class="kick">À la fin du voyage</div><h2 class="title">Mes préférés</h2></header><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:8px;flex:1 1 auto;flex-shrink:1">${F.map(f=>`<div class="slotbox" style="flex-direction:column;justify-content:flex-start;align-items:stretch;padding:10px;text-transform:none;letter-spacing:0;font:600 12px var(--title);color:var(--acc)">${f}</div>`).join('')}</div>${XLTR()}</div>`;}
function mots(){return `<div class="safe"><header class="head"><div class="kick">Treize mots, treize jours</div><h2 class="title">Mes nouveaux mots</h2></header><div class="motgrid">${DAYS.map(d=>`<div><span class="zh">${d.mot.zh}</span><b>${d.mot.fr}</b><small>${d.mot.rom}</small></div>`).join('')}</div>${XLBR()}</div>`;}
function phrases(){return `<div class="safe"><header class="head"><div class="kick">Notées en route</div><h2 class="title">Les phrases drôles</h2></header>${[1,2,3,4,5].map(()=>`<div style="margin-top:12px">${LN(2)}<div style="text-align:right;font-size:9px;color:var(--muted);margin-top:4px">le ……… à ………</div></div>`).join('')}${XLTR()}</div>`;}
function dessins(){return `<div class="safe"><header class="head"><div class="kick">Place aux crayons</div><h2 class="title">Mes dessins du voyage</h2></header><div class="slotbox" style="flex:1 1 auto;flex-shrink:1;margin-top:6px;position:relative">Une grande page pour dessiner<!--XL--></div>${XLBR()}</div>`;}
function lettre1(){return `<div class="safe lettre"><header class="head"><div class="kick">Une lettre pour plus tard</div><h2 class="title">La lettre des papas</h2></header>${LETTRE.slice(0,4).map((t,i)=>`<p${i===0?' class="salut"':''}>${t}</p>`).join('')}${XLBR()}</div>`;}
function lettre2(){return `<div class="safe lettre" style="padding-top:64px">${LETTRE.slice(4).map(t=>`<p>${t}</p>`).join('')}<p class="sign">Tes papas,<br>Jonas et Éric</p><div class="slotbox" style="margin-top:auto;height:120px">Une photo ou deux signatures</div>${XLTR()}</div>`;}
function fin(){return `<div class="safe" style="align-items:center;justify-content:center;text-align:center"><img src="${I('X_lie')}" style="width:200px" alt=""><h2 class="title" style="font-size:30px;margin-top:14px">Fin du premier voyage</h2><p class="small" style="margin-top:8px;color:var(--muted);max-width:250px">La suite dans le volume 2… où partirons-nous la prochaine fois ?</p><div class="slotbox" style="width:240px;height:70px;margin-top:20px">La prochaine destination</div></div>`;}



function saveurs(k){
  const part=PLATS.slice(k*5,k*5+5);
  const hd=k===0?`<header class="head" style="position:relative"><!--XL--><div class="kick">À goûter pendant le voyage</div><h2 class="title">Le carnet des saveurs</h2><div class="sub">Vingt plats, et l'avis de Charlie sur chacun.</div></header>`:`<header class="head" style="position:relative"><!--XL--><div class="kick">Le carnet des saveurs · ${k+1} / 4</div><h2 class="title">${['','Encore des bouchées','De Macao à Canton','Jusqu\'au Guangxi'][k]}</h2></header>`;
  return `<div class="safe">${hd}<div class="plats">${part.map(p=>`<div class="plat"><img src="${I(p.img)}" alt=""><div class="pt"><b>${p.fr}</b> <span class="zh">${p.zh}</span><p>${p.d}</p></div><div class="pa"><span class="rub">L'avis de Charlie</span>${stars(5)}<div class="pl"><span>le</span><i></i></div></div></div>`).join('')}</div></div>`;
}
/* ---------- couverture v2 ---------- */
const STAMPS=['t024','C01_1','C40_1','t025','C41_1','C03_3','t035','C14_1','C02_2','t065','C44_2','C41_3','t034','C03_2','C40_3','t068','C01_3','C14_2'];
const SPINE=`<div class="spine porc2"><img class="pat" src="${I('N_spine')}" alt=""><span class="vol">1</span><span class="sptxt dark">Le carnet de voyage de Charlie · Hong Kong et Chine du Sud</span><span></span></div>`;
const TITLE=(c1,c2)=>`<h1 class="ctitle"><span style="color:${c1}">Le carnet de voyage</span><span class="big" style="color:${c2}">de Charlie</span></h1>`;
const VOLC=['#D2514A','#DD7146','#D3A445','#93A04A','#4E8A5C','#24604C','#2B6E7E','#3A5A8C'];
const VOLN=['Hong Kong et Chine du Sud','prochain voyage','','','','','',''];
function spineW(n,pos){return `<div class="spine sw ${pos}" style="--vc:${VOLC[n-1]}"><span class="band"><b>${n}</b></span><span class="sptxt">${n===1?'Le carnet de voyage de Charlie · Hong Kong et Chine du Sud':'Le carnet de voyage de Charlie · '+(n===2?'…':'')}</span><span class="xs">${n===1?`<img src="${I('X_sit')}" alt="">`:''}</span></div>`;}
function cover(v){
  if(v==='COL'){
    const row=pos=>`<div class="shelf">${VOLC.map((c,i)=>`<div class="mini ${pos}${i?' fut':''}" style="--vc:${c}"><span class="band"><b>${i+1}</b></span><span class="t">Le carnet de voyage de Charlie</span></div>`).join('')}</div>`;
    return `<div class="covsp book colprev"><div class="colin"><div class="kick">Sur l'étagère</div><h2 class="title">La collection, tome après tome</h2>
      <p class="small">Chaque tome garde la même couverture blanche ; seule la couleur de la bande change. Alignés, les tomes forment un dégradé, du rouge du premier voyage vers le bleu. Le tome 1 est le seul imprimé pour l'instant ; les suivants sont en pointillé.</p>
      <div class="two"><div>${row('bas')}</div></div></div></div>`;}
  const pos='bas';const cvimg=(v.split(':')[1])||'X_plane';
  const front=`<div class="cw ${pos}"><div class="cwkick">Volume 1</div>${TITLE('var(--acc)','var(--red)')}
    <div class="cwx"><img class="${cvimg}" src="${I(cvimg)}" alt=""></div>
    <div class="cwdest">Hong Kong · Macao · Canton · Shenzhen · Guangxi</div><div class="cwdate">Février – mars 2027</div></div>`;
  const back=`<div class="cw ${pos}" style="justify-content:center"><p class="cblurb">Treize jours, cinq destinations,<br>une cinquantaine de lieux,<br>et un petit dragon qui suit partout.</p><div class="cwx sm"><img src="${I('X_cv_carnet')}" alt=""></div></div>`;
  return `<div class="covsp book cvW"><div class="pg cv back">${back}</div>${spineW(1,pos)}<div class="pg cv front">${front}</div></div>`;
}

/* ---------- assemblage ---------- */
const PAGES=[];
const add=(f,ch,kind)=>{PAGES.push({f,ch,kind:kind||'page'});};
add(()=>'','Début','blank');add(()=>titlePage(),'Début','title');add(s=>moi(),'Début');add(s=>overview(),'Début','overview');
DAYS.forEach(d=>{
  const c='Jour '+d.n;
  if(DEST[d.n]){if(DESTIMG[d.n])DEST[d.n].img=DESTIMG[d.n];add(()=>destV(d.n),c,'destv');add(()=>destR(d.n),c,'destr');}
  if(HERO[d.n])d.hero=HERO[d.n];
  add(()=>opening(d),c,'opening');add(()=>program(d),c,'program');
  d.places.forEach(p=>{add(s=>place(d,p,s),c,'place');PAGES[PAGES.length-1].name=p.name;});
  const even=d.places.length%2===0;
  add(s=>souvenirs(d,s,!even),c,'souv');if(even)add(s=>dessinJour(d),c,'dessin');
});
add(()=>favs(),'Fin','favs');add(()=>mots(),'Fin','mots');[0,1,2,3].forEach(k=>add(()=>saveurs(k),'Fin','saveurs'));add(()=>phrases(),'Fin','phrases');add(()=>dessins(),'Fin','dessin');add(()=>lettre1(),'Fin','lettre');add(()=>lettre2(),'Fin','lettre');add(()=>fin(),'Fin','fin');
if(PAGES.length%2===1)add(()=>'','Fin','blank');
// Xiao Long : un par double page, alternativement à droite et à gauche, posé dans le coin extérieur ou glissé depuis le bord
// Xiao Long : un par double page ; pose liée au lieu quand il y en a une, sinon intégrée à la page
const INTEG={souv:['X_lie','X_doze'],dessin:['X_draw','X_hang'],program:['X_sit','X_rope'],saveurs:['X_eat','X_bamboo']};
const POSE_K={favs:['X_beret'],mots:['X_kungfu'],phrases:['X_sneeze'],page:['X_draw','X_flamingo','X_stamp']};
let spn=0,pp=0,dn=0;const XLON={},kc={};
const cyc=(k,L)=>{kc[k]=(kc[k]||0)+1;return L[(kc[k]-1)%L.length];};
for(let i=0;i<PAGES.length;i+=2){
  const a=PAGES[i],b=PAGES[i+1];if(!b)break;
  if([a.kind,b.kind].some(k=>['opening','title','fin','lettre'].includes(k)))continue;
  const ok=k=>!['blank','destv','overview'].includes(k);
  let t,x;
  const ctx=[i,i+1].filter(j=>PAGES[j].kind==='place'&&PLACEXL[PAGES[j].name]);
  const integ=[i+1,i].filter(j=>INTEG[PAGES[j].kind]);
  const dest=[i,i+1].filter(j=>PAGES[j].kind==='destr');
  const cand=[i+1,i].filter(j=>ok(PAGES[j].kind)&&PAGES[j].kind!=='place');
  if(ctx.length){t=ctx[0];x={m:'ctx',id:PLACEXL[PAGES[t].name]};}
  else if(dest.length){t=dest[0];x={m:'hdr',id:DESTXL[dn++%DESTXL.length]};}
  else if(integ.length){t=integ[spn%integ.length];const k=PAGES[t].kind;x={m:'integ',id:cyc('i_'+k,INTEG[k]),k};}
  else if(cand.length){t=cand[spn%cand.length];x={m:'corner',id:cyc(PAGES[t].kind,POSE_K[PAGES[t].kind]||POSE_K.page)};}
  else{t=(spn%2===0)?i+1:i;x=(pp++%2===0)?{m:'peek',id:'X_peek'}:{m:'ctx',id:'X_stamp'};}
  spn++;XLON[t]=x;
}
const xlHTML=(x,side)=>{const k=x.k?(x.k+' '+x.id):x.id;return `<div class="xlb ${x.m} ${k} ${side}"><img src="${I(x.id)}" alt=""></div>`;};
const xlIn=(x,side)=>{const ar=AR_(x.id),h=ar>1.2?96:116,w=Math.round(Math.min(170,h*ar));return `<div class="xlin"><img src="${I(x.id)}" style="width:${w}px" alt=""></div>`;};
const HTML=PAGES.map((pg,i)=>{const side=i%2===0?'verso':'recto';const x=XLON[i];let h=pg.f(side);
  if(x&&x.m==='integ')h=h.replace('<!--XL-->',xlHTML(x,side));
  else if(x&&x.m==='ctx'){const s=h.indexOf('<div class="anec">'),en=h.indexOf('</p></div>',s)+10;
    if(s>0)h=h.slice(0,s)+`<div class="anecrow ${side}">`+h.slice(s,en)+xlIn(x,side)+'</div>'+h.slice(en);else h+=xlHTML(x,side);}
  else if(x)h+=xlHTML(x,side);
  return {side,ch:pg.ch,blank:pg.kind==='blank',xl:x?x.m:'',html:h};});
const SPREADS=[{cover:'W1:X_cv_lanternes',ch:'Couverture'},{cover:'COL',ch:'Couverture'}];
for(let i=0;i<HTML.length;i+=2)SPREADS.push({a:i,b:i+1,ch:HTML[i+1]&&!HTML[i+1].blank?HTML[i+1].ch:HTML[i].ch});
window.BOOK={HTML,SPREADS,PAGES:HTML.filter(h=>!h.blank).length};
let cur=0;const N=SPREADS.length,guides=document.getElementById('guides');
const chaps=[...new Set(SPREADS.map(s=>s.ch))];
function pgHTML(i){const h=HTML[i];if(!h)return '';if(h.blank)return `<div class="pg ${h.side} blankpg"></div>`;return `<div class="pg ${h.side}${h.xl?' xl-'+h.xl:''}">${h.html}${i>0?`<div class="folio">${h.side==='verso'?i+' · '+h.ch:h.ch+' · '+i}</div>`:''}</div>`;}

function autofit(root){root.querySelectorAll('.pg .safe').forEach(s=>{const vb=s.querySelector('.vrow,.vwide,.vduo,.vtrio,.vpost');const xi=s.querySelector('.xlin img');
  if(vb)vb.style.zoom=1;if(xi){xi.style.transform='';xi.style.marginBottom='';if(!xi.dataset.w)xi.dataset.w=xi.style.width;xi.style.width=xi.dataset.w;}
  const sc=s.getBoundingClientRect().height/s.offsetHeight;
  const over=()=>{const last=[...s.children].filter(c=>getComputedStyle(c).position!=='absolute').pop();return last&&last.getBoundingClientRect().bottom-s.getBoundingClientRect().bottom>0.5*sc};
  let k=0;while(over()&&k<9){k++;if(vb&&k<=5)vb.style.zoom=(1-k*0.05);else if(xi)xi.style.width=Math.round(parseFloat(xi.dataset.w)*(1-(k-5)*0.1))+'px';}});}

function render(){
  if(window.OSB)cur=OSB.before(cur);
  const S=SPREADS[cur];
  document.getElementById('holder').innerHTML=S.cover?`<div class="${guides.checked?'guides':''}">${cover(S.cover)}</div>`:`<div class="spread book${guides.checked?' guides':''}">${pgHTML(S.a)}${pgHTML(S.b)}</div>`;
  document.getElementById('sps').innerHTML=chaps.map(c=>`<button class="sp" aria-pressed="${S.ch===c}" data-c="${c}">${c.replace('Jour ','J')}</button>`).join('');
  document.getElementById('where').textContent=S.cover?`Couverture · ${S.cover==='COL'?'la collection sur l\'étagère':'proposition '+({X_cv_valises:'1 · sur les valises',X_cv_lanternes:'2 · les lanternes',X_cv_carte:'3 · la carte',X_cv_carnet:'4 · le carnet'}[S.cover.split(':')[1]]||'')}`:`Pages ${S.a||''}${S.a&&S.b<=BOOK.PAGES?'–':''}${S.b<=BOOK.PAGES?S.b:''} sur ${BOOK.PAGES}`;
  try{const h='#dp'+(cur+1);if(location.hash!==h)history.replaceState(null,'',h);}catch(e){}
  fit();const H=document.getElementById('holder');autofit(H);setTimeout(()=>autofit(H),300);if(document.fonts)document.fonts.ready.then(()=>autofit(H));

  if(window.OSB)OSB.after(cur);
}
function fit(){const h=document.getElementById('holder'),st=document.getElementById('stage');if(window.OSB&&OSB.fit)return OSB.fit(h,st,SPREADS[cur]);const w=SPREADS[cur].cover?915:888;const s=Math.min((st.clientWidth-20)/w,Math.max(420,innerHeight-230)/630,1.6);h.style.transform=`scale(${s})`;st.style.height=(630*s+28)+'px';}
function fromHash(){const m=/^#dp(\d+)$/.exec(location.hash);if(m&&+m[1]>=1&&+m[1]<=N)cur=+m[1]-1;}
guides.addEventListener('change',render);
document.getElementById('sps').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){cur=SPREADS.findIndex(s=>s.ch===b.dataset.c);if(window.OSB)OSB.moved(1);render();}});
const step=d=>{if(window.OSB&&OSB.half(d,SPREADS[cur]))return render();const o=cur;cur=(cur+d+N)%N;if(window.OSB)OSB.moved(d);render();if(window.OSB&&cur===o){OSB.restore();render();}};
window.BOOK.step=step;
document.getElementById('prev').addEventListener('click',()=>step(-1));
document.getElementById('next').addEventListener('click',()=>step(1));
document.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input'))return;if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1);});
addEventListener('hashchange',()=>{fromHash();render();});
new ResizeObserver(fit).observe(document.getElementById('stage'));
if(window.OSB)cur=OSB.start(cur,/^#dp\d+$/.test(location.hash));render();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
// liste des images à générer
const miss=[];DAYS.forEach(d=>{if(!d.hero)miss.push(`J${d.n} · ouverture : ${d.heroL}`);d.places.forEach(p=>{const v=Object.assign({},p,VIS[p.name]||{});if(v.regen)miss.push(`J${d.n} · ${v.regen}`);if(!v.img&&!v.imgs)miss.push(`J${d.n} · ${p.name} : ${p.ill}`);});});
Object.entries(DEST).forEach(([k,D])=>{if(!MAPS[k])miss.push(`Ouverture ${D.name} : petite carte de situation`)});
miss.push('Tranche : motif de porcelaine bleu et blanc (le motif dessiné ici est provisoire)');
miss.push('Xiao Long : 5 nouvelles poses « intégrées » (voir la proposition)');
document.getElementById('miss').innerHTML=miss.map(m=>`<li>${m}</li>`).join('');
document.getElementById('nmiss').textContent=miss.length;
}
