// Menu do celular
{
  const nav = document.getElementById('nav'), botao = document.getElementById('menu');
  const abrir = (sim) => {
    nav.classList.toggle('open', sim);
    botao.setAttribute('aria-expanded', sim);
    botao.textContent = sim ? 'Fechar' : 'Menu';
  };
  botao.addEventListener('click', () => abrir(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) abrir(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { abrir(false); botao.focus(); }
  });
}

// Busca em Serviços e em Notícias
{
  const campo = document.getElementById('busca');
  if (campo) {
    const limpa = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const itens = [...document.querySelectorAll('.busc > li')].map((li) => [li, limpa(li.textContent)]);
    const nada = document.getElementById('nada');
    campo.addEventListener('input', () => {
      const termo = limpa(campo.value);
      for (const [li, texto] of itens) li.hidden = !texto.includes(termo);
      nada.hidden = itens.some(([li]) => !li.hidden);
      for (const lista of document.querySelectorAll('.busc')) {
        lista.closest('section').hidden = !lista.querySelector(':scope > li:not([hidden])');
      }
    });
  }
}

// Simulador de adicionais. Os vencimentos vêm da tabela de 30 horas da própria página.
// Regras: LC 011/1992 (arts. 83 e 84), Decreto 1.040/2015, Lei 9.129/2011 (arts. 22 a 25) e Decreto 1.104/2012.
{
  const $ = (id) => document.getElementById(id);
  if ($('simulador')) {
    const INCENTIVO = 'Incentivo à Profissionalização', TITULACAO = 'Adicional de Titulação';
    const vencimento = (nivel, letra) => {
      const linha = [...document.querySelectorAll('#t30 tbody tr')].find((tr) => tr.cells[0].textContent === nivel);
      return Number(linha.cells[letra + 1].textContent.replace('.', '').replace(',', '.'));
    };
    const regra = (nivel, formacao) => {
      const ultimo = nivel === 'IV';
      switch (formacao) {
        case '60': return [INCENTIVO, 2.5];
        case '180': return [INCENTIVO, 5];
        case '360': return [INCENTIVO, 9];
        case '720': return [INCENTIVO, 12];
        case '920': return ultimo ? [TITULACAO, 20] : [INCENTIVO, 12, 'No nível IV, as mesmas horas podem dar 20% de Titulação.'];
        case '1200': return ultimo
          ? [TITULACAO, 25, 'Exige dois anos no nível IV. Antes disso, o percentual é de 20%.']
          : [INCENTIVO, 12, 'No nível IV, as mesmas horas podem dar 20% de Titulação e, depois de dois anos, 25%.'];
        case 'esp': return ultimo
          ? [TITULACAO, 20, 'A especialização precisa ser na área do cargo.']
          : [INCENTIVO, 9, 'No nível IV, a especialização na área do cargo pode dar 20% de Titulação.'];
        case 'mes': return [TITULACAO, 30];
        case 'dou': return [TITULACAO, 40];
      }
    };
    const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const calcular = () => {
      const nivel = $('s-nivel').value, letra = $('s-letra'), formacao = $('s-form');
      const base = vencimento(nivel, letra.selectedIndex);
      const [nome, pct, nota] = regra(nivel, formacao.value);
      const pctTexto = String(pct).replace('.', ',') + '%';
      const valor = reais(Math.round(base * pct + 1e-6) / 100);
      $('s-nome').textContent = nome;
      $('s-valor').textContent = valor + ' por mês';
      $('s-conta').textContent = `${pctTexto} sobre o vencimento de ${reais(base)}.`;
      $('s-nota').textContent = nota || '';
      $('s-wa').href = 'https://wa.me/556299298646?text=' + encodeURIComponent(
        `Olá, ASDUC! Fiz a simulação no site: nível ${nivel}, letra ${letra.selectedOptions[0].text}, ` +
        `${formacao.selectedOptions[0].text}. Resultado: ${nome} de ${pctTexto} (${valor}). Podem conferir o meu caso?`);
    };
    $('simulador').addEventListener('input', calcular);
    $('simulador').addEventListener('submit', (e) => e.preventDefault());
    calcular();
  }
}

// Links antigos da página única (ex.: /#contato) levam à página nova
{
  const mapa = { '#quem-somos': 'quem-somos.html', '#conselho': 'quem-somos.html#conselho', '#pautas': 'direitos.html', '#requerimentos': 'servicos.html#requerimentos', '#documentos': 'servicos.html#documentos', '#noticias': 'noticias.html', '#contato': 'contato.html', '#aniversarios': 'contato.html#aniversarios' };
  const h = location.hash;
  if (mapa[h] && !document.getElementById(h.slice(1))) location.replace(mapa[h]);
}

// Abaixo-assinado. Envia para o Apps Script da coleta; sem endereço em data-coleta, só demonstra a tela seguinte.
{
  const form = document.getElementById('f-assina');
  if (form) {
    const $ = (id) => document.getElementById(id);
    const coleta = form.dataset.coleta, botao = form.querySelector('button');
    if (coleta) fetch(coleta + '?total=1').then((r) => r.json()).then(({ total }) => {
      if (!(total > 0)) return;
      $('f-total').textContent = total === 1 ? '1 pessoa já assinou' : `${total.toLocaleString('pt-BR')} pessoas já assinaram`;
      $('f-total').hidden = false;
    }).catch(() => {});
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      $('f-erro').textContent = '';
      botao.disabled = true;
      botao.textContent = 'Enviando...';
      let r = { ok: true };
      if (coleta) {
        const dados = { ...Object.fromEntries(new FormData(form)), aceite: $('f-aceite').checked };
        // Texto simples: o Apps Script não responde à consulta prévia (CORS) que o JSON exigiria.
        r = await fetch(coleta, { method: 'POST', body: JSON.stringify(dados) }).then((x) => x.json())
          .catch(() => ({ ok: false, erro: 'Não conseguimos registrar agora. Tente de novo em alguns minutos.' }));
      }
      botao.disabled = false;
      botao.textContent = 'Assinar';
      if (!r.ok) { $('f-erro').textContent = r.erro; return; }
      if (r.espera) $('f-aviso').textContent = 'Recebemos muitas assinaturas hoje, e o seu e-mail de confirmação pode chegar só amanhã. A sua assinatura entra na conta depois que você tocar no link dele.';
      form.hidden = true;
      $('f-ok').hidden = false;
      $('f-ok').focus();
    });
  }
}

// gov.br: quem abre o assinador sem ter baixado o pedido recebe o arquivo junto
{
  const pdf = document.getElementById('g-pdf'), gov = document.getElementById('g-gov');
  if (pdf && gov) {
    let baixou = false;
    pdf.addEventListener('click', () => {
      baixou = true;
      document.getElementById('g-ok').textContent = 'Pedido baixado. Procure pedido-ao-prefeito.pdf na pasta Downloads.';
    });
    gov.addEventListener('click', () => { if (!baixou) pdf.click(); });
  }
}
