// Lecture des dictées : voix la plus claire possible, débit réduit, une phrase à la fois,
// et 3 réécoutes maximum après chaque phrase.
const Dict=(()=>{
  const MAX=3,RATE=.7,ok='speechSynthesis' in window;
  let voices=[],s=null;

  function charger(){if(ok)voices=speechSynthesis.getVoices()}
  if(ok){charger();if(speechSynthesis.addEventListener)speechSynthesis.addEventListener('voiceschanged',charger)}

  // Choisit la meilleure voix disponible pour la langue (les voix « premium / naturelles / Google » articulent mieux).
  function voix(lang){
    const L=lang.toLowerCase(),base=L.slice(0,2);
    const norm=v=>v.lang.replace('_','-').toLowerCase();
    const c=voices.filter(v=>norm(v).startsWith(base));
    if(!c.length)return null;
    const note=v=>(norm(v)===L?4:0)+(/premium|enhanced|natural|neural|online/i.test(v.name)?6:0)+(/google|thomas|am[eé]lie|audrey|marie|hortense|denise|sonia|libby|daniel/i.test(v.name)?3:0);
    return c.sort((a,b)=>note(b)-note(a))[0];
  }

  // Découpe le texte en petits groupes de mots (à chaque ponctuation, et 6 mots maximum environ).
  function segments(txt){
    const out=[];
    (txt.replace(/’/g,"'").match(/[^.,;:!?]+[.,;:!?]?/g)||[txt]).forEach(p=>{
      const w=p.trim().split(/\s+/).filter(Boolean);
      if(!w.length)return;
      if(w.length<=8){out.push(w.join(' '));return}
      const k=Math.ceil(w.length/Math.ceil(w.length/6));
      for(let i=0;i<w.length;i+=k)out.push(w.slice(i,i+k).join(' '));
    });
    return out;
  }

  function parler(t,lang){
    if(!ok)return false;
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(t);
    u.lang=lang;u.rate=RATE;u.pitch=1;u.volume=1;
    const v=voix(lang);if(v)u.voice=v;
    speechSynthesis.speak(u);
    return true;
  }

  return{
    max:MAX,
    // Session de dictée en cours pour cette dictée (ou null).
    get(id){return s&&s.id===id?s:null},
    start(d){
      if(!ok)return false;
      s={id:d.id,lang:d.lang,parts:segments(d.txt),i:0,left:MAX};
      return parler(s.parts[0],s.lang);
    },
    replay(){if(!s||s.left<=0)return;s.left--;parler(s.parts[s.i],s.lang)},
    next(){if(!s||s.i>=s.parts.length-1)return;s.i++;s.left=MAX;parler(s.parts[s.i],s.lang)},
    stop(){s=null;if(ok)speechSynthesis.cancel()}
  };
})();
