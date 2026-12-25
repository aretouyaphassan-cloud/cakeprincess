/* Réglages du restaurant */
const WA='237670899104'; // numéro écrit sur leurs photos : À CONFIRMER avant la mise en ligne
const OUVRE=8,FERME=26;  // 8 h à 2 h du matin
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const N={lundi:['Lundi','Monday'],mardi:['Mardi','Tuesday'],mercredi:['Mercredi','Wednesday'],jeudi:['Jeudi','Thursday'],vendredi:['Vendredi','Friday'],samedi:['Samedi','Saturday'],dimanche:['Dimanche','Sunday']},ORD=Object.keys(N);
const T={
saut:['Aller au menu','Skip to menu'],nMenu:['Le menu','Menu'],nTable:['Réserver','Book a table'],nVenir:['Venir','Find us'],sac:['Ma commande','My order'],
h1:['Le goût du Cameroun à Bastos. Le menu change chaque jour.','A taste of Cameroon in Bastos. The menu changes every day.'],
hMenu:['Le menu <span class="d">du jour</span>','Menu <span class="d">of the day</span>'],note:['Prix en FCFA, confirmés par le restaurant à la commande.','Prices in FCFA, confirmed by the restaurant when you order.'],
hLiv:['Livraison <span class="d">gratuite</span>','Free <span class="d">delivery</span>'],pLiv:['À la maison ou au bureau, à Yaoundé. Choisissez vos plats, la commande s’écrit toute seule sur WhatsApp.','At home or at the office, in Yaoundé. Pick your dishes and your order writes itself on WhatsApp.'],bLiv:['Voir ma commande','See my order'],
hTable:['Votre <span class="d">table</span>','Your <span class="d">table</span>'],fDate:['Date','Date'],fHeure:['Heure','Time'],fPers:['Personnes','Guests'],fNom:['Votre prénom','Your first name'],fMot:['Une demande ? (facultatif)','Any request? (optional)'],bTable:['Réserver sur WhatsApp','Book on WhatsApp'],wa:['WhatsApp s’ouvre avec le message prêt. Vous l’envoyez.','WhatsApp opens with the message ready. You press send.'],
hVenir:['Nous <span class="d">trouver</span>','Find <span class="d">us</span>'],lieu1:['En face de Black & White, Yaoundé. Tous les jours, de 8 h à 2 h.','Opposite Black & White, Yaoundé. Every day, 8 am to 2 am.'],lieu2:['Notre autre adresse à Yaoundé. Appelez avant de venir.','Our other address in Yaoundé. Please call before you come.'],route:['Voir la route','Get directions'],tel:['Téléphone','Phone'],
hSac:['Ma commande','My order'],fQuartier:['Quartier et repère','Area and landmark'],fNote:['Précision (facultatif)','Note (optional)'],total:['Total','Total'],bCde:['Commander sur WhatsApp','Order on WhatsApp']};
const CAT=[['Plats camerounais','Local dishes'],['Plats continentaux','Continental dishes'],['Grillades','Grills'],['Burgers, pizzas et wraps','Burgers, pizza and wraps'],['Pâtisseries et snacks','Pastries and snacks']];
const OPT={'¼':['Quart','Quarter'],'½':['Demi','Half'],Full:['Entier','Whole'],Bar:['Bar','Bar'],Tilapia:['Tilapia','Tilapia']};
const garde=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('cp-'+k));localStorage.setItem('cp-'+k,JSON.stringify(v))}catch(e){return null}};
let L=garde('langue')??((navigator.language||'fr').startsWith('en')?1:0);
const t=(fr,en)=>L?en:fr,prix=n=>n.toLocaleString('en-US').replace(/,/g,L?',':'\u00a0'),nom=k=>PLATS[k][L?0:1],esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';');
/* heure de Yaoundé (UTC+1) ; avant 2 h du matin, c'est encore le service de la veille */
const yde=new Date(Date.now()+36e5+(window.DECALE||0)),hy=yde.getUTCHours()+yde.getUTCMinutes()/60,ouvert=hy>=OUVRE||hy<FERME-24;
const service=new Date(+yde-(hy<FERME-24?864e5:0)),AUJ=ORD[(service.getUTCDay()+6)%7];
let jour=AUJ,sac=garde('sac')||{};
for(const c in sac){const[j,k,o]=c.split('|');if(!JOURS[j]?.flat().includes(k)||!PLATS[k][2][o]||!(sac[c]>0))delete sac[c]}

/* ---------- la roue de la semaine ---------- */
const ROUE=[['lundi','okongo','p-egusi',['Lundi','Monday']],['mardi','kati','p-katikati',['Mar · Jeu','Tue · Thu']],['vendredi','ekwang','p-ekwang',['Vendredi','Friday']],['samedi','ndole','p-ndole',['Samedi','Saturday']],['dimanche','achu','achu-plat',['Dimanche','Sunday']]];
const deb={lundi:0,mardi:1,mercredi:1,jeudi:1,vendredi:2,samedi:3,dimanche:4}[AUJ],R=ROUE.map((_,i)=>ROUE[(i+deb)%5]);
if(AUJ=='jeudi'||AUJ=='mercredi')R[0]=['jeudi',...R[0].slice(1)];
const calme=matchMedia('(prefers-reduced-motion:reduce)'),pl=$('#plateau');
pl.innerHTML=R.map((r,i)=>`<div class="assiette${r[1]=='achu'?' libre':''}"><span><img src="img/${r[2]}.webp" width="760" height="760" alt="" ${i>1?'loading="lazy"':''}>${r[1]=='achu'?'<img src="img/achu-soupe.webp" width="330" height="290" alt="">':''}</span></div>`).join('');
$('#points').innerHTML=R.map((r,i)=>`<button type="button" data-i="${i}"><i></i></button>`).join('');
let vu=-1,pos=0,but=0,boucle=0;const A=$$('.assiette'),sem=$('#semaine');
/* la place de l'assiette : entre le titre et le prix, sur le plus long des plats */
function placer(){if(innerWidth>860){pl.style.top='';A.forEach(e=>e.style.removeProperty('--t'));return}let h=0;const g=vu;for(vu=0;vu<R.length;vu++){montrer();h=Math.max(h,$('#plat').offsetHeight)}vu=Math.max(0,g);montrer();
 const s=$('.scene').getBoundingClientRect().top,a=$('.mots').getBoundingClientRect().bottom-s,b=$('.col').getBoundingClientRect().bottom-s-h;pl.style.top=(a+b)/2+'px';A.forEach(e=>e.style.setProperty('--t',Math.min(innerWidth*.8,b-a-26)+'px'))}
function poser(){const m=innerWidth<=860,D=m?innerWidth*.98:Math.min(innerWidth*.46,innerHeight*.98);
 A.forEach((e,i)=>{const d=i-pos,a=d*(m?52:58)*Math.PI/180,abs=Math.abs(d);
  const x=m?Math.sin(a)*D:innerWidth*.2+(1-Math.cos(a))*D*.55,y=m?(1-Math.cos(a))*D*.5:Math.sin(a)*D;
  e.style.transform=`translate3d(${x}px,${y}px,0) rotate(${d*70}deg) scale(${Math.max(.42,1-abs*.42)})`;e.style.opacity=abs>1.7?0:1;e.style.zIndex=9-Math.round(abs*3)});
 sem.style.setProperty('--p',pos);const n=Math.round(pos);if(n!=vu){vu=n;montrer()}}
function montrer(){const r=R[vu],p=PLATS[r[1]],n=r[3];
 $('#jour').innerHTML=`<span>${n[1-L]}</span> <span class="d">/ ${n[L]}</span>`;
 const auj=r[0]==AUJ;$('#plat').innerHTML=`${auj?`<span class="etiq">${t('Aujourd’hui','Today')}</span>`:''}<p class="n">${esc(nom(r[1]))}</p><p class="ing">${p[L?3:4]}</p><div class="achat"><span class="prix">${prix(p[2][0][1])} FCFA</span><button type="button" class="or" data-voir="${r[0]}">${t('Menu du ','Menu for ')+N[r[0]][L].replace(/^./,c=>L?c:c.toLowerCase())}</button></div>`;
 $$('#points button').forEach((b,i)=>{b.setAttribute('aria-current',i==vu);b.setAttribute('aria-label',R[i][3][L])})}
function lire(){if(calme.matches)return;const h=sem.offsetHeight-innerHeight;but=Math.min(1,Math.max(0,(scrollY-sem.offsetTop)/h/.94))*4;
 const n=Math.round(but),f=but-n;but=n+Math.sign(f)*Math.pow(Math.abs(f)*2,4)/2;if(!boucle)boucle=requestAnimationFrame(avance)}
function avance(){boucle=0;pos+=(but-pos)*.14;if(Math.abs(but-pos)<.001)pos=but;poser();if(pos!=but)boucle=requestAnimationFrame(avance)}
addEventListener('scroll',lire,{passive:true});addEventListener('resize',()=>{placer();lire();poser()});
$('#points').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(calme.matches){pos=i;poser()}else scrollTo({top:sem.offsetTop+(sem.offsetHeight-innerHeight)*.94*i/4,behavior:'smooth'})};
const mois=service.getUTCMonth(),jr=service.getUTCDate();$('#sapin').hidden=!(mois==11||mois==0&&jr<=6);

/* ---------- le menu ---------- */
const cle=(j,k,o)=>j+'|'+k+'|'+o,bout=c=>sac[c]?`<div class="pas"><button type="button" data-c="${c}" data-n="-1" aria-label="${t('Retirer','Remove')}">−</button><em>${sac[c]}</em><button type="button" data-c="${c}" data-n="1" aria-label="${t('Ajouter','Add')}">+</button></div>`:`<div class="pas"><button type="button" data-c="${c}" data-n="1" aria-label="${t('Ajouter','Add')} ${esc(nom(c.split('|')[1]))}">+</button></div>`;
function item(k){const p=PLATS[k],a=p[L?1:0];return`<div class="item"><div style="grid-column:1/-1"><p class="nom">${esc(nom(k))}</p>${a!=nom(k)?`<p class="autre">${esc(a)}</p>`:''}<p class="ing">${esc(p[L?3:4])}</p></div>${p[2].map((o,i)=>`<div class="opt">${o[0]?`<span>${OPT[o[0]][L]}</span>`:''}<i></i><b>${prix(o[1])} <small>FCFA</small></b><span data-b="${cle(jour,k,i)}">${bout(cle(jour,k,i))}</span></div>`).join('')}</div>`}
function menu(){
 $('#jours').innerHTML=ORD.map(j=>`<button type="button" role="tab" aria-selected="${j==jour}" data-j="${j}">${N[j][L]}${j==AUJ?`<small>${t('aujourd’hui','today')}</small>`:''}</button>`).join('');
 $('#quand').textContent=JOURS[jour]?(jour==AUJ?t('Nous sommes '+N[jour][0].toLowerCase()+' : voici ce qui se cuisine aujourd’hui.','It is '+N[jour][1]+': here is what is cooking today.'):t('Pour '+N[jour][0].toLowerCase()+'.','For '+N[jour][1]+'.')):'';
 $('#liste').innerHTML=JOURS[jour]?'<div class="groupes"><div>'+JOURS[jour].map((g,i)=>`${i==2?'</div><div>':''}<div class="groupe"><h3>${CAT[i][L]}</h3>${g.map(item).join('')}</div>`).join('')+'</div></div>':`<div class="vide"><p class="nomjour">${N[jour][L]}</p><p>${t('Le menu de ce jour se demande au restaurant. Écrivez-nous, nous vous l’envoyons.','Ask the restaurant for this day’s menu. Write to us and we will send it.')}</p><a class="or" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(t('Bonjour, je voudrais le menu de mercredi, s’il vous plaît.','Hello, I would like Wednesday’s menu, please.'))}">${t('Demander le menu','Ask for the menu')}</a></div>`;
 const s=$('#jours [aria-selected=true]'),z=$('#jours');z.scrollLeft=s.offsetLeft-z.clientWidth/2+s.offsetWidth/2}
function choisir(j,aller){jour=j;menu();if(aller||$('#jours').getBoundingClientRect().top<=70)$('#menu .titre').scrollIntoView({behavior:calme.matches?'auto':'smooth',block:'start'})}
$('#jours').onclick=e=>{const b=e.target.closest('button');if(b)choisir(b.dataset.j)};
$('#jours').onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();jour=ORD[(ORD.indexOf(jour)+d+7)%7];menu();$('#jours [aria-selected=true]').focus()}};

/* ---------- la commande ---------- */
const MODES=[['Livraison','Delivery'],['À emporter','Takeaway'],['Sur place','Eat in']];let mode=0;
const info=c=>{const[j,k,o]=c.split('|'),x=PLATS[k][2][o];return{j,k,x,n:nom(k)+(x[0]?' ('+OPT[x[0]][L]+')':''),t:x[1]*sac[c]}},cles=()=>Object.keys(sac).sort((a,b)=>ORD.indexOf(a.split('|')[0])-ORD.indexOf(b.split('|')[0]));
function compte(){const n=Object.values(sac).reduce((a,b)=>a+b,0),s=cles().reduce((a,c)=>a+info(c).t,0);$('#nb').textContent=n;$('#sac').setAttribute('aria-label',t('Ma commande, ','My order, ')+n);$('#basSac').textContent=n?`${t('Commande','Order')} · ${prix(s)} FCFA`:t('Voir le menu','See the menu');$('#tot').textContent=prix(s)+' FCFA';return n}
function lignes(){const n=compte();$('#panier').classList.toggle('rien',!n);let v='';
 $('#lignes').innerHTML=n?cles().map(c=>{const i=info(c),h=i.j!=v?`<p class="gj">${N[v=i.j][L]}</p>`:'';return h+`<div class="lg"><div>${esc(i.n)}<small>${prix(i.t)} FCFA</small></div>${bout(c)}</div>`}).join(''):`<p>${t('Rien pour le moment. Choisissez un plat du jour.','Nothing yet. Pick a dish of the day.')}</p><button type="button" class="or" id="versMenu">${t('Voir le menu','See the menu')}</button>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){const c=b.dataset.c,z=b.closest('#panier');sac[c]=Math.min(30,(sac[c]||0)+ +b.dataset.n);if(sac[c]<1)delete sac[c];garde('sac',sac);const m=$(`[data-b="${c}"]`);if(m){m.innerHTML=bout(c);if(!z)m.querySelector(`[data-n="${b.dataset.n}"]`)?.focus({preventScroll:true})||m.querySelector('button').focus({preventScroll:true})}lignes();if(b.dataset.n>0){const s=$('#sac');s.classList.remove('saute');void s.offsetWidth;s.classList.add('saute')}return}
 const v=e.target.closest('[data-voir]');if(v)return choisir(v.dataset.voir,1);
 if(e.target.id=='versMenu'){$('#panier').close();return choisir(jour,1)}
 const o=e.target.closest('[data-ouvre],#sac');if(o){if(o.id=='basSac'&&!compte())return choisir(jour,1);lignes();$('#panier').showModal()}});
$('#ferme').onclick=()=>$('#panier').close();$('#panier').onclick=e=>{if(e.target.id=='panier'&&e.clientX<$('#panier').getBoundingClientRect().left)$('#panier').close()};
function modes(){$('#modes').innerHTML=MODES.map((m,i)=>`<label><input type="radio" name="mode" value="${i}" ${i==mode?'checked':''}><span>${m[L]}</span></label>`).join('');$('#cqb').hidden=mode!=0}
$('#modes').onchange=e=>{mode=+e.target.value;$('#cqb').hidden=mode!=0};
const envoyer=m=>{const u=`https://wa.me/${WA}?text=${encodeURIComponent(m)}`;if(!window.open(u,'_blank'))location.href=u};
$('#cde').onsubmit=e=>{e.preventDefault();const n=$('#cn').value.trim(),q=$('#cq').value.trim(),er=$('#ce');er.textContent='';
 if(!n){er.textContent=t('Écrivez votre prénom.','Please enter your first name.');return $('#cn').focus()}if(mode==0&&!q){er.textContent=t('Écrivez votre quartier pour la livraison.','Please enter your area for delivery.');return $('#cq').focus()}
 let v='',m=t('Bonjour Cake Princess, je voudrais commander :','Hello Cake Princess, I would like to order:')+'\n',s=0;
 for(const c of cles()){const i=info(c);if(i.j!=v)m+=`\n*${N[v=i.j][L]}*\n`;m+=`${sac[c]} x ${i.n} : ${prix(i.t)} FCFA\n`;s+=i.t}
 m+=`\n${t('Total','Total')} : ${prix(s)} FCFA\n${MODES[mode][L]}${mode==0?' : '+q:''}\n${t('Prénom','Name')} : ${n}`;const x=$('#cx').value.trim();if(x)m+=`\n${t('Précision','Note')} : ${x}`;envoyer(m)};

/* ---------- la table ---------- */
const iso=d=>d.toISOString().slice(0,10);let pers=2;$('#td').min=iso(yde);$('#td').value=iso(yde);
function heures(){const auj=$('#td').value==iso(yde),g=$('#th').value;let h='';for(let i=OUVRE*2;i<48;i++){if(auj&&i/2<hy+.5)continue;const v=String(i>>1).padStart(2,'0')+':'+(i%2?'30':'00');h+=`<option${v==(g||'19:00')?' selected':''}>${v}</option>`}$('#th').innerHTML=h||`<option value="">${t('Complet','Closed')}</option>`}
$('#td').onchange=heures;for(const[i,d]of[['#tm',-1],['#tq',1]])$(i).onclick=()=>{pers=Math.max(1,Math.min(40,pers+d));$('#tp').textContent=pers};
$('#table').onsubmit=e=>{e.preventDefault();const d=$('#td').value,h=$('#th').value,n=$('#tn').value.trim(),er=$('#te');er.textContent='';
 if(!d||d<iso(yde)||!h){er.textContent=t('Choisissez une date et une heure à venir.','Please choose a date and time to come.');return $('#td').focus()}if(!n){er.textContent=t('Écrivez votre prénom.','Please enter your first name.');return $('#tn').focus()}
 const j=new Date(d+'T12:00Z').toLocaleDateString(L?'en-GB':'fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}),x=$('#tx').value.trim();
 envoyer(`${t('Bonjour Cake Princess, je voudrais réserver une table.','Hello Cake Princess, I would like to book a table.')}\n\n${j}, ${h}\n${t('Personnes','Guests')} : ${pers}\n${t('Prénom','Name')} : ${n}${x?'\n'+t('Demande','Request')+' : '+x:''}`)};

/* ---------- la langue ---------- */
function langue(){document.documentElement.lang=L?'en':'fr';$$('[data-t]').forEach(e=>e.innerHTML=T[e.dataset.t][L]);$('#langue').textContent=L?'FR':'EN';$('#langue').setAttribute('aria-label',L?'Passer en français':'Switch to English');$('#ferme').setAttribute('aria-label',t('Fermer','Close'));$('#tm').setAttribute('aria-label',t('Moins','Fewer'));$('#tq').setAttribute('aria-label',t('Plus','More'));
 $('#etat').textContent=ouvert?t('Ouvert maintenant, jusqu’à 2 h','Open now, until 2 am'):t('Fermé maintenant, ouvre à 8 h','Closed now, opens at 8 am');$('#etat').classList.toggle('ouvert',ouvert);modes();heures();menu();lignes();if(vu>=0){montrer();placer()}}
$('#langue').onclick=()=>{L=1-L;garde('langue',L);langue()};
langue();placer();lire();pos=but;poser();document.fonts?.ready.then(()=>{placer();poser()});
