// Family race. Every workout app loads this file: <script src="yaris.js" data-kim="m" defer></script>  (m Murat, f Filiz, c Cansu, o Oğulcan)
// It reads the app's own record on this phone and sends finished dates only. The race page uses the same file to read them.
(function(){
const AYAR=window.YARIS_AYAR||{key:'AIzaSyCTIrs_gTk1ItLQV5WLXLoA1cWssnzJ4SE',db:'https://aile-yarisi-45de-default-rtdb.europe-west1.firebasedatabase.app',kimlik:'https://identitytoolkit.googleapis.com/v1/accounts:signUp',yenile:'https://securetoken.googleapis.com/v1/token'};
const KIM=(document.currentScript||{dataset:{}}).dataset.kim||'',SAKLA='yaris.kimlik.v1'+KIM,SON='yaris.son'+KIM,gunNo=d=>d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate();
const al=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},koy=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const iste=async(u,o)=>{const r=await fetch(u,o);if(!r.ok)throw Object.assign(Error('HTTP '+r.status),{kod:r.status});return r.json()};
// every phone gets its own invisible identity; the key lives one hour and is renewed by itself
let bekleyen=null;
function kimlik(){return bekleyen=bekleyen||(async()=>{let k=al(SAKLA);
 if(k&&k.son>Date.now()+6e4)return k;
 if(k&&k.r)try{const y=await iste(`${AYAR.yenile}?key=${AYAR.key}`,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(k.r)});k={u:y.user_id,t:y.id_token,r:y.refresh_token,son:Date.now()+y.expires_in*1e3};koy(SAKLA,k);return k}catch(e){if(!e.kod||e.kod>=500)throw e}
 const y=await iste(`${AYAR.kimlik}?key=${AYAR.key}`,{method:'POST',headers:{'content-type':'application/json'},body:'{"returnSecureToken":true}'});k={u:y.localId,t:y.idToken,r:y.refreshToken,son:Date.now()+y.expiresIn*1e3};koy(SAKLA,k);return k})().finally(()=>{bekleyen=null})}
const yol=(p,k)=>`${AYAR.db}/${p}.json?auth=${k.t}`,yaz=(p,v,k,m='PUT')=>iste(yol(p,k),{method:m,body:JSON.stringify(v)});
// finished workouts per date (m) and dates with an extra (x), from the record of each app
function kayit(kim){const m={},x={},ek=(o,d)=>{d=+String(d).replace(/-/g,'');if(d>2e7&&d<3e7)o[d]=(o[d]||0)+1};
 if(kim==='m'||kim==='f'){const ad='28gun.'+(kim==='m'?'baba':'anne'),s=al(ad),e=al(ad+'.e');((s&&s.gunler)||[]).forEach((g,i)=>{ek(m,g.d);const y=e&&e.g&&e.g[i+1];if(y&&(kim==='m'||y.ek))ek(x,g.d)})}
 else{const s=al(kim==='o'?'lifeex.v2':'cansu.workouts.v1');Object.values((s&&s.done)||{}).forEach(r=>{const a=r.main||r.joker;if(a)ek(m,a);Object.keys(r).forEach(k=>{if(k!=='main'&&k!=='joker')ek(x,r[k])})})}
 for(const d in x)x[d]=1;return{m,x}}
async function gonder(kim){if(!AYAR.key||/[?&]deneme/.test(location.search))return'kapali';const {m,x}=kayit(kim),b=gunNo(new Date()),s=new Date();s.setDate(s.getDate()-20);const ilk=gunNo(s),o={};
 // each app on each phone asks once for approval: who, how many workouts so far, i = iPhone
 const sor=async k=>{if(al('yaris.istek'+KIM)===k.u)return;await yaz('istek/'+k.u,kim+Object.keys(m).length+(/iPhone/.test(navigator.userAgent)?'i':''),k).catch(e=>{if(!e.kod)throw e});koy('yaris.istek'+KIM,k.u)};
 if(!Object.keys(m).length&&!Object.keys(x).length&&!al(SON)){await sor(await kimlik());return'bos'}
 // the last three weeks; only what this browser sent before is taken back, so a second phone or browser cannot erase anything
 for(const [t,l] of [['m',m],['x',x]]){for(const d in l)if(+d>=ilk&&+d<=b)o[`${t}/${d}`]=l[d];}
 // and the very first workout, so that someone who trained before is not taken for a beginner
 const bas=Math.min(...Object.keys(m).map(Number));if(bas<ilk)o['m/'+bas]=1;
 const iz=JSON.stringify(o);let once={};try{once=JSON.parse(al(SON))||{}}catch(e){}if(al(SON)===iz)return'ayni';for(const y in once)if(once[y]!==null&&!(y in o)&&+y.slice(2)>=ilk)o[y]=null;const k=await kimlik();
 try{await yaz('log/'+kim,o,k,'PATCH')}catch(e){if(e.kod!==401&&e.kod!==403)throw e;await sor(k);return'onay'}
 koy(SON,iz);return'gitti'}
window.YARIS={AYAR,kimlik,yol,yaz,kayit,gonder,gunNo,al,koy};
if(KIM){let z=0;const g=()=>{clearTimeout(z);z=setTimeout(()=>gonder(KIM).then(r=>{window.__yaris=r}).catch(()=>{window.__yaris='hata'}),400)};
 // a finished workout is a write to the phone's storage: look again shortly after every touch, when the app is opened or left, and when the internet returns
 g();addEventListener('online',g);addEventListener('pagehide',()=>{gonder(KIM).catch(()=>{})});document.addEventListener('visibilitychange',g);document.addEventListener('click',()=>{clearTimeout(z);z=setTimeout(g,1200)},true)}
})();
