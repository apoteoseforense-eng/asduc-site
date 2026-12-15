{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const C=['purple','red','yellow','blue','green','orange'];
const $=id=>document.getElementById(id);

if($('arcs'))$('arcs').innerHTML=C.map((c,i)=>{const a0=(i*60-90+4)*Math.PI/180,a1=((i+1)*60-90-4)*Math.PI/180,r=90;
 const p=a=>[100+r*Math.cos(a),100+r*Math.sin(a)].map(v=>v.toFixed(2)).join(' ');
 return `<path d="M ${p(a0)} A ${r} ${r} 0 0 1 ${p(a1)}" stroke="var(--${c})" stroke-width="14" fill="none" stroke-linecap="round"/>`}).join('');

const objs=[
 ['Fortalecimento profissional','Ações que incentivem o aprendizado contínuo, a troca de conhecimentos e a capacitação.'],
 ['Defesa da categoria','Representação junto ao Poder Público Municipal, pelo respeito aos direitos trabalhistas e funcionais.'],
 ['Interação e debates','Espaços de discussão que contribuem para políticas públicas mais efetivas.'],
 ['Atuação social','Projetos que levam educação e assistência social a quem está em situação de vulnerabilidade.'],
 ['Parcerias e intercâmbio','Troca de boas práticas com associações de profissionais de todo o país.']
];
if($('objs'))$('objs').innerHTML=objs.map(([t,d],i)=>`<li style="--c:var(--${C[i]})"><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');

const L='ABCDEFGHIJ'.split('');
const t30={I:'1.400,00 1.442,00 1.485,00 1.529,82 1.575,71 1.622,98 1.671,67 1.721,82 1.773,47 1.826,67',II:'1.600,00 1.648,00 1.697,44 1.748,36 1.800,81 1.854,83 1.910,47 1.967,78 2.026,81 2.087,61',III:'1.800,00 1.854,00 1.909,62 1.966,91 2.025,92 2.086,69 2.149,29 2.213,77 2.280,19 2.348,59',IV:'2.000,00 2.060,00 2.121,80 2.185,45 2.251,02 2.318,55 2.388,10 2.459,75 2.533,54 2.609,55'};
const t40={V:'3.064,38 3.156,31 3.251,00 3.348,53 3.448,99 3.552,46 3.659,03 3.768,80 3.881,86 3.998,32',VI:'4.903,01 5.050,10 5.201,60 5.357,65 5.518,38 5.683,93 5.854,45 6.030,08 6.210,98 6.397,31'};
const tb=(el,t,hl,cls)=>{el.insertAdjacentHTML('beforeend',`<thead><tr><th>Nível</th>${L.map(l=>`<th>${l}</th>`).join('')}</tr></thead><tbody>${Object.entries(t).map(([n,v])=>`<tr><td>${n}</td>${v.split(' ').map((x,j)=>`<td${n==hl&&j==9?` class="${cls}"`:''}>${x}</td>`).join('')}</tr>`).join('')}</tbody>`)};
if($('t30')){tb($('t30'),t30,'IV','hl2');tb($('t40'),t40,'VI','hl')}

const steps=[[20,'920 horas de cursos de aperfeiçoamento ou graduação, no último nível da carreira','blue'],[25,'1.200 horas/aula de aperfeiçoamento ou especialização, com 2 anos no último nível','green'],[30,'Mestrado na área de atribuição do cargo','orange'],[40,'Doutorado na área de atribuição do cargo','red']];
if($('steps'))$('steps').innerHTML=steps.map(([p,t,c])=>`<div class="step"><b>${p}%</b><div class="track"><div class="fill" style="width:${p/40*100}%;min-width:62%;background:var(--${c})">${esc(t)}</div></div></div>`).join('');

const reqs=[
 ['Agendamento de férias','Prazos, procedimentos e documentação necessária para agendar suas férias.'],
 ['Homologação de atestado médico','Requisitos e procedimentos para homologar afastamentos por motivo de saúde.'],
 ['Entrega de frequência','Orientações para o registro preciso e pontual da sua frequência de trabalho.'],
 ['Avaliação do estágio probatório','Critérios de avaliação, etapas do processo e orientações para uma avaliação justa.'],
 ['Atualização cadastral','Mantenha seus dados pessoais e de contato atualizados junto à ASDUC.'],
 ['Suporte e contato','Dúvidas em algum procedimento? Nossa equipe ajuda você de forma ágil.']
];
if($('reqs'))$('reqs').innerHTML=reqs.map(([t,d],i)=>`<div class="row" style="--c:var(--${C[i]})"><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></div>`).join('');

const D='https://drive.google.com/file/d/';
const docs=[
 ['Regimento Interno da SEDHS','1444g4EfAiDjxXHHIjVFtERE2krrWxZYe'],
 ['Portaria de Regulamentação de Horários dos Servidores da SEDHS','1lHAxZSa6ah-nqOd_aGfwhRGTQ8Qo9nCa'],
 ['Lei de Criação do Cargo de Educador Social no Município de Goiânia','14Kq5M_pSqmuj2Zza4s-Xnpgz4VihJS3L'],
 ['Resolução nº 09/2014 do CNAS','14JIJ13B71sNHrBzmANGaEH65vg9tqsUC'],
 ['Estatuto dos Servidores Públicos do Município de Goiânia','13Ra0qENBrJLXR4w0Qpr38Es0vZ5vxjek'],
 ['Manual de Padronização dos Atos Oficiais (PGM)','15Unvf1f20z4xa263fP0T6ukC_cNq7vcz']
];
if($('docs'))$('docs').innerHTML=docs.map(([t,id],i)=>`<a class="row" href="${D}${esc(id)}/view" style="--c:var(--${C[i]})"><div><h3>${esc(t)}</h3><p>PDF no Google Drive</p></div></a>`).join('');

const people=[['Bergson Faleiro Miranda','Presidente do Conselho Fiscal','yellow'],['Renata Cardoso Azevedo','1ª Conselheira, Educadora Social','red'],['Evelline Michelle Vieira Costa','2ª Conselheira, Educadora Social','blue']];
if($('people'))$('people').innerHTML=people.map(([n,r,c])=>`<div class="person" style="--c:var(--${c})"><b>${esc(n)}</b><span>${esc(r)}</span></div>`).join('');

const nav=$('nav'),mb=$('menu');
mb.addEventListener('click',()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');mb.setAttribute('aria-expanded','false')}});
}

// busca em Serviços
{const q=document.getElementById('busca');if(q){const rows=[...document.querySelectorAll('#reqs .row,#docs .row')],none=document.getElementById('nada');
q.addEventListener('input',()=>{const t=q.value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();let n=0;
for(const r of rows){const ok=!t||r.textContent.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(t);r.hidden=!ok;n+=ok}
none.hidden=n>0;for(const g of document.querySelectorAll('#reqs,#docs'))g.closest('section').hidden=![...g.querySelectorAll('.row')].some(r=>!r.hidden)})}}
// links antigos da página única (ex.: /#contato) levam à página nova
{const m={'#quem-somos':'quem-somos.html','#conselho':'quem-somos.html#conselho','#pautas':'direitos.html','#requerimentos':'servicos.html#requerimentos','#documentos':'servicos.html#documentos','#noticias':'noticias.html','#contato':'contato.html','#aniversarios':'contato.html#aniversarios'};
const h=location.hash;if(m[h]&&!document.getElementById(h.slice(1)))location.replace(m[h])}
