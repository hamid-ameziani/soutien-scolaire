/* Lecture des dictées : phrase par phrase, meilleure voix disponible, 3 réécoutes max par phrase */
const DV=(()=>{
const ok='speechSynthesis' in window,MAXREP=3;let tok=0,tm,cache={};
const split=t=>(t.match(/[^.!?…]+[.!?…]*/g)||[t]).map(s=>s.trim()).filter(Boolean);
const GOOD=[[/neural|natural|online/i,40],[/premium|enhanced|siri/i,35],[/google/i,25],[/am[ée]lie|thomas|audrey|marie|daniel|kate|serena|oliver|sonia|denise|henri|ryan|libby|jacques|vivienne|remy|r[ée]mi/i,15],[/compact|espeak|novelty/i,-50]];
function pick(lang){if(!ok)return null;const L=lang.toLowerCase(),p=L.split('-')[0],vs=speechSynthesis.getVoices();if(!vs.length)return null;if(cache[lang]&&vs.includes(cache[lang]))return cache[lang];
 let best=null,bs=-1e9;vs.forEach(v=>{const vl=v.lang.replace('_','-').toLowerCase();if(vl.split('-')[0]!==p)return;let s=vl===L?50:0;GOOD.forEach(([re,w])=>{if(re.test(v.name))s+=w});if(!v.localService)s+=5;if(s>bs){bs=s;best=v}});
 if(best)cache[lang]=best;return best}
if(ok){speechSynthesis.onvoiceschanged=()=>{cache={}};speechSynthesis.getVoices()}
function stop(){tok++;clearTimeout(tm);if(ok)speechSynthesis.cancel()}
/* lit la phrase n°i de la dictée d (par groupes de mots, avec de petites pauses aux virgules) */
function say(d,i){if(!ok)return false;stop();const my=tok,parts=(split(d.txt)[i]||'').match(/[^,;:]+[,;:]?/g)||[];let k=0;
 (function nx(){if(my!==tok||k>=parts.length)return;const u=new SpeechSynthesisUtterance(parts[k++].trim()),v=pick(d.lang);if(v){u.voice=v;u.lang=v.lang}else u.lang=d.lang;u.rate=.85;u.pitch=1;u.volume=1;const go=()=>{if(my===tok)tm=setTimeout(nx,900)};u.onend=go;u.onerror=go;speechSynthesis.speak(u)})();
 return true}
return{say,stop,split,MAXREP}})();
