'use strict';
/* PILI Management — versão para celular (instala pela Tela de Início).
   Conversa com o mesmo serviço do Google que o aplicativo do computador. */
const VERSAO_APP = '1.0.1';

/* ================= utilidades ================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MIN = 60000;
const dois = (n) => String(n).padStart(2, '0');
const inicioDia = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const somaDias = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const inicioSemana = (d) => { const x = inicioDia(d); return somaDias(x, -((x.getDay() + 6) % 7)); };
const mesmoDia = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const fmtHora = (d) => `${dois(d.getHours())}:${dois(d.getMinutes())}`;
const fmtDataCampo = (d) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const DIAS_CURTO = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const fmtDiaLongo = (d) => `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
function fmtQuando(d) {
  const h = inicioDia(new Date());
  if (mesmoDia(d, h)) return 'hoje';
  if (mesmoDia(d, somaDias(h, 1))) return 'amanhã';
  if (mesmoDia(d, somaDias(h, -1))) return 'ontem';
  return `${DIAS_CURTO[d.getDay()]}, ${dois(d.getDate())}/${dois(d.getMonth() + 1)}`;
}
const fmtDuracao = (m) => { const h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h}h${dois(r)}` : `${h}h`) : `${r} min`; };
function fmtWhats(n) {
  const d = String(n || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('55') && (d.length === 12 || d.length === 13)) { const l = d.slice(2); return l.length === 11 ? `(${l.slice(0, 2)}) ${l.slice(2, 7)}-${l.slice(7)}` : `(${l.slice(0, 2)}) ${l.slice(2, 6)}-${l.slice(6)}`; }
  if (d.startsWith('1') && d.length === 11) return `+1 (${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7)}`;
  return '+' + d;
}
const whatsValido = (t) => { const d = String(t || '').replace(/\D/g, ''); return d.length >= 8 && d.length <= 15; };

const STATUS = [
  { id: 'iniciado', nome: 'Iniciado', cor: 'var(--st-iniciado)', prox: 'Pôr em andamento' },
  { id: 'andamento', nome: 'Em andamento', cor: 'var(--st-andamento)', prox: 'Finalizar' },
  { id: 'finalizado', nome: 'Finalizado', cor: 'var(--st-finalizado)', prox: null },
];
const statusDe = (id) => STATUS.find((s) => s.id === id) || STATUS[0];

const IC = {
  hoje: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  agenda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/></svg>',
  mais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  rel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  conta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/></svg>',
  esq: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>',
  dir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
  atualizar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>',
  compartilhar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>',
};
const LOGO = '<svg viewBox="260 200 540 580"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9b0ff"/><stop offset="1" stop-color="#9b5cff"/></linearGradient></defs><path fill="url(#lg)" d="M280 218 L700 218 L782 298 L782 450 L703 527 L493 527 L493 758 L437 758 L390 712 L390 435 L678 435 L678 313 L427 313 Z M305 338 L493 338 L493 410 L420 410 Z"/></svg>';

/* ================= estado ================= */
const E = {
  cfg: JSON.parse(localStorage.pm_cel || '{}'),
  sessao: null, servico: 1, itens: new Map(), versao: 0,
  aba: 'hoje', dia: inicioDia(new Date()), semana: inicioSemana(new Date()),
  filtroPessoa: 'eu', relPeriodo: '30', ultimaSinc: 0, sinc: 'ok',
};
const guardarCfg = () => { localStorage.pm_cel = JSON.stringify(E.cfg); };
const eu = () => E.sessao.eu;
const ehAdmin = () => !!E.sessao?.eu.admin;
const podeRel = () => E.servico >= 2 && !!(E.sessao?.eu.admin || E.sessao?.eu.verRelatorios);
const pessoa = (id) => E.sessao.pessoas.find((p) => p.id === id);
const produto = (id) => E.sessao.produtos.find((p) => p.id === id);
const podeMexer = (it) => !it.externo && (ehAdmin() || it.funcionario === eu().id || it.criadoPor === eu().id);
const corProduto = (it) => (it.externo ? '#6e6787' : produto(it.produto)?.cor || '#6e6787');
const nomeProduto = (it) => (it.externo ? 'Evento da agenda' : produto(it.produto)?.nome || 'Produto removido');
const iniciais = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
const avatar = (p) => `<span class="avatar" style="background:${esc(p?.cor || '#555')}">${esc(iniciais(p?.nome))}</span>`;
const etiquetaProduto = (it) => { const c = corProduto(it); return `<span class="prod" style="color:${c};background:color-mix(in srgb, ${c} 15%, transparent)"><i style="background:${c}"></i>${esc(nomeProduto(it))}</span>`; };
const etiquetaStatus = (id) => { const s = statusDe(id); return `<span class="st ${s.id}"><i></i>${s.nome}</span>`; };

/* ================= serviço ================= */
async function api(acao, dados) {
  let r;
  try {
    const resp = await fetch(E.cfg.url, { method: 'POST', body: JSON.stringify({ acao, codigo: E.cfg.codigo, dados: dados || {} }), redirect: 'follow' });
    r = JSON.parse(await resp.text());
  } catch (e) {
    const err = new Error('Sem conexão com o serviço. Confira a internet.');
    err.offline = true;
    throw err;
  }
  if (!r || !r.ok) { const err = new Error(r?.erro || 'Algo deu errado.'); err.resposta = r || {}; throw err; }
  return r;
}
function aviso(texto, tipo) {
  const a = document.createElement('div');
  a.className = 'aviso ' + (tipo || '');
  a.textContent = texto;
  $('#avisos').appendChild(a);
  setTimeout(() => a.remove(), tipo === 'erro' ? 5000 : 2800);
}
function lerConvite(texto) {
  const m = String(texto || '').match(/PM1\.([A-Za-z0-9_-]+)/);
  if (!m) return null;
  try {
    const t = decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))));
    const i = t.lastIndexOf('|');
    return { url: t.slice(0, i), codigo: t.slice(i + 1) };
  } catch { return null; }
}

/* ================= início ================= */
const noIphone = /iPhone|iPad|iPod/.test(navigator.userAgent);
const instalado = () => window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

async function iniciar() {
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  if (noIphone && !instalado() && !sessionStorage.pm_navegador) return telaInstalar();
  if (E.cfg.url && E.cfg.codigo) {
    try { await entrar(); return; } catch (e) { return telaEntrar(e.message); }
  }
  telaEntrar();
}

function telaInstalar() {
  $('#raiz').innerHTML = `<div class="entrar">
    <div class="logo">${LOGO}</div>
    <h1>Instale o <em>PILI Management</em> no seu iPhone</h1>
    <p class="sub">Fica com ícone na Tela de Início e abre em tela cheia, como um app normal.</p>
    <div class="passosInstalar">
      <div><b class="n">1</b><span>Toque em <b>Compartilhar</b> ${IC.compartilhar} na barra do Safari (embaixo ou em cima).</span></div>
      <div><b class="n">2</b><span>Role e toque em <b>Adicionar à Tela de Início</b>.</span></div>
      <div><b class="n">3</b><span>Toque em <b>Adicionar</b>. Depois abra pelo ícone roxo <b>PILI Mgmt</b>.</span></div>
    </div>
    <p class="sub" style="font-size:13.5px">Importante: entre com o seu convite <b>dentro do app instalado</b> (pelo ícone), não aqui no Safari.</p>
    <button class="linkLeve" id="btNavegador">Usar aqui no navegador mesmo assim</button>
  </div>`;
  $('#btNavegador').onclick = () => { sessionStorage.pm_navegador = '1'; iniciar(); };
}

function telaEntrar(erro) {
  E.sessao = null;
  $('#raiz').innerHTML = `<div class="entrar">
    <div class="logo">${LOGO}</div>
    <h1>Agenda da equipe,<br><em>no seu bolso.</em></h1>
    <p class="sub">Cole o convite que o dono te mandou no WhatsApp. É o mesmo do aplicativo do computador.</p>
    ${erro ? `<div class="alerta erro">${esc(erro)}</div>` : ''}
    <form id="fEntrar" autocomplete="off">
      <div class="campo"><label>Convite</label><textarea class="entrada" id="eConvite" rows="3" placeholder="Cole aqui a mensagem do convite (com PM1....)"></textarea></div>
      <details style="margin-bottom:14px;color:var(--texto2);font-size:14px"><summary>Não tenho convite, tenho endereço e código</summary>
        <div class="campo" style="margin-top:12px"><label>Endereço do serviço</label><input class="entrada" id="eUrl" placeholder="https://script.google.com/.../exec" value="${esc(E.cfg.url || '')}"></div>
        <div class="campo"><label>Código de acesso</label><input class="entrada" id="eCodigo" type="password"></div>
      </details>
      <button class="bt principal cheio" id="btEntrar">Entrar</button>
    </form>
    <p class="sub" style="font-size:12.5px;margin-top:22px;text-align:center">PILI Management ${VERSAO_APP} · celular · Pili Colapso</p>
  </div>`;
  $('#fEntrar').onsubmit = async (e) => {
    e.preventDefault();
    const conv = lerConvite($('#eConvite').value);
    const dados = conv || { url: $('#eUrl').value.trim(), codigo: $('#eCodigo').value.trim() };
    if (!/^https:\/\//.test(dados.url || '')) return telaEntrar('Cole o convite completo (a mensagem com PM1...).');
    if (!dados.codigo) return telaEntrar('Falta o código de acesso.');
    const bt = $('#btEntrar'); bt.disabled = true; bt.innerHTML = '<span class="girando" style="width:18px;height:18px"></span> Entrando…';
    E.cfg = { ...E.cfg, url: dados.url, codigo: dados.codigo };
    try { await entrar(); guardarCfg(); } catch (err) { telaEntrar(err.message); }
  };
}

async function entrar() {
  const r = await api('entrar');
  E.sessao = { eu: r.eu, pessoas: r.pessoas, produtos: r.produtos };
  E.servico = r.servico || 1;
  E.versao = r.versao;
  E.itens.clear();
  montar();
  sincronizar();
}

/* ================= estrutura ================= */
const ABAS = [
  { id: 'hoje', nome: 'Hoje', ic: 'hoje' },
  { id: 'agenda', nome: 'Agenda', ic: 'agenda' },
  { id: 'novo', nome: '', ic: 'mais', especial: true },
  { id: 'relatorios', nome: 'Relatórios', ic: 'rel', pode: podeRel },
  { id: 'conta', nome: 'Conta', ic: 'conta' },
];
function montar() {
  $('#raiz').innerHTML = `<div class="app">
    <header class="cabeca"><h1 id="titulo"></h1><span class="sinc" id="sinc"></span><button class="btIcone" id="btAtualizar" aria-label="Atualizar">${IC.atualizar}</button></header>
    <main class="conteudo" id="conteudo"></main>
    <nav class="abas" id="abas"></nav>
  </div>`;
  $('#btAtualizar').onclick = () => sincronizar(true);
  desenharAbas();
  desenhar();
}
function desenharAbas() {
  $('#abas').innerHTML = ABAS.filter((a) => !a.pode || a.pode()).map((a) => a.especial
    ? `<button class="mais" data-aba="${a.id}" aria-label="Novo agendamento">${IC[a.ic]}</button>`
    : `<button data-aba="${a.id}" class="${E.aba === a.id ? 'ativo' : ''}">${IC[a.ic]}<span>${a.nome}</span></button>`).join('');
  $$('#abas [data-aba]').forEach((b) => (b.onclick = () => {
    if (b.dataset.aba === 'novo') return abrirFormulario();
    E.aba = b.dataset.aba;
    window.scrollTo(0, 0);
    desenharAbas(); desenhar(); sincronizar();
  }));
}
function desenhar() {
  if (!E.sessao || !$('#conteudo')) return;
  const titulos = { hoje: 'Hoje', agenda: 'Agenda', relatorios: 'Relatórios', conta: 'Conta' };
  $('#titulo').textContent = titulos[E.aba];
  const c = $('#conteudo');
  if (E.aba === 'hoje') return paginaHoje(c);
  if (E.aba === 'agenda') return paginaAgenda(c);
  if (E.aba === 'relatorios') return paginaRelatorios(c);
  if (E.aba === 'conta') return paginaConta(c);
}
function desenharSinc() {
  const el = $('#sinc');
  if (el) el.className = 'sinc ' + (E.sinc === 'carregando' ? 'carregando' : E.sinc === 'erro' ? 'erro' : '');
}

/* ================= sincronização ================= */
function faixa() {
  const h = inicioDia(new Date());
  if (E.aba === 'agenda') return [E.semana, somaDias(E.semana, 7)];
  if (E.aba === 'relatorios') return [somaDias(h, E.relPeriodo === 'mes' ? -(h.getDate() - 1) : -Number(E.relPeriodo) + 1), somaDias(h, 1)];
  return [somaDias(h, -1), somaDias(h, 8)];
}
let sincronizando = false;
async function sincronizar(avisar) {
  if (!E.sessao || sincronizando) return;
  sincronizando = true;
  E.sinc = 'carregando'; desenharSinc();
  try {
    const [a, b] = faixa();
    const r = await api('listar', { inicio: a.toISOString(), fim: b.toISOString() });
    for (const [id, it] of E.itens) if (new Date(it.fim) > a && new Date(it.inicio) < b) E.itens.delete(id);
    r.itens.forEach((it) => E.itens.set(it.id, it));
    E.versao = r.versao;
    E.ultimaSinc = Date.now();
    E.sinc = 'ok';
    if (!$('#folha .painel')) desenhar();
    if (avisar) aviso('Atualizado', 'ok');
  } catch (e) {
    E.sinc = 'erro';
    if (e.resposta?.codigoInvalido) { aviso('Seu código não vale mais. Peça um novo convite.', 'erro'); return sair(); }
    if (avisar) aviso(e.message, 'erro');
  } finally {
    sincronizando = false;
    desenharSinc();
  }
}
// a cada 20 s (com o app aberto) pergunta se algo mudou
setInterval(async () => {
  if (!E.sessao || document.hidden) return;
  try { const r = await api('versao'); if (r.versao !== E.versao || Date.now() - E.ultimaSinc > 3 * MIN) sincronizar(); } catch { E.sinc = 'erro'; desenharSinc(); }
}, 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && E.sessao) sincronizar(); });

/* ================= cartões ================= */
function cartao(it, comDia) {
  const a = new Date(it.inicio), b = new Date(it.fim);
  const s = statusDe(it.status);
  const p = pessoa(it.funcionario);
  return `<div class="cartao ${it.status}" style="--cor:${corProduto(it)}" data-item="${esc(it.id)}">
    <div class="l1"><span class="hora num">${comDia ? fmtQuando(a) + ' · ' : ''}${fmtHora(a)} – ${fmtHora(b)}</span>${it.externo ? '' : etiquetaStatus(it.status)}</div>
    <div class="cli">${esc(it.cliente)}</div>
    <div class="l3">${etiquetaProduto(it)}${p ? `<span class="quem">${avatar(p)}${esc(p.id === eu().id ? 'Você' : p.nome.split(' ')[0])}</span>` : ''}</div>
    ${podeMexer(it) && s.prox ? `<button class="avancar" data-avancar="${esc(it.id)}">${s.prox} →</button>` : ''}
  </div>`;
}
function ligarCartoes(c) {
  $$('[data-item]', c).forEach((el) => (el.onclick = (e) => {
    if (e.target.closest('[data-avancar]')) return;
    const it = E.itens.get(el.dataset.item);
    if (it) abrirDetalhe(it);
  }));
  $$('[data-avancar]', c).forEach((b) => (b.onclick = () => {
    const it = E.itens.get(b.dataset.avancar);
    const i = STATUS.findIndex((s) => s.id === it.status);
    if (STATUS[i + 1]) mudarStatus(it, STATUS[i + 1].id);
  }));
}
const doDia = (d) => [...E.itens.values()].filter((i) => mesmoDia(new Date(i.inicio), d)).sort((a, b) => new Date(a.inicio) - new Date(b.inicio));
const passaPessoa = (it) => E.filtroPessoa === 'todos' || it.funcionario === (E.filtroPessoa === 'eu' ? eu().id : E.filtroPessoa);
function filtroPessoas() {
  const ops = [['eu', 'Só os meus'], ['todos', 'Equipe toda'], ...E.sessao.pessoas.filter((p) => p.ativo !== false && p.id !== eu().id).map((p) => [p.id, p.nome.split(' ')[0]])];
  return `<div class="filtroPessoas">${ops.map(([v, n]) => `<button data-fp="${esc(v)}" class="${E.filtroPessoa === v ? 'ativo' : ''}">${v !== 'eu' && v !== 'todos' ? avatar(pessoa(v)) : ''}${esc(n)}</button>`).join('')}</div>`;
}
function ligarFiltroPessoas(c) {
  $$('[data-fp]', c).forEach((b) => (b.onclick = () => { E.filtroPessoa = b.dataset.fp; desenhar(); }));
}

/* ================= hoje ================= */
function paginaHoje(c) {
  const h = inicioDia(new Date());
  const hoje = doDia(h).filter((i) => !i.externo);
  const meus = hoje.filter((i) => i.funcionario === eu().id);
  const pend = meus.filter((i) => i.status !== 'finalizado').length;
  const hr = new Date().getHours();
  const lista = hoje.filter(passaPessoa);
  const prox = [...E.itens.values()].filter((i) => !i.externo && passaPessoa(i) && new Date(i.inicio) >= somaDias(h, 1)).sort((a, b) => new Date(a.inicio) - new Date(b.inicio)).slice(0, 10);
  const cont = (s) => lista.filter((i) => i.status === s).length;
  c.innerHTML = `
    <div class="ola"><h2>${hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite'}, ${esc(eu().nome.split(' ')[0])}.</h2>
      <p>${fmtDiaLongo(h)} · ${pend ? `<b>${pend}</b> ${pend === 1 ? 'instalação pendente' : 'instalações pendentes'} para você` : 'nada pendente para você'}</p></div>
    <div class="contadores">${STATUS.map((s) => `<div class="contador"><span><i style="background:${s.cor}"></i>${s.nome}</span><b class="num">${cont(s.id)}</b></div>`).join('')}</div>
    <div class="secao">Hoje</div>
    ${filtroPessoas()}
    ${lista.length ? lista.map((i) => cartao(i)).join('') : '<div class="vazio">Nada agendado para hoje aqui.</div>'}
    <div class="secao">Próximos dias</div>
    ${prox.length ? prox.map((i) => cartao(i, true)).join('') : '<div class="vazio">Nada nos próximos dias.</div>'}`;
  ligarCartoes(c); ligarFiltroPessoas(c);
}

/* ================= agenda ================= */
function paginaAgenda(c) {
  const h = inicioDia(new Date());
  const dias = Array.from({ length: 7 }, (_, i) => somaDias(E.semana, i));
  const lista = doDia(E.dia).filter(passaPessoa);
  c.innerHTML = `
    <div class="semana"><button class="seta" id="agAnt">${IC.esq}</button>
      ${dias.map((d) => `<button class="dia ${mesmoDia(d, h) ? 'hoje' : ''} ${mesmoDia(d, E.dia) ? 'ativo' : ''} ${doDia(d).some(passaPessoa) ? 'tem' : ''}" data-dia="${d.getTime()}"><small>${DIAS_CURTO[d.getDay()]}</small><b class="num">${d.getDate()}</b><em></em></button>`).join('')}
      <button class="seta" id="agProx">${IC.dir}</button></div>
    ${filtroPessoas()}
    <div class="tituloDia">${mesmoDia(E.dia, h) ? 'Hoje, ' : ''}${fmtDiaLongo(E.dia)}</div>
    ${lista.length ? lista.map((i) => cartao(i)).join('') : `<div class="vazio">Nada neste dia.<br><button class="bt" id="agNovo" style="margin-top:12px">Agendar neste dia</button></div>`}`;
  $$('[data-dia]', c).forEach((b) => (b.onclick = () => { E.dia = new Date(Number(b.dataset.dia)); desenhar(); }));
  const mover = (n) => { E.semana = somaDias(E.semana, n * 7); E.dia = somaDias(E.dia, n * 7); desenhar(); sincronizar(); };
  $('#agAnt').onclick = () => mover(-1);
  $('#agProx').onclick = () => mover(1);
  $('#agNovo', c)?.addEventListener('click', () => { const d = new Date(E.dia); d.setHours(10, 0, 0, 0); abrirFormulario(null, d); });
  ligarCartoes(c); ligarFiltroPessoas(c);
}

/* ================= folha (janela de baixo) ================= */
function abrirFolha(html) {
  $('#folha').innerHTML = `<div class="veu"></div><div class="painel"><div class="alca"></div>${html}</div>`;
  $('#folha .veu').onclick = fecharFolha;
  return $('#folha .painel');
}
function fecharFolha() { $('#folha').innerHTML = ''; desenhar(); }

const estrelas = (n) => (typeof n === 'number' ? `<span class="estrelas">${'★'.repeat(n)}<b>${'★'.repeat(5 - n)}</b></span>` : '—');
const simNao = (r) => (!r || r.v === null || r.v === undefined ? '—' : r.v ? '<span class="sim">Sim</span>' : '<span class="nao">Não</span>');

function abrirDetalhe(it) {
  const a = new Date(it.inicio), b = new Date(it.fim);
  const p = pessoa(it.funcionario);
  const ed = podeMexer(it);
  const r = it.resp || {};
  const temPesquisa = podeRel() && (it.resp || it.auto);
  const f = abrirFolha(`
    <h2>${esc(it.cliente)}</h2>
    <div class="sub">${etiquetaProduto(it)} ${it.externo ? '' : etiquetaStatus(it.status)}</div>
    ${it.externo ? '' : `<div class="statusBotoes">${STATUS.map((s) => `<button data-st="${s.id}" style="--cor:${s.cor}" class="${it.status === s.id ? 'ativo' : ''}" ${ed ? '' : 'disabled'}><i style="background:${s.cor}"></i>${s.nome}</button>`).join('')}</div>`}
    <dl class="detalhes">
      <div><dt>Quando</dt><dd>${fmtQuando(a)}, ${fmtHora(a)} – ${fmtHora(b)}</dd></div>
      ${p ? `<div><dt>Responsável</dt><dd>${esc(p.nome)}</dd></div>` : ''}
      ${it.whatsapp ? `<div><dt>WhatsApp</dt><dd>${esc(fmtWhats(it.whatsapp))}</dd></div>` : ''}
      ${it.contato ? `<div><dt>Contato</dt><dd>${esc(it.contato)}</dd></div>` : ''}
      ${it.obs ? `<div><dt>Observações</dt><dd style="white-space:pre-wrap">${esc(it.obs)}</dd></div>` : ''}
    </dl>
    ${temPesquisa ? `<div class="pesquisa"><h4>Pesquisa no WhatsApp</h4>
      ${r.nota ? `<div><span>Nota</span>${estrelas(r.nota.v)}</div>` : ''}
      ${r.resolvido ? `<div><span>Funcionando</span>${simNao(r.resolvido)}</div>` : ''}
      ${r.grupo ? `<div><span>No grupo</span>${simNao(r.grupo)}</div>` : ''}
      ${r.comentario?.v ? `<div style="display:block"><span style="color:var(--texto3)">Comentário</span><br>${esc(r.comentario.v)}</div>` : ''}
      ${!it.resp ? `<div><span>Situação</span><span>${esc({ aguardando: 'Aguardando cliente', concluida: 'Concluída', erro: 'Erro', cancelada: 'Cancelada', rodando: 'Rodando', saiu: 'Pediu para sair' }[it.auto?.estado] || '—')}</span></div>` : ''}
    </div>` : ''}
    <div class="acoes">
      ${it.whatsapp ? `<a class="bt btWhats" href="https://wa.me/${esc(String(it.whatsapp).replace(/\D/g, ''))}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
      ${ed ? `<button class="bt" id="dEditar">Editar</button>` : ''}
      <button class="bt" id="dFechar" ${it.whatsapp && ed ? 'style="grid-column:span 2"' : ''}>Fechar</button>
    </div>`);
  $$('[data-st]', f).forEach((bt) => (bt.onclick = async () => { fecharFolha(); await mudarStatus(it, bt.dataset.st); }));
  $('#dEditar', f)?.addEventListener('click', () => abrirFormulario(it));
  $('#dFechar', f).onclick = fecharFolha;
}

async function mudarStatus(it, status) {
  if (it.status === status) return;
  if (status === 'finalizado' && E.servico >= 2 && !it.externo && !whatsValido(it.whatsapp)) return pedirWhatsapp(it);
  const antes = it.status;
  it.status = status;
  desenhar();
  try {
    const r = await api('status', { id: it.id, status });
    E.itens.set(r.item.id, r.item);
    E.versao = -1;
    aviso(`${it.cliente}: ${statusDe(status).nome}`, 'ok');
  } catch (e) {
    it.status = antes;
    aviso(e.message, 'erro');
  }
  desenhar();
}

function pedirWhatsapp(it) {
  const f = abrirFolha(`<h2>Falta o WhatsApp</h2>
    <p class="sub">Para finalizar o atendimento de <b>${esc(it.cliente)}</b>, preencha o WhatsApp. A pesquisa de satisfação vai para esse número.</p>
    <div class="campo"><label>WhatsApp do cliente</label><input class="entrada" id="wNum" type="tel" placeholder="(11) 99999-0000"><div class="dica">Fora do Brasil: comece com + e o código do país (ex.: +1 980 467 8469).</div></div>
    <div id="wErro"></div>
    <button class="bt principal cheio" id="wOk">Salvar e finalizar</button>
    <button class="bt cheio" id="wCancelar" style="margin-top:8px">Cancelar</button>`);
  const campo = $('#wNum', f);
  setTimeout(() => campo.focus(), 250);
  $('#wCancelar', f).onclick = fecharFolha;
  $('#wOk', f).onclick = async () => {
    if (!whatsValido(campo.value)) { campo.classList.add('faltando'); $('#wErro', f).innerHTML = '<div class="alerta erro">Digite o número com DDD, ex.: 11 99999-0000.</div>'; return; }
    const bt = $('#wOk', f); bt.disabled = true; bt.textContent = 'Salvando…';
    try {
      const r = await api('salvar', { id: it.id, produto: it.produto, cliente: it.cliente, contato: it.contato, whatsapp: campo.value.trim(), funcionario: it.funcionario, status: 'finalizado', obs: it.obs, inicio: it.inicio, fim: it.fim });
      if (r.idAntigo) E.itens.delete(r.idAntigo);
      E.itens.set(r.item.id, r.item);
      E.versao = -1;
      fecharFolha();
      aviso(`${it.cliente}: Finalizado`, 'ok');
    } catch (e) {
      bt.disabled = false; bt.textContent = 'Salvar e finalizar';
      $('#wErro', f).innerHTML = `<div class="alerta erro">${esc(e.message)}</div>`;
    }
  };
}

/* ================= novo / editar ================= */
function abrirFormulario(item, quando) {
  const novo = !item;
  const ini0 = quando ? new Date(quando) : (() => { const d = new Date(); d.setMinutes(d.getMinutes() < 30 ? 30 : 60, 0, 0); return d; })();
  const base = item || { produto: E.sessao.produtos.find((p) => p.ativo !== false)?.id, cliente: '', contato: '', whatsapp: '', funcionario: eu().id, status: 'iniciado', obs: '', inicio: ini0.toISOString(), fim: new Date(+ini0 + 60 * MIN).toISOString() };
  const ini = new Date(base.inicio), fim = new Date(base.fim);
  const prods = E.sessao.produtos.filter((p) => p.ativo !== false || p.id === base.produto);
  const pessoas = E.sessao.pessoas.filter((p) => p.ativo !== false || p.id === base.funcionario);
  const est = { produto: base.produto, status: base.status };
  const f = abrirFolha(`
    <h2>${novo ? 'Novo agendamento' : 'Editar agendamento'}</h2>
    <div class="campo" style="margin-top:12px"><label>Produto</label><div class="escolhaProd">${prods.map((p) => `<button type="button" data-prod="${p.id}" style="--cor:${p.cor}" class="${base.produto === p.id ? 'ativo' : ''}"><i style="background:${p.cor}"></i>${esc(p.nome)}</button>`).join('')}</div></div>
    <div class="campo"><label>Nome do cliente</label><input class="entrada" id="fCliente" value="${esc(base.cliente)}" placeholder="Ex.: João Silva"></div>
    ${E.servico >= 2 ? `<div class="campo"><label>WhatsApp do cliente</label><input class="entrada" id="fWhats" type="tel" value="${esc(fmtWhats(base.whatsapp))}" placeholder="(11) 99999-0000"><div class="dica">Obrigatório: a confirmação e a pesquisa vão para ele. Fora do Brasil: comece com + e o código do país.</div></div>` : ''}
    <div class="campo"><label>Contato (outro)</label><input class="entrada" id="fContato" value="${esc(base.contato)}" placeholder="Discord, Instagram, e-mail…"></div>
    <div class="campo"><label>Quem vai instalar</label><select class="entrada" id="fPessoa">${pessoas.map((p) => `<option value="${p.id}" ${base.funcionario === p.id ? 'selected' : ''}>${esc(p.nome)}${p.id === eu().id ? ' (você)' : ''}</option>`).join('')}</select></div>
    <div class="campo"><label>Dia</label><input class="entrada" type="date" id="fData" value="${fmtDataCampo(ini)}"></div>
    <div class="linha2"><div class="campo"><label>Começa</label><input class="entrada" type="time" id="fIni" value="${fmtHora(ini)}"></div><div class="campo"><label>Termina</label><input class="entrada" type="time" id="fFim" value="${fmtHora(fim)}"></div></div>
    <div class="duracoes" id="fDur">${[30, 60, 90, 120, 180].map((m) => `<button type="button" data-dur="${m}">${fmtDuracao(m)}</button>`).join('')}</div>
    <div class="campo"><label>Status</label><div class="statusBotoes" id="fStatus" style="margin:0">${STATUS.map((s) => `<button type="button" data-st="${s.id}" style="--cor:${s.cor}" class="${base.status === s.id ? 'ativo' : ''}"><i style="background:${s.cor}"></i>${s.nome}</button>`).join('')}</div></div>
    <div class="campo"><label>Observações</label><textarea class="entrada" id="fObs" placeholder="Ex.: placa NVIDIA, prefere chamada no Discord">${esc(base.obs)}</textarea></div>
    <div id="fErro"></div>
    <button class="bt principal cheio" id="fSalvar">${novo ? 'Agendar' : 'Salvar'}</button>
    ${!novo ? '<button class="bt perigo cheio" id="fApagar" style="margin-top:8px">Apagar agendamento</button>' : ''}
    <button class="bt cheio" id="fCancelar" style="margin-top:8px">Cancelar</button>`);
  $$('[data-prod]', f).forEach((b) => (b.onclick = () => { est.produto = b.dataset.prod; $$('[data-prod]', f).forEach((x) => x.classList.toggle('ativo', x === b)); }));
  $$('#fStatus [data-st]', f).forEach((b) => (b.onclick = () => { est.status = b.dataset.st; $$('#fStatus [data-st]', f).forEach((x) => x.classList.toggle('ativo', x === b)); }));
  const ler = () => {
    const [y, m, d] = $('#fData', f).value.split('-').map(Number);
    const [hi, mi] = ($('#fIni', f).value || '0:0').split(':').map(Number);
    const [hf, mf] = ($('#fFim', f).value || '0:0').split(':').map(Number);
    const a = new Date(y, m - 1, d, hi, mi), b = new Date(y, m - 1, d, hf, mf);
    if (b <= a) b.setDate(b.getDate() + 1);
    return [a, b];
  };
  let dur = (fim - ini) / MIN;
  const marcarDur = () => { const [a, b] = ler(); $$('[data-dur]', f).forEach((x) => x.classList.toggle('ativo', Number(x.dataset.dur) === Math.round((b - a) / MIN))); };
  $('#fIni', f).onchange = () => { const [a] = ler(); $('#fFim', f).value = fmtHora(new Date(+a + dur * MIN)); marcarDur(); };
  $('#fFim', f).onchange = () => { const [a, b] = ler(); dur = (b - a) / MIN; marcarDur(); };
  $$('[data-dur]', f).forEach((b) => (b.onclick = () => { dur = Number(b.dataset.dur); const [a] = ler(); $('#fFim', f).value = fmtHora(new Date(+a + dur * MIN)); marcarDur(); }));
  marcarDur();
  $('#fCancelar', f).onclick = fecharFolha;
  const erro = (m) => { $('#fErro', f).innerHTML = `<div class="alerta erro">${esc(m)}</div>`; $('#fErro', f).scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  $('#fSalvar', f).onclick = async () => {
    const [a, b] = ler();
    const dados = {
      id: item?.id, produto: est.produto, status: est.status,
      cliente: $('#fCliente', f).value.trim(), contato: $('#fContato', f).value.trim(),
      funcionario: $('#fPessoa', f).value, obs: $('#fObs', f).value.trim(),
      inicio: a.toISOString(), fim: b.toISOString(),
      ...($('#fWhats', f) ? { whatsapp: $('#fWhats', f).value.trim() } : {}),
    };
    if (!dados.produto) return erro('Escolha o produto.');
    if (!dados.cliente) return erro('Digite o nome do cliente.');
    if (isNaN(a) || isNaN(b)) return erro('Confira o dia e os horários.');
    if ((novo || dados.status === 'finalizado') && E.servico >= 2 && !whatsValido(dados.whatsapp)) { $('#fWhats', f)?.classList.add('faltando'); return erro(novo ? 'Preencha o WhatsApp do cliente com DDD. A confirmação do agendamento vai para esse número.' : 'Para marcar como Finalizado, preencha o WhatsApp do cliente com DDD.'); }
    const bt = $('#fSalvar', f); bt.disabled = true; bt.textContent = 'Salvando…';
    try {
      const r = await api('salvar', dados);
      if (r.idAntigo) E.itens.delete(r.idAntigo);
      E.itens.set(r.item.id, r.item);
      E.versao = -1;
      fecharFolha();
      aviso(novo ? 'Agendado! Já está na agenda da equipe.' : 'Salvo.', 'ok');
    } catch (e) {
      bt.disabled = false; bt.textContent = novo ? 'Agendar' : 'Salvar';
      erro(e.message);
    }
  };
  $('#fApagar', f)?.addEventListener('click', async () => {
    if (!confirm(`Apagar o agendamento de ${item.cliente}? Ele sai da agenda de todo mundo.`)) return;
    try { await api('apagar', { id: item.id }); E.itens.delete(item.id); E.versao = -1; fecharFolha(); aviso('Agendamento apagado.', 'ok'); }
    catch (e) { erro(e.message); }
  });
}

/* ================= relatórios ================= */
function paginaRelatorios(c) {
  const [a, b] = faixa();
  const lista = [...E.itens.values()].filter((i) => !i.externo && new Date(i.inicio) >= a && new Date(i.inicio) < b);
  const enviadas = lista.filter((i) => i.auto || i.resp);
  const resp = lista.filter((i) => i.resp && Object.entries(i.resp).some(([k, r]) => k !== 'alerta' && r && r.v !== null && r.v !== undefined));
  const notas = lista.map((i) => i.resp?.nota?.v).filter((v) => typeof v === 'number');
  const pct = (campo) => { const r = lista.map((i) => i.resp?.[campo]?.v).filter((v) => typeof v === 'boolean'); return r.length ? Math.round((r.filter(Boolean).length / r.length) * 100) + '%' : '—'; };
  const motivos = (i) => { const r = i.resp || {}; const m = []; if (typeof r.nota?.v === 'number' && r.nota.v <= 2) m.push(`Nota ${r.nota.v}`); if (r.resolvido?.v === false) m.push('Não está funcionando'); if (r.comentario?.neg) m.push('Comentário negativo'); return m; };
  const alertas = lista.filter((i) => motivos(i).length);
  c.innerHTML = `
    <div class="periodo">${[['7', '7 dias'], ['30', '30 dias'], ['90', '90 dias'], ['mes', 'Este mês']].map(([v, n]) => `<button data-per="${v}" class="${E.relPeriodo === v ? 'ativo' : ''}">${n}</button>`).join('')}</div>
    <div class="kpis">
      <div class="kpi"><span>Finalizados</span><b class="num">${lista.filter((i) => i.status === 'finalizado').length}</b></div>
      <div class="kpi"><span>Responderam</span><b class="num">${resp.length}<small>de ${enviadas.length}</small></b></div>
      <div class="kpi"><span>Nota média</span><b class="num">${notas.length ? (notas.reduce((s, v) => s + v, 0) / notas.length).toFixed(1) : '—'}<small>${notas.length ? notas.length + ' notas' : ''}</small></b></div>
      <div class="kpi"><span>Funcionando</span><b class="num">${pct('resolvido')}</b></div>
      <div class="kpi"><span>No grupo de updates</span><b class="num">${pct('grupo')}</b></div>
      <div class="kpi"><span>Alertas</span><b class="num" style="${alertas.length ? 'color:#fda4af' : ''}">${alertas.length}</b></div>
    </div>
    ${alertas.length ? `<div class="secao">Precisa de atenção</div>${alertas.map((i) => `<div class="alertaItem" data-item="${esc(i.id)}"><b>${esc(i.cliente)}</b> <span style="color:var(--texto3);font-size:13px">· ${esc(nomeProduto(i))} · ${esc(pessoa(i.funcionario)?.nome || '')}</span><div class="motivos">${motivos(i).map((m) => `<span>${esc(m)}</span>`).join('')}</div></div>`).join('')}` : ''}
    <div class="secao">Respostas</div>
    ${resp.length ? resp.sort((x, y) => new Date(y.inicio) - new Date(x.inicio)).map((i) => {
      const r = i.resp || {};
      return `<div class="resposta" data-item="${esc(i.id)}"><div class="topo"><b>${esc(i.cliente)}</b><span style="color:var(--texto3);font-size:12.5px">${fmtQuando(new Date(i.inicio))}</span></div>
        <div class="itens"><span>${estrelas(r.nota?.v)}</span><span>Funciona: ${simNao(r.resolvido)}</span><span>Grupo: ${simNao(r.grupo)}</span></div>
        ${r.comentario?.v ? `<div class="com ${r.comentario.neg ? 'nao' : ''}">“${esc(r.comentario.v)}”</div>` : ''}</div>`;
    }).join('') : '<div class="vazio">Nenhuma resposta neste período.</div>'}`;
  $$('[data-per]', c).forEach((b) => (b.onclick = () => { E.relPeriodo = b.dataset.per; desenhar(); sincronizar(); }));
  $$('[data-item]', c).forEach((el) => (el.onclick = () => { const it = E.itens.get(el.dataset.item); if (it) abrirDetalhe(it); }));
}

/* ================= conta ================= */
function paginaConta(c) {
  const p = eu();
  c.innerHTML = `
    <div class="cartao" style="--cor:${esc(p.cor)};display:flex;align-items:center;gap:12px">
      <span class="avatar" style="width:46px;height:46px;font-size:16px;background:${esc(p.cor)}">${esc(iniciais(p.nome))}</span>
      <div><div style="font-weight:750;font-size:17px">${esc(p.nome)}</div><div style="color:var(--texto3);font-size:13px">${p.dono ? 'Dono' : p.admin ? 'Gerente' : 'Equipe'}</div></div></div>
    <div class="secao">Sobre</div>
    <dl class="detalhes">
      <div><dt>Versão do app</dt><dd>${VERSAO_APP} (celular)</dd></div>
      <div><dt>Serviço</dt><dd>versão ${E.servico}</dd></div>
      <div><dt>Instalado na Tela de Início</dt><dd>${instalado() ? 'Sim' : 'Não'}</dd></div>
    </dl>
    <p style="color:var(--texto3);font-size:13px;line-height:1.5;margin:0 2px 16px">Robô de WhatsApp, Automações, Equipe e Produtos ficam no aplicativo do computador.</p>
    <button class="bt perigo cheio" id="btSair">Sair desta conta</button>`;
  $('#btSair').onclick = () => { if (confirm('Sair desta conta? Para entrar de novo você vai precisar do convite.')) sair(); };
}
function sair() {
  E.cfg.codigo = '';
  guardarCfg();
  E.sessao = null;
  E.itens.clear();
  $('#folha').innerHTML = '';
  telaEntrar();
}

iniciar();
