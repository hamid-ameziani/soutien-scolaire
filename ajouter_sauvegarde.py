from pathlib import Path

JS = r"""
<script>
(()=>{
const KEY='eval:pc5-ch4',form=I('f'),champs=()=>document.querySelectorAll('#nom,#pre,#cls,#f select,#f input,#f textarea');
let fini=false,sur=false;
const bar=document.createElement('p');
bar.innerHTML='<button type="button" class="g">⏸ Pause</button> <button type="button" class="g">🗑 Effacer tout</button> <span class="mut" role="status"></span>';
form.before(bar);
const [bp,br,etat]=bar.children;
function save(){
 const r={};champs().forEach(e=>r[e.id]=e.value);
 try{localStorage.setItem(KEY,JSON.stringify({r,pts:G.pts,fini}));etat.textContent='💾 Enregistré'}
 catch{etat.textContent='⚠️ Sauvegarde impossible'}
}
function effacer(){try{localStorage.removeItem(KEY)}catch{}location.reload()}
let S=null;try{S=JSON.parse(localStorage.getItem(KEY))}catch{}
if(S&&S.r){champs().forEach(e=>{if(e.id in S.r)e.value=S.r[e.id]});G.pts=S.pts||{};drawG();etat.textContent='👋 Réponses retrouvées'}
document.querySelector('main').addEventListener('input',save);
document.querySelector('main').addEventListener('change',save);
I('gsvg').addEventListener('pointerdown',save);
I('gclr').addEventListener('click',save);
I('go').addEventListener('click',()=>{fini=true;save();bp.disabled=true;form.hidden=false;I('rt').onclick=effacer});
bp.onclick=()=>{save();form.hidden=!form.hidden;bp.textContent=form.hidden?'▶ Reprendre':'⏸ Pause'};
br.onclick=()=>{if(sur)effacer();else{sur=true;br.textContent='Confirmer l’effacement'}};
if(S&&S.fini)I('go').click();
})();
</script>"""

p = Path('physique-chimie/evaluation-chapitre4.html')
s = p.read_text(encoding='utf-8')
end = '</script></body></html>'
assert s.count(end) == 1
if "eval:pc5-ch4" not in s:
    p.write_text(s.replace(end, '</script>' + JS + '</body></html>'), encoding='utf-8')
Path(__file__).unlink()
