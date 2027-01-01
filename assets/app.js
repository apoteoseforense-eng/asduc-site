// Letra e contraste. A escolha fica só neste navegador; o <head> a aplica antes de a página aparecer.
{
  const h = document.documentElement, $ = (id) => document.getElementById(id);
  const menor = $('l-menor'), maior = $('l-maior'), contraste = $('l-contraste');
  const letra = () => Number(h.dataset.letra || 1);
  const mostrar = () => {
    menor.setAttribute('aria-disabled', letra() === 1);
    maior.setAttribute('aria-disabled', letra() === 3);
    contraste.setAttribute('aria-pressed', 'contraste' in h.dataset);
  };
  const guardar = () => {
    mostrar();
    try { localStorage.setItem('asduc-leitura', JSON.stringify({ letra: letra(), contraste: 'contraste' in h.dataset })); } catch {}
  };
  const mudarLetra = (passo) => {
    const n = Math.min(3, Math.max(1, letra() + passo));
    if (n > 1) h.dataset.letra = n; else delete h.dataset.letra;
    $('l-status').textContent = 'Letra em ' + [100, 125, 150][n - 1] + '%';
    guardar();
  };
  menor.addEventListener('click', () => mudarLetra(-1));
  maior.addEventListener('click', () => mudarLetra(1));
  contraste.addEventListener('click', () => { h.toggleAttribute('data-contraste'); guardar(); });
  mostrar();
}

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
    const nada = document.getElementById('nada'), achados = document.getElementById('achados');
    let espera;
    campo.addEventListener('input', () => {
      const termo = limpa(campo.value);
      for (const [li, texto] of itens) li.hidden = !texto.includes(termo);
      nada.hidden = itens.some(([li]) => !li.hidden);
      for (const lista of document.querySelectorAll('.busc')) {
        lista.closest('section').hidden = !lista.querySelector(':scope > li:not([hidden])');
      }
      // O leitor de tela diz quantos sobraram, depois que a pessoa para de digitar.
      clearTimeout(espera);
      espera = setTimeout(() => {
        const n = itens.filter(([li]) => !li.hidden).length;
        achados.textContent = !termo ? '' : n ? `${n} ${n === 1 ? 'resultado' : 'resultados'}` : nada.textContent;
      }, 600);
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
      if (!(total >= 50)) return; // com poucas assinaturas, o número não aparece
      $('f-total').textContent = `${total.toLocaleString('pt-BR')} pessoas já assinaram`;
      $('f-total').hidden = false;
      $('t-total').textContent = $('f-total').textContent;
      $('t-total').hidden = false;
    }).catch(() => {});
    // Erros escritos ao lado de cada campo e lidos pelo leitor de tela, no lugar do balão do navegador, que some.
    form.noValidate = true;
    const falta = {
      nome: () => 'Escreva o seu nome completo.',
      email: (c) => c.value.trim() ? 'Confira o e-mail. Exemplo: nome@gmail.com' : 'Escreva o seu e-mail.',
      vinculo: () => 'Escolha se você é Educador Social, familiar ou amigo.',
      aceite: () => 'Marque esta caixa para assinar.',
    };
    const conferir = (id) => {
      const campo = $('f-' + id), certo = campo.checkValidity();
      $('e-' + id).textContent = certo ? '' : falta[id](campo);
      if (certo) campo.removeAttribute('aria-invalid'); else campo.setAttribute('aria-invalid', 'true');
      return certo;
    };
    $('f-vinculo').addEventListener('change', (e) => {
      $('f-amigo').textContent = /^Amigo/.test(e.target.value) ? 'Como amigo, você declara apoio ao pedido dos Educadores Sociais e familiares.' : '';
    });
    for (const id in falta) {
      $('f-' + id).addEventListener('input', () => { if ($('f-' + id).hasAttribute('aria-invalid')) conferir(id); });
    }
    // O arquivo do Google só é carregado quando o formulário está perto da tela. Se não carregar, fica a confirmação por e-mail.
    let credencial = '';
    const entrarGoogle = ({ credential }) => {
      if (form.hidden) return confirmarGoogle({ credential });
      let conta;
      try { conta = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))); } catch { return; }
      credencial = credential;
      if (!$('f-nome').value.trim()) $('f-nome').value = conta.name || '';
      $('f-email').value = conta.email;
      for (const id of ['nome', 'email']) if ($('f-' + id).hasAttribute('aria-invalid')) conferir(id);
      $('f-entrar-ok').textContent = `Conta escolhida: ${conta.email}. Confira o seu nome completo, preencha o resto e toque em Assinar.`;
      $('f-depois').textContent = 'Com a conta Google, a sua assinatura é confirmada assim que você tocar em Assinar.';
    };
    const carregarGoogle = () => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client?hl=pt-BR';
      s.onload = () => {
        google.accounts.id.initialize({ client_id: form.dataset.google, callback: entrarGoogle });
        for (const id of ['f-entrar', 'f-google']) {
          google.accounts.id.renderButton($(id + '-botao'), { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', locale: 'pt-BR', width: 280 });
          $(id).hidden = false;
        }
      };
      document.head.append(s);
    };
    if (form.dataset.google) {
      const perto = new IntersectionObserver((v) => { if (v.some((x) => x.isIntersecting)) { perto.disconnect(); carregarGoogle(); } }, { rootMargin: '800px' });
      perto.observe(form);
    }
    const confirmarGoogle = async ({ credential }) => {
      $('f-google-erro').textContent = 'Confirmando...';
      const r = await fetch(coleta, { method: 'POST', body: JSON.stringify({ google: credential, nome: $('f-nome').value, email: $('f-email').value }) })
        .then((x) => x.json()).catch(() => ({ ok: false, erro: 'Não deu certo agora. Tente de novo ou confirme pelo e-mail.' }));
      if (!r.ok) { $('f-google-erro').textContent = r.erro; return; }
      $('f-google').hidden = true;
      $('f-ok-t').textContent = 'Pronto, a sua assinatura está valendo';
      $('f-aviso').textContent = 'Obrigado por apoiar os Educadores Sociais de Goiânia. Você não precisa fazer mais nada, nem abrir o e-mail que enviamos.';
      $('f-ok').focus();
    };
    let enviando = false;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (enviando) return;
      $('f-erro').textContent = '';
      const errados = Object.keys(falta).filter((id) => !conferir(id));
      if (errados.length) { $('f-' + errados[0]).focus(); return; }
      // aria-disabled, e não disabled: o botão desativado perde o foco, e o leitor de tela se perde na página.
      enviando = true;
      botao.setAttribute('aria-disabled', 'true');
      botao.textContent = $('f-status').textContent = 'Enviando...';
      let r = { ok: true };
      if (coleta) {
        const dados = { ...Object.fromEntries(new FormData(form)), aceite: $('f-aceite').checked };
        // Texto simples: o Apps Script não responde à consulta prévia (CORS) que o JSON exigiria.
        r = await fetch(coleta, { method: 'POST', body: JSON.stringify(dados) }).then((x) => x.json())
          .catch(() => ({ ok: false, erro: 'Não conseguimos registrar agora. Tente de novo em alguns minutos.' }));
      }
      enviando = false;
      botao.removeAttribute('aria-disabled');
      botao.textContent = 'Assinar';
      $('f-status').textContent = '';
      if (!r.ok) { $('f-erro').textContent = r.erro; return; }
      if (r.espera) $('f-aviso').textContent = 'Recebemos muitas assinaturas hoje, e o seu e-mail de confirmação pode chegar só amanhã. A sua assinatura entra na conta depois que você tocar no link dele.';
      form.hidden = true;
      $('f-ok').hidden = false;
      $('f-ok').focus();
      if (credencial) confirmarGoogle({ credential: credencial });
    });
  }
}
