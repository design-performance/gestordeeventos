
// =====================================================================
// Gestor de Eventos — lógica do app (v18)
// Editável aqui; monte os HTMLs publicados com: python3 tools/build.py
// =====================================================================

const VERSAO = 'v20 · 10 dez 2026';

/*@@LEGAL@@*/

// ---------- Tipos, status, categorias ----------
// Cores escuras o bastante para texto branco (contraste ≥ 4,5:1).
const TYPES = [
  { k: 'Casamento', c: '#8b5a70', short: 'CASA' },
  { k: 'Corporativo', c: 'var(--accent-700)', short: 'CORP' },
  { k: 'Show', c: '#4a5d7a', short: 'SHOW' },
  { k: 'Feira', c: '#5d693c', short: 'FEIR' },
  { k: 'Interno', c: '#57524c', short: 'INTE' },
  { k: 'Workshop', c: '#a8311a', short: 'WORK' },
  { k: 'Outro', c: '#66635c', short: 'EVEN' }
];
const STATUS = ['Planejado', 'Confirmado', 'Concluído', 'Cancelado'];
const CATS = ['Buffet', 'Estrutura', 'Som & Luz', 'Equipe', 'Marketing', 'Deslocamento', 'Outros'];
const CATC = { 'Buffet': 'var(--accent-500)', 'Estrutura': '#4a5d7a', 'Som & Luz': '#5d693c', 'Equipe': '#8b5a70', 'Marketing': '#a8311a', 'Deslocamento': '#57524c', 'Outros': 'var(--gray-300)' };
const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const MSHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const DIAS_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const SUPORTE = 'joandersantos@outlook.com';

// ---------- Modo Dia D: roteiros prontos (a etapa âncora é alinhada ao horário do evento) ----------
const ROTEIROS = {
  Casamento: { ancora: 3, itens: [['15:00', 'Montagem e decoração'], ['17:30', 'Equipe e fornecedores no local'], ['18:30', 'Recepção dos convidados'], ['19:30', 'Cerimônia'], ['20:15', 'Fotos dos noivos'], ['20:45', 'Jantar'], ['22:00', 'Bolo e brinde'], ['22:30', 'Abertura da pista'], ['02:00', 'Encerramento']] },
  Show: { ancora: 4, itens: [['12:00', 'Montagem do palco'], ['15:00', 'Passagem de som'], ['18:00', 'Abertura dos portões'], ['19:00', 'Show de abertura'], ['20:30', 'Atração principal'], ['22:30', 'Encerramento'], ['23:00', 'Desmontagem']] },
  Feira: { ancora: 1, itens: [['07:00', 'Montagem dos estandes'], ['09:00', 'Abertura ao público'], ['12:00', 'Almoço da equipe'], ['15:00', 'Ativação principal'], ['18:00', 'Encerramento'], ['18:30', 'Desmontagem']] },
  padrao: { ancora: 2, itens: [['07:30', 'Montagem e testes de som e projeção'], ['08:30', 'Credenciamento'], ['09:00', 'Abertura'], ['10:30', 'Coffee break'], ['12:30', 'Almoço'], ['14:00', 'Retomada'], ['16:00', 'Coffee break'], ['17:30', 'Encerramento']] }
};

// ---------- Datas (sempre no fuso do aparelho, nunca UTC) ----------
function pad2(n) { return String(n).padStart(2, '0'); }
function isoLocal(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function hoje() { return isoLocal(new Date()); }
function iso(y, m, d) { return y + '-' + pad2(m + 1) + '-' + pad2(d); }
function dim(y, m) { return new Date(y, m + 1, 0).getDate(); }
function dt(isoStr) { return new Date(isoStr + 'T12:00:00'); }
function addDias(isoStr, n) { const d = dt(isoStr); d.setDate(d.getDate() + n); return isoLocal(d); }
function diffDias(a, b) { return Math.round((dt(b) - dt(a)) / 86400000); }
function isoValido(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(dt(s).getTime()) && isoLocal(dt(s)) === s; }
function hm2m(h) { const p = String(h || '').split(':'); return (+p[0] || 0) * 60 + (+p[1] || 0); }
function ordM(h) { const m = hm2m(h); return m < 360 ? m + 1440 : m; }
function m2hm(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60); }
function horaValida(h) { const m = String(h || '').match(/^(\d{1,2}):(\d{2})/); return m && +m[1] < 24 && +m[2] < 60 ? pad2(+m[1]) + ':' + m[2] : ''; }
// Evento "de hoje": a data local é hoje, ou foi ontem e ainda é madrugada (festa que passou da meia-noite).
function ehDiaDoEvento(data) {
  const n = new Date(); if (data === isoLocal(n)) return true;
  const o = new Date(n.getTime() - 86400000); return data === isoLocal(o) && n.getHours() < 6;
}
function dataLonga(i) { const d = dt(i); return d.getDate() + ' de ' + MONTHS[d.getMonth()].toLowerCase() + ' de ' + d.getFullYear(); }

// ---------- Números no jeito brasileiro ----------
// Aceita "42.000,00", "42000", "R$ 1.200", "6.500", "18,5", 42000 (número).
function num(v) {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  let s = String(v == null ? '' : v).replace(/[^\d.,-]/g, '');
  if (!s) return 0;
  const neg = s.indexOf('-') === 0; s = s.replace(/-/g, '');
  const temV = s.indexOf(',') >= 0, temP = s.indexOf('.') >= 0;
  if (temV && temP) {
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
  } else if (temV) {
    const i = s.lastIndexOf(','); s = s.slice(0, i).replace(/,/g, '') + '.' + s.slice(i + 1);
  } else if (temP && /^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, '');
  } else if (temP) {
    const i = s.lastIndexOf('.'); s = s.slice(0, i).replace(/\./g, '') + '.' + s.slice(i + 1);
  }
  const n = parseFloat(s);
  return isFinite(n) ? (neg ? -n : n) : 0;
}
function int(v) { return Math.max(0, Math.round(num(v))); }
const FMT0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 0 });
const FMT2 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 2 });
// Valor cheio: "R$ 42.000" ou "R$ 13.499,50".
function reais(n) { n = Math.round((+n || 0) * 100) / 100; return (Number.isInteger(n) ? FMT0 : FMT2).format(n).replace(/ /g, ' '); }
// Valor curto para o painel: "R$ 42k", "-R$ 1,2M".
function brl(n) {
  n = +n || 0; const s = n < 0 ? '-' : ''; const a = Math.abs(n);
  if (a >= 1000000) return s + 'R$ ' + (a / 1000000).toFixed(1).replace('.', ',') + 'M';
  if (a >= 10000) return s + 'R$ ' + Math.round(a / 1000) + 'k';
  if (a >= 1000) return s + 'R$ ' + (a / 1000).toFixed(1).replace('.', ',').replace(',0', '') + 'k';
  return s + 'R$ ' + Math.round(a);
}
function pct(a, b) {
  if (!b) return a ? 'novo' : '0%';
  const v = Math.round(((a - b) / Math.abs(b)) * 100);
  return (v > 0 ? '+' : '') + v + '%';
}
function cost(e) { return (e.gastos || []).reduce((a, g) => a + num(g.v), 0); }
function plural(n, s, p) { return n + ' ' + (n === 1 ? s : (p || s + 's')); }
function mediana(arr) { const a = arr.slice().sort((x, y) => x - y); const m = Math.floor(a.length / 2); return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }

// ---------- Armazenamento ----------
const LS_KEY = 'gestor-eventos-dados-v1';
const CONTA_KEY = 'gestor-eventos-conta';
const PREF_KEY = 'gestor-eventos-avisos';
const NOTIF_KEY = 'gestor-eventos-enviados';
const MARCA_KEY = 'gestor-eventos-marca';
const RELOGIO_KEY = 'gestor-eventos-relogio';
const DRIVE_FILE = 'gestor-eventos.json';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const API = 'https://restless-cherry-a5e5prabriefly-api.joandersantos.workers.dev';
const GOOGLE_CLIENT = '196265378127-uj00e2kn5hagtuua79e6jnt76vqp75k4.apps.googleusercontent.com';

function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
function lsJson(k, padrao) { try { const v = JSON.parse(lsGet(k) || 'null'); return v == null ? padrao : v; } catch (e) { return padrao; } }

let _uidN = 0;
function novoUid() { _uidN++; return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8) + _uidN; }

// Normaliza qualquer evento vindo do aparelho, do Drive, de backup ou de versões antigas.
// Devolve null quando não dá para aproveitar (sem data válida).
function normEvento(e) {
  if (!e || typeof e !== 'object' || Array.isArray(e)) return null;
  let data = e.data;
  if (typeof data === 'number') data = String(data);
  if (typeof data === 'string') {
    data = data.trim().slice(0, 10);
    if (/^\d{8}$/.test(data)) data = data.slice(0, 4) + '-' + data.slice(4, 6) + '-' + data.slice(6, 8);
  }
  if (!isoValido(data)) return null;
  const str = (v, max) => (v == null ? '' : String(v)).slice(0, max || 5000);
  const val = v => (typeof v === 'number' || typeof v === 'string') ? (typeof v === 'string' ? v.slice(0, 40) : v) : '';
  const ate = isoValido(typeof e.ate === 'string' ? e.ate.slice(0, 10) : '') && e.ate.slice(0, 10) > data ? e.ate.slice(0, 10) : '';
  return {
    id: Number.isFinite(+e.id) && +e.id > 0 ? +e.id : 0,
    uid: typeof e.uid === 'string' && e.uid ? e.uid.slice(0, 80) : novoUid(),
    upd: Number.isFinite(+e.upd) ? +e.upd : 0,
    nome: str(e.nome, 300),
    tipo: TYPES.some(t => t.k === e.tipo) ? e.tipo : 'Outro',
    data, ate,
    hora: horaValida(e.hora),
    local: str(e.local, 500), cliente: str(e.cliente, 500),
    orcamento: val(e.orcamento), convidados: val(e.convidados),
    status: STATUS.indexOf(e.status) >= 0 ? e.status : 'Planejado',
    equipe: str(e.equipe, 1000), fornecedores: str(e.fornecedores, 2000), links: str(e.links, 2000), notas: str(e.notas, 10000),
    gastos: (Array.isArray(e.gastos) ? e.gastos : []).filter(g => g && typeof g === 'object').slice(0, 200).map(g => ({ cat: CATS.indexOf(g.cat) >= 0 ? g.cat : 'Outros', v: val(g.v) })),
    checklist: (Array.isArray(e.checklist) ? e.checklist : []).filter(c => c && typeof c === 'object').slice(0, 300).map(c => ({ t: str(c.t, 500), done: !!c.done })),
    cronograma: (Array.isArray(e.cronograma) ? e.cronograma : []).filter(c => c && typeof c === 'object').slice(0, 200).map(c => ({ h: horaValida(c.h), t: str(c.t, 300), done: !!c.done, feito: horaValida(c.feito) || null })),
    atraso: Math.max(0, Math.min(1440, Math.round(+e.atraso || 0))),
    origem: typeof e.origem === 'string' ? e.origem.slice(0, 300) : null
  };
}
function normDados(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.events)) return null;
  let ignorados = 0;
  const vistos = new Set(), uids = new Set();
  let maxId = 0;
  d.events.forEach(x => { if (x && Number.isFinite(+x.id)) maxId = Math.max(maxId, +x.id); });
  const events = [];
  d.events.forEach(x => {
    const e = normEvento(x);
    if (!e) { ignorados++; return; }
    if (!e.id || vistos.has(e.id)) e.id = ++maxId;
    if (uids.has(e.uid)) e.uid = novoUid();
    vistos.add(e.id); uids.add(e.uid);
    events.push(e);
  });
  const blocked = (Array.isArray(d.blocked) ? d.blocked : []).filter(isoValido);
  const removidos = {};
  const corte = Date.now() - 180 * 86400000;
  if (d.removidos && typeof d.removidos === 'object') Object.keys(d.removidos).forEach(k => { const t = +d.removidos[k]; if (t > corte) removidos[k] = t; });
  return { events, blocked, removidos, ignorados };
}
// Junta duas cópias (aparelho e Drive) sem perder nada: por evento, vale a versão mais recente;
// exclusões viajam como "removidos".
function mesclar(a, b) {
  const removidos = Object.assign({}, a.removidos || {});
  Object.keys(b.removidos || {}).forEach(k => { removidos[k] = Math.max(removidos[k] || 0, b.removidos[k]); });
  const mapa = {};
  (a.events || []).concat(b.events || []).forEach(e => { const c = mapa[e.uid]; if (!c || (e.upd || 0) > (c.upd || 0)) mapa[e.uid] = e; });
  const ids = new Set(); let maxId = 0;
  Object.values(mapa).forEach(e => { maxId = Math.max(maxId, e.id || 0); });
  const events = Object.values(mapa)
    .filter(e => !(removidos[e.uid] && removidos[e.uid] >= (e.upd || 0)))
    .map(e => { if (ids.has(e.id)) e = Object.assign({}, e, { id: ++maxId }); ids.add(e.id); return e; });
  const blocked = Array.from(new Set((a.blocked || []).concat(b.blocked || [])));
  return { events, blocked, removidos };
}
function loadLocal() { return normDados(lsJson(LS_KEY, null)); }

function seedEvents() {
  const data = addDias(hoje(), 5);
  return [{
    id: 1, uid: 'exemplo-casamento', upd: 1, nome: 'Exemplo: Casamento Andrade', tipo: 'Casamento', data, ate: '', hora: '19:00',
    local: 'Espaço Villa Bella', cliente: 'Família Andrade',
    orcamento: 42000, convidados: 180, status: 'Confirmado', equipe: 'Você',
    fornecedores: 'Buffet Sabor&Cia, Som&Luz Pro', links: '',
    notas: 'Este é um evento de exemplo — apague quando quiser.',
    gastos: [{ cat: 'Buffet', v: 18000 }, { cat: 'Som & Luz', v: 6400 }],
    checklist: [{ t: 'Fechar contrato', done: true }, { t: 'Aprovar layout', done: false }, { t: 'Enviar convites', done: false }],
    cronograma: [], atraso: 0, origem: null
  }];
}

// ---------- Importação .ics ----------
function parseDt(val, params) {
  const m = String(val || '').match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})\d{0,2}(Z)?)?/);
  if (!m) return null;
  const allDay = /VALUE=DATE(;|$)/i.test(params || '') || !m[4];
  let d;
  if (m[4] && m[6]) d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
  else d = new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 12, m[5] ? +m[5] : 0);
  return { data: isoLocal(d), hora: allDay ? '' : pad2(d.getHours()) + ':' + pad2(d.getMinutes()), allDay };
}
function lerIcs(texto) {
  const linhas = String(texto).replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n[ \t]/g, '').split('\n');
  const des = s => (s || '').replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1').trim();
  const out = [];
  let ev = null;
  linhas.forEach(l => {
    if (l === 'BEGIN:VEVENT') { ev = { exdates: [] }; return; }
    if (l === 'END:VEVENT') { if (ev && ev.data) out.push(ev); ev = null; return; }
    if (!ev) return;
    const i = l.indexOf(':');
    if (i < 0) return;
    const cab = l.slice(0, i), chave = cab.split(';')[0].toUpperCase(), params = cab.slice(chave.length);
    const val = l.slice(i + 1);
    if (chave === 'SUMMARY') ev.nome = des(val).slice(0, 300);
    else if (chave === 'LOCATION') ev.local = des(val).slice(0, 500);
    else if (chave === 'DESCRIPTION') ev.notas = des(val).slice(0, 2000);
    else if (chave === 'UID') ev.uid = val.trim();
    else if (chave === 'STATUS' && /CANCELLED/i.test(val)) ev.cancelado = true;
    else if (chave === 'RRULE') ev.rrule = val.trim();
    else if (chave === 'EXDATE') val.split(',').forEach(v => { const p = parseDt(v, params); if (p) ev.exdates.push(p.data); });
    else if (chave === 'DTSTART') { const p = parseDt(val, params); if (p) { ev.data = p.data; ev.hora = p.hora; ev.allDay = p.allDay; } }
    else if (chave === 'DTEND') { const p = parseDt(val, params); if (p) ev.fim = p; }
  });
  out.forEach(e => {
    if (e.fim) {
      // DTEND de dia inteiro é exclusivo (termina no dia seguinte ao último).
      const ultimo = e.allDay && e.fim.allDay ? addDias(e.fim.data, -1) : e.fim.data;
      if (ultimo > e.data) e.ate = ultimo;
    }
  });
  return out;
}
function expandirIcs(ev, corte, limite) {
  if (!ev.rrule) return ev.data >= corte && ev.data <= limite ? [Object.assign({}, ev, { origem: ev.uid || null })] : [];
  const r = {};
  ev.rrule.split(';').forEach(p => { const [k, v] = p.split('='); if (k) r[k.toUpperCase()] = v || ''; });
  const freq = r.FREQ, intervalo = Math.max(1, +r.INTERVAL || 1), count = +r.COUNT || 0;
  const ate = r.UNTIL ? (parseDt(r.UNTIL, '') || {}).data : null;
  const dSem = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const byday = r.BYDAY ? r.BYDAY.split(',').map(x => dSem.indexOf(x.slice(-2))).filter(x => x >= 0).sort() : null;
  const dur = ev.ate ? diffDias(ev.data, ev.ate) : 0;
  const ex = new Set(ev.exdates || []);
  const out = []; let n = 0; let guarda = 0;
  const emitir = d => {
    if (ate && d > ate) return false;
    if (count && n >= count) return false;
    if (d > limite) return false;
    n++;
    if (!ex.has(d) && d >= corte) out.push(Object.assign({}, ev, { data: d, ate: dur ? addDias(d, dur) : '', origem: (ev.uid || ev.nome || 'ics') + '|' + d }));
    return true;
  };
  let base = ev.data;
  while (guarda++ < 3000 && out.length < 400) {
    if (freq === 'WEEKLY' && byday && byday.length) {
      const ini = addDias(base, -dt(base).getDay());
      let cont = true;
      for (const wd of byday) { const d = addDias(ini, wd); if (d < ev.data) continue; if (!emitir(d)) { cont = false; break; } }
      if (!cont) break;
      base = addDias(ini, 7 * intervalo);
    } else {
      if (!emitir(base)) break;
      const d = dt(base);
      if (freq === 'DAILY') d.setDate(d.getDate() + intervalo);
      else if (freq === 'WEEKLY') d.setDate(d.getDate() + 7 * intervalo);
      else if (freq === 'MONTHLY') d.setMonth(d.getMonth() + intervalo);
      else if (freq === 'YEARLY') d.setFullYear(d.getFullYear() + intervalo);
      else break;
      base = isoLocal(d);
    }
  }
  return out;
}
function loadScript(src) {
  return new Promise((res, rej) => {
    if (document.querySelector('script[src="' + src + '"]')) return res();
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
}

// ---------- Tour (ancorado nos elementos de verdade) ----------
const TOUR = [
  { sel: '[data-tour="cal"]', t: 'Toque num dia para criar', d: 'Toque num dia vazio: o cadastro abre já com a data certa. Num dia com evento, você vê os eventos dele logo abaixo.' },
  { sel: '[data-tour="cal"]', t: 'Mudou de data? Arraste', d: 'Segure a etiqueta colorida do evento e solte em outro dia. Se preferir, mude a data dentro do card.' },
  { sel: '[data-tour="modos"]', t: 'Quatro jeitos de ver', d: 'Mês para a visão geral, Semana para o corre do dia, Ano para planejar a temporada e Lista para conferir tudo.' },
  { sel: '[data-tour="cards"]', t: 'Edite direto no card', d: 'Toque no evento e o card vira formulário ali mesmo: tipo, local, cliente, convidados, valor e gastos.' },
  { sel: '[data-tour="cards"]', t: 'Lance os gastos', d: 'Dentro do card, some buffet, estrutura, som e o que vier. Pode digitar do jeito brasileiro: 18.000,00.' },
  { sel: '[data-tour="tabs"]', t: 'O painel é o retrato do mês', d: 'Receita prevista, custo, margem e a comparação com o mês ou ano que você escolher.' },
  { sel: '[data-tour="mais"]', t: 'Conta, backup e ajuda', d: 'Em Mais ficam sua conta, o backup no Google Drive, o relatório em PDF, os avisos e o contato com o suporte.' }
];

class Component extends DCLogic {
  state = (() => {
    const d = loadLocal();
    const n = new Date();
    return {
      events: d ? d.events : seedEvents(),
      blocked: d ? d.blocked : [],
      removidos: d ? d.removidos : {},
      tab: 'agenda', mode: 'mes',
      y: n.getFullYear(), m: n.getMonth(), sel: isoLocal(n),
      editing: null, period: 'mes',
      cmpA: { y: n.getFullYear(), m: n.getMonth() },
      cmpB: n.getMonth() === 0 ? { y: n.getFullYear() - 1, m: 11 } : { y: n.getFullYear(), m: n.getMonth() - 1 },
      cmpAY: n.getFullYear(), cmpBY: n.getFullYear() - 1,
      screen: lsJson(CONTA_KEY, null) ? 'app' : 'login',
      paywall: null,
      drag: null, dragPos: { x: 0, y: 0 },
      toast: '', toastUndo: false,
      dados: false, drive: 'off', driveFileId: null,
      salvo: d ? 'Salvo neste aparelho' : 'Ainda sem alterações',
      relatTipo: 'mes', relatMes: { y: n.getFullYear(), m: n.getMonth() }, relatAno: n.getFullYear(),
      tour: null, tourRect: null
    };
  })();

  // ================= ciclo de vida =================
  componentDidMount() {
    try { document.documentElement.lang = 'pt-BR'; document.title = 'Gestor de Eventos'; } catch (e) {}
    lsDel('gestor-eventos-licenca'); lsDel('gestor-eventos-inicio'); // chaves antigas, não valem mais
    this._pE = this.state.events; this._pB = this.state.blocked; this._pR = this.state.removidos;
    try {
      if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('service-worker.js').catch(() => {});
    } catch (e) {}
    try {
      const q = new URLSearchParams(location.search);
      const tk = q.get('acesso'), cd = q.get('codigo');
      if (tk || cd) {
        history.replaceState(null, '', location.pathname);
        this.entrarConta(tk ? 'token' : 'code', tk || cd);
      } else {
        setTimeout(() => this.revalidar(), 1200);
      }
    } catch (e) {}
    setTimeout(() => this.uso('app_aberto'), 2500);
    this._online = () => this.religar();
    window.addEventListener('online', this._online);
    this._vis = () => {
      if (document.visibilityState === 'visible') { this.revalidarSeVelho(); this.forceUpdate(); }
      else this.salvarAgora();
    };
    document.addEventListener('visibilitychange', this._vis);
    window.addEventListener('focus', this._vis);
    this._hide = () => this.salvarAgora();
    window.addEventListener('pagehide', this._hide);
    this._kd = e => this.tecla(e);
    document.addEventListener('keydown', this._kd);
    setTimeout(() => this.religar(), 600);
    setTimeout(() => this.agendar(), 2500);
    this._notifTimer = setInterval(() => { this.agendar(); this.forceUpdate(); }, 600000);
    this._revalTimer = setInterval(() => this.revalidar(), 1800000);
    this.posRender();
  }
  componentWillUnmount() {
    window.removeEventListener('online', this._online);
    document.removeEventListener('visibilitychange', this._vis);
    window.removeEventListener('focus', this._vis);
    window.removeEventListener('pagehide', this._hide);
    document.removeEventListener('keydown', this._kd);
    clearInterval(this._notifTimer); clearInterval(this._revalTimer); clearInterval(this._poll);
    clearTimeout(this._dt); clearTimeout(this._tt); clearInterval(this._ddT); clearTimeout(this._st);
  }
  // O runtime só entrega prevProps; por isso comparamos com cópias guardadas aqui.
  componentDidUpdate() {
    const s = this.state;
    if (s.events !== this._pE || s.blocked !== this._pB || s.removidos !== this._pR) {
      this._pE = s.events; this._pB = s.blocked; this._pR = s.removidos;
      clearTimeout(this._st);
      this._st = setTimeout(() => this.persist(), 500);
    }
    this.posRender();
  }

  // Depois de cada render: modais (foco, inert, Esc), tour, foco no dia, rolagem.
  posRender() {
    const root = document.querySelector('[data-root]');
    if (!root) return;
    // 1. só a camada de cima recebe foco e leitor de tela
    const abertos = Array.from(root.querySelectorAll('[data-ov]'));
    let topo = null, zmax = -1;
    abertos.forEach(el => { const z = +el.getAttribute('data-z') || 0; if (z > zmax) { zmax = z; topo = el; } });
    Array.from(root.querySelectorAll('[data-main]')).concat(abertos).forEach(el => {
      const deve = !!topo && el !== topo;
      if (el.inert !== deve) { el.inert = deve; if (deve) el.setAttribute('aria-hidden', 'true'); else el.removeAttribute('aria-hidden'); }
    });
    const id = topo ? topo.getAttribute('data-ov') : null;
    if (id !== this._topo) {
      if (topo) {
        if (!this._topo && document.activeElement && root.contains(document.activeElement)) this._focoAntes = document.activeElement;
        setTimeout(() => {
          const f = topo.querySelector('[data-autofocus]') || topo.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
          try { (f || topo).focus({ preventScroll: true }); } catch (e) {}
        }, 40);
      } else if (this._focoAntes && document.contains(this._focoAntes)) {
        try { this._focoAntes.focus({ preventScroll: true }); } catch (e) {}
        this._focoAntes = null;
      }
      this._topo = id;
    }
    // 2. foco no dia depois de navegar pelas setas do teclado
    if (this._focoDia) {
      const c = root.querySelector('[data-day="' + this._focoDia + '"]');
      this._focoDia = null;
      if (c) try { c.focus(); } catch (e) {}
    }
    // 3. rolagem volta ao topo ao trocar de aba
    if (this._tabAnt !== this.state.tab) {
      this._tabAnt = this.state.tab;
      const sc = root.querySelector('[data-scroll]'); if (sc) sc.scrollTop = 0;
    }
    // 4. tour: mede o elemento real
    if (this.state.tour != null) {
      const passo = TOUR[this.state.tour] || TOUR[0];
      const alvo = root.querySelector(passo.sel) || root.querySelector('[data-tour="cal"]') || root.querySelector('[data-scroll]');
      if (alvo) {
        if (!this._tourRolou || this._tourRolou !== this.state.tour) { this._tourRolou = this.state.tour; try { alvo.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
        const rr = root.getBoundingClientRect(), r = alvo.getBoundingClientRect();
        const top = Math.max(4, r.top - rr.top - 6), left = Math.max(4, r.left - rr.left - 6);
        const h = Math.min(r.height + 12, rr.height - top - 4), w = Math.min(r.width + 12, rr.width - left - 4);
        const novo = { top: Math.round(top), left: Math.round(left), h: Math.round(h), w: Math.round(w), rh: Math.round(rr.height) };
        const a = this.state.tourRect;
        if (!a || ['top', 'left', 'h', 'w', 'rh'].some(k => Math.abs(a[k] - novo[k]) > 2)) this.setState({ tourRect: novo });
      }
    }
  }
  // Esc fecha a camada de cima.
  tecla(e) {
    if (e.key !== 'Escape') return;
    const fechar = {
      tour: () => this.fimTour(), legal: () => this.setState({ legal: null }), confirm: () => this.setState({ confirmDel: null }),
      troca: () => this.setState({ trocaPend: null }), planos: () => this.setState({ screen: 'app' }), relat: () => this.setState({ relat: false }),
      avisos: () => this.setState({ avisos: false }), conviteNotif: () => this.setState({ conviteNotif: false }), paywall: () => this.setState({ paywall: null }),
      convite: () => this.setState({ convite: false }), dados: () => this.setState({ dados: false }), dd: () => this.fecharDD()
    }[this._topo];
    if (fechar) { e.preventDefault(); fechar(); return; }
    if (!this._topo && this.state.editing != null) { e.preventDefault(); this.setState({ editing: null }); }
  }

  // ================= salvar =================
  dadosAtuais() {
    return { v: 2, app: 'gestor-eventos', events: this.state.events, blocked: this.state.blocked, removidos: this.state.removidos, salvoEm: new Date().toISOString() };
  }
  salvarAgora() {
    if (this._st) { clearTimeout(this._st); this._st = null; this.persist(); }
  }
  persist() {
    this._st = null;
    const ok = lsSet(LS_KEY, JSON.stringify(this.dadosAtuais()));
    const txt = ok ? 'Salvo neste aparelho' : 'Não foi possível salvar: memória do navegador cheia. Baixe um backup.';
    if (this.state.salvo !== txt && !(ok && /Drive/.test(this.state.salvo) && this.state.drive === 'on')) this.setState({ salvo: txt });
    clearTimeout(this._dt);
    if (this.state.drive === 'on') this._dt = setTimeout(() => this.pushDrive(), 2000);
    else this.conferirSujo();
  }
  assinatura() { return JSON.stringify([this.state.events, this.state.blocked, this.state.removidos]); }
  conferirSujo() {
    const sujo = !!lsGet('gestor-eventos-drive') && this.assinatura() !== lsGet('gestor-eventos-drive-ass');
    if (sujo !== !!this.state.driveSujo) this.setState({ driveSujo: sujo });
  }
  // marca o evento como alterado agora (para a sincronização saber qual versão vale)
  mexer(id, fn) {
    const agora = Date.now();
    this.setState(s => ({ events: s.events.map(e => e.id === id ? Object.assign({}, fn(e), { upd: agora }) : e) }));
  }
  proximoId() { return Math.max(0, ...this.state.events.map(e => e.id)) + 1; }

  // ================= toast com desfazer =================
  aviso(texto, desfazer, ms) {
    clearTimeout(this._tt);
    this._desfazer = desfazer || null;
    this.setState({ toast: texto, toastUndo: !!desfazer });
    this._tt = setTimeout(() => { this._desfazer = null; this.setState({ toast: '', toastUndo: false }); }, ms || (desfazer ? 10000 : 4000));
  }
  undo() {
    clearTimeout(this._tt);
    const f = this._desfazer; this._desfazer = null;
    this.setState({ toast: '', toastUndo: false });
    if (f) f();
  }

  // ================= conta e acesso (quem decide é o servidor) =================
  deviceId() {
    let d = lsGet('gestor-eventos-device');
    if (!d) { d = Math.random().toString(36).slice(2) + Date.now().toString(36); lsSet('gestor-eventos-device', d); }
    return d || '';
  }
  async api(action, extra) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ action, device: this.deviceId() }, extra || {})) });
    if (!r.ok && r.status !== 429) { const err = new Error('servidor'); err.servidor = true; throw err; }
    let j = {};
    try { j = await r.json(); } catch (e) { const err = new Error('servidor'); err.servidor = true; throw err; }
    return j;
  }
  erroRede(e) {
    if (!navigator.onLine) return 'Você está sem internet. Conecte e tente de novo.';
    return e && e.servidor ? 'Nosso servidor não respondeu agora. Seu código não está errado — tente de novo em alguns minutos.' : 'Falha de conexão. Tente de novo em instantes.';
  }
  contaSrv() { const c = lsJson(CONTA_KEY, null); return c && c.codigo ? c : null; }
  // Plano livre (fase aberta, gratuita): sem prazo, sem planos e sem cobrança na tela.
  livre() { const c = this.contaSrv(); return !!c && c.plano === 'livre'; }
  // Contagem anônima de uso: manda só o tipo (ex.: "evento_criado"). Nenhum dado de evento, cliente ou conta.
  // "app_aberto" conta no máximo 1 vez por dia por aparelho.
  uso(tipo) {
    try {
      if (tipo === 'app_aberto') { const hj = isoLocal(new Date()); if (lsGet('gestor-eventos-uso-dia') === hj) return; lsSet('gestor-eventos-uso-dia', hj); }
      if (!navigator.onLine) return;
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'ge-uso', tipo }), keepalive: true }).catch(() => {});
    } catch (e) {}
  }
  salvarConta(d) {
    const c = { email: d.email, codigo: d.codigo, plano: d.plano, expira: d.expira, vencido: !!d.vencido, em: Date.now() };
    lsSet(CONTA_KEY, JSON.stringify(c));
    this.relogio(); return c;
  }
  // "Agora" que não volta no tempo: atrasar o relógio do aparelho não estende o acesso.
  relogio() {
    const n = Date.now(); const m = +lsGet(RELOGIO_KEY) || 0;
    if (n > m) { lsSet(RELOGIO_KEY, String(n)); return n; }
    return m;
  }
  fimConta(c) {
    const p = String((c && c.expira) || '').split('/');
    return p.length === 3 ? new Date(p[2] + '-' + p[1] + '-' + p[0] + 'T23:59:59-03:00') : null;
  }
  isoFim(c) { const p = String((c && c.expira) || '').split('/'); return p.length === 3 ? p[2] + '-' + p[1] + '-' + p[0] : null; }
  conta() {
    const c = this.contaSrv();
    if (!c) return 'SemConta';
    const fim = this.fimConta(c);
    if (c.vencido || !fim || fim.getTime() < this.relogio()) return 'Vencido';
    return c.plano === 'teste' ? 'Teste' : 'Ativo';
  }
  // Dias de calendário até o fim (0 = último dia).
  diasRestantes() {
    const c = this.contaSrv(); const f = this.isoFim(c);
    if (!f) return 0;
    return Math.max(0, diffDias(isoLocal(new Date(this.relogio())), f));
  }
  locked() { return this.conta() !== 'Teste' && this.conta() !== 'Ativo'; }
  pago() { const c = this.contaSrv(); return !!c && c.plano !== 'teste'; }

  async pedirLink() {
    const email = (this.state.loginEmail || '').trim().toLowerCase();
    if (!this.state.termos) { this.setState({ loginErro: 'Marque "Li e aceito os Termos" para continuar.' }); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { this.setState({ loginErro: 'Confira o e-mail: parece que falta alguma parte (exemplo: nome@gmail.com).' }); return; }
    if (!navigator.onLine) { this.setState({ loginErro: 'Você está sem internet. Conecte e tente de novo.' }); return; }
    this.setState({ linkEnviando: true, loginErro: '', linkMsg: '' });
    try {
      const d = await this.api('ge-entrar', { email });
      if (d.ok) this.setState({ linkEnviando: false, linkMsg: 'Pronto! Mandamos um link para ' + email + '. Abra o e-mail neste aparelho e toque em "Entrar". Não chegou em 2 minutos? Olhe o spam ou as promoções.' });
      else this.setState({ linkEnviando: false, loginErro: d.motivo || d.error || 'Não foi possível enviar o link. Tente de novo.' });
    } catch (e) { this.setState({ linkEnviando: false, loginErro: this.erroRede(e) }); }
  }
  async entrarConta(tipo, valor) {
    this.setState({ linkEnviando: true, loginErro: '', licErro: '' });
    try {
      const d = await this.api(tipo === 'token' ? 'ge-login-token' : 'ge-validate', tipo === 'token' ? { token: valor } : { code: valor });
      if (d.valid) {
        const atual = this.contaSrv();
        if (atual && atual.email && d.email && atual.email !== d.email) {
          this.setState({ linkEnviando: false, trocaPend: d });
          return true;
        }
        this.aplicarEntrada(d);
        return true;
      }
      const motivo = d.motivo || d.error || 'Acesso inválido.';
      this.setState({ linkEnviando: false, loginErro: motivo, licErro: motivo });
    } catch (e) { const m = this.erroRede(e); this.setState({ linkEnviando: false, loginErro: m, licErro: m }); }
    return false;
  }
  aplicarEntrada(d) {
    const estavaTravado = this.locked();
    this.salvarConta(d);
    const tourVisto = !!lsGet('gestor-eventos-tour');
    this.setState({ linkEnviando: false, licErro: '', loginErro: '', paywall: null, trocaPend: null, screen: 'app' });
    if (!tourVisto) setTimeout(() => this.setState({ tour: 0, tab: 'agenda', mode: 'mes' }), 700);
    else if (d.plano === 'livre') this.aviso('Tudo certo! Pode usar à vontade, é gratuito.');
    else if (d.plano === 'teste' && !d.vencido) this.aviso('Tudo certo! Seu teste grátis está ativo.');
    else if (!d.vencido) this.aviso(estavaTravado ? 'Pagamento confirmado. Acesso liberado!' : 'Acesso liberado até ' + d.expira + '.');
    else this.aviso('Entrou na conta ' + d.email + '. O acesso está vencido.');
  }
  revalidarSeVelho() { if (!this._ultimaVal || Date.now() - this._ultimaVal > 30000) this.revalidar(); }
  async revalidar(manual) {
    const c = this.contaSrv();
    if (!c) return 'semconta';
    if (!navigator.onLine) { if (manual) this.aviso('Você está sem internet.'); return 'offline'; }
    this._ultimaVal = Date.now();
    const antes = this.locked();
    try {
      const d = await this.api('ge-validate', { code: c.codigo });
      if (d.valid) {
        this.salvarConta(d);
        const depois = this.locked();
        if (antes && !depois) { clearInterval(this._poll); this._poll = null; this.setState({ screen: this.state.screen === 'planos' ? 'app' : this.state.screen, paywall: null, aguardandoPag: false }); this.aviso('Pagamento confirmado. Acesso liberado até ' + d.expira + '!'); }
        else if (manual) this.aviso(depois ? 'Ainda não encontramos o pagamento. Pix e cartão confirmam em minutos; boleto em até 3 dias úteis.' : 'Seu acesso está em dia até ' + d.expira + '.');
        this.forceUpdate();
        return 'ok';
      }
      if (d.bloqueado || /não encontrado/i.test(d.motivo || '')) {
        lsDel(CONTA_KEY);
        this.setState({ screen: 'login', loginErro: d.motivo || 'Sua conta precisa ser confirmada de novo. Peça um novo link.' });
        return 'invalida';
      }
      if (manual) this.aviso(d.motivo || 'Não foi possível conferir agora.');
    } catch (e) { if (manual) this.aviso(this.erroRede(e)); }
    return 'erro';
  }
  // Depois de abrir o pagamento, confere sozinho a cada 20 s por 30 min.
  aguardarPagamento() {
    clearInterval(this._poll);
    let n = 0;
    this.setState({ aguardandoPag: true });
    this._poll = setInterval(() => { n++; if (n > 90) { clearInterval(this._poll); this._poll = null; this.setState({ aguardandoPag: false }); return; } this.revalidar(); }, 20000);
  }
  normalizarCodigo(c) {
    let s = String(c || '').toUpperCase().replace(/[\s.]+/g, '');
    if (/^GE[A-Z0-9]{6}$/.test(s)) s = 'GE-' + s.slice(2);
    return s;
  }
  ativarCodigo() {
    const cod = this.normalizarCodigo(this.state.codigoLic);
    if (!cod) { this.revalidar(true); return; }
    if (!/^GE-[A-Z0-9]{6}$/.test(cod)) { this.setState({ licErro: 'O código tem o formato GE-XXXXXX (6 letras ou números depois do GE-).' }); return; }
    this.entrarConta('code', cod);
  }
  sair() {
    lsDel(CONTA_KEY);
    this.setState({ screen: 'login', dados: false, linkMsg: '', loginErro: '' });
  }
  // Recursos pagos: abre a tela de planos quando travado.
  gate(feature, fn) {
    if (this.locked()) { this.setState({ paywall: feature, editing: null }); return false; }
    fn(); return true;
  }
  weekStartSun() { const p = this.prefs().semana; return (p || this.props.semanaComeca || 'Domingo') === 'Domingo'; }
  money() { return this.props.mostrarFinancas !== false; }

  // ================= avisos (notificações locais) =================
  prefs() {
    const base = { vespera: true, nodia: true, tarefa: true, orcamento: true, teste: true, resumo: true, hora: '08:00', diaResumo: 'Domingo', semana: '' };
    return Object.assign(base, lsJson(PREF_KEY, {}));
  }
  setPref(k, v) { lsSet(PREF_KEY, JSON.stringify(Object.assign(this.prefs(), { [k]: v }))); this.forceUpdate(); }
  permissao() { try { return (window.Notification && Notification.permission) || 'unsupported'; } catch (e) { return 'unsupported'; } }
  async pedirPermissao() {
    if (!window.Notification) { this.setState({ notifAviso: 'Este navegador não mostra avisos. Instalar o app na tela de início costuma resolver.' }); return; }
    try {
      const r = await Notification.requestPermission();
      this.setState({ notifAviso: r === 'granted' ? '' : 'Avisos bloqueados. Você pode liberar nas configurações do navegador, em Notificações.' });
      if (r === 'granted') this.agendar();
    } catch (e) {}
  }
  disparar(titulo, corpo, tag) {
    if (this.permissao() !== 'granted') return;
    const marcas = lsJson(NOTIF_KEY, {});
    if (marcas[tag]) return;
    try {
      const op = { body: corpo, tag, icon: 'icone-192.png', badge: 'icone-192.png' };
      if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(r => r.showNotification(titulo, op)).catch(() => { try { new Notification(titulo, op); } catch (e) {} });
      else new Notification(titulo, op);
      marcas[tag] = Date.now();
      const corte = Date.now() - 60 * 86400000;
      Object.keys(marcas).forEach(k => { if (marcas[k] < corte) delete marcas[k]; });
      lsSet(NOTIF_KEY, JSON.stringify(marcas));
    } catch (e) {}
  }
  agendar() {
    if (this.permissao() !== 'granted') return;
    const p = this.prefs();
    const agora = new Date();
    const hojeIso = isoLocal(agora);
    const amanha = addDias(hojeIso, 1);
    const passouHora = agora.getHours() * 60 + agora.getMinutes() >= hm2m(p.hora || '08:00');
    const nome = e => e.nome || 'Evento sem título';
    const quando = e => (e.hora || 'dia todo') + (e.local ? ' · ' + e.local : '');
    this.state.events.forEach(e => {
      if (e.status === 'Cancelado') return;
      if (p.vespera && e.data === amanha && passouHora) this.disparar('Amanhã: ' + nome(e), quando(e), 'v-' + e.uid + '-' + e.data);
      if (p.nodia && e.data === hojeIso && passouHora) this.disparar('Hoje: ' + nome(e), quando(e), 'd-' + e.uid + '-' + e.data);
      if (p.orcamento) {
        const orc = num(e.orcamento), gasto = cost(e);
        if (orc > 0 && gasto > orc) this.disparar('Gastos acima do valor fechado', nome(e) + ' já passou do previsto.', 'o-' + e.uid + '-' + Math.round(gasto / 1000));
      }
      if (p.tarefa && e.data >= hojeIso) {
        const dias = diffDias(hojeIso, e.data);
        const abertas = e.checklist.filter(c => !c.done).length;
        if (dias <= 3 && abertas > 0) {
          const q = dias === 0 ? 'é hoje' : dias === 1 ? 'é amanhã' : 'é em ' + dias + ' dias';
          this.disparar('Tarefas em aberto', nome(e) + ' ' + q + ' e tem ' + plural(abertas, 'tarefa pendente', 'tarefas pendentes') + '.', 't-' + e.uid + '-' + e.data + '-' + dias);
        }
      }
    });
    if (p.teste) {
      const st = this.conta(), r = this.diasRestantes();
      if (st === 'Teste' && r <= 2) this.disparar(r === 0 ? 'Último dia de teste' : 'Seu teste acaba em ' + plural(r, 'dia'), 'Escolha um plano para continuar editando.', 'tst-' + r);
      if (st === 'Ativo' && r <= 5) this.disparar(r === 0 ? 'Seu plano vence hoje' : 'Seu plano vence em ' + plural(r, 'dia'), 'Renove para não travar a edição.', 'pln-' + this.isoFim(this.contaSrv()) + '-' + r);
    }
    if (p.resumo && DIAS_SEMANA[agora.getDay()] === p.diaResumo && passouHora) {
      const fim = addDias(hojeIso, 7);
      const n = this.state.events.filter(e => e.data >= hojeIso && e.data <= fim && e.status !== 'Cancelado').length;
      this.disparar('Sua semana', n === 0 ? 'Nenhum evento nos próximos 7 dias.' : plural(n, 'evento') + ' nos próximos 7 dias.', 'sem-' + hojeIso);
    }
  }

  // ================= relatório em PDF =================
  marca() { return lsGet(MARCA_KEY) || ''; }
  setMarca(v) { lsSet(MARCA_KEY, String(v).slice(0, 120)); this.forceUpdate(); }
  relatorio(tipo, alvo) {
    if (this.locked()) { this.setState({ paywall: 'relatorio', relat: false }); return; }
    const S = this.state;
    const marca = this.marca();
    const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const din = (n, forte) => '<span style="' + (n < 0 ? 'color:#a8311a;' : '') + (forte ? 'font-weight:700' : '') + '">' + esc(reais(n)) + '</span>';
    let titulo, subtitulo, lista;
    if (tipo === 'evento') {
      const ev = S.events.find(e => e.id === alvo);
      if (!ev) return;
      lista = [ev];
      titulo = ev.nome || 'Evento sem título';
      subtitulo = dataLonga(ev.data) + (ev.ate ? ' a ' + dataLonga(ev.ate) : '') + ' · ' + (ev.hora || 'dia todo') + (ev.local ? ' · ' + ev.local : '');
    } else if (tipo === 'mes') {
      lista = this.inMonth(alvo.y, alvo.m).slice().sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
      titulo = MONTHS[alvo.m] + ' de ' + alvo.y;
      subtitulo = plural(lista.length, 'evento');
    } else {
      lista = this.inYear(alvo).slice().sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
      titulo = 'Ano de ' + alvo;
      subtitulo = plural(lista.length, 'evento');
    }
    const st = this.stats(lista);
    const cats = {};
    lista.forEach(e => e.gastos.forEach(g => { cats[g.cat] = (cats[g.cat] || 0) + num(g.v); }));
    const catRows = Object.keys(cats).filter(k => cats[k] > 0).sort((a, b) => cats[b] - cats[a]);
    const totalCat = Math.max(1, catRows.reduce((a, k) => a + cats[k], 0));
    const linha = (rot, valHtml) => '<div style="display:flex;justify-content:space-between;gap:16px;padding:7px 0;border-bottom:1px solid #e8e6e1;font-size:11pt">'
      + '<span style="color:#57524c">' + esc(rot) + '</span><span style="font-variant-numeric:tabular-nums;text-align:right">' + valHtml + '</span></div>';
    const cabecalho = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:20px;padding-bottom:16px;border-bottom:2px solid #0e0d0c;margin-bottom:22px">'
      + '<div style="min-width:0"><div style="font-size:19pt;font-weight:700;letter-spacing:-0.02em;line-height:1.15;overflow-wrap:anywhere">' + esc(titulo) + '</div>'
      + '<div style="font-size:10.5pt;color:#57524c;margin-top:5px">' + esc(subtitulo) + '</div></div>'
      + '<div style="text-align:right;flex:0 1 40%;min-width:0"><div style="font-size:11pt;font-weight:600;overflow-wrap:anywhere">' + esc(marca || 'Gestor de Eventos') + '</div>'
      + '<div style="font-size:9pt;color:#6e6b64;margin-top:3px">Emitido em ' + dataLonga(hoje()) + '</div></div></div>';
    let corpo = '';
    if (tipo === 'evento') {
      const ev = lista[0], gasto = cost(ev), orc = num(ev.orcamento);
      corpo += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-bottom:24px">'
        + '<div>' + linha('Cliente', esc(ev.cliente || '—')) + linha('Local', esc(ev.local || '—')) + linha('Convidados', String(int(ev.convidados))) + linha('Situação', esc(ev.status)) + '</div>'
        + '<div>' + linha('Valor fechado', din(orc)) + linha('Gasto realizado', din(gasto, true))
        + linha('Saldo', din(orc - gasto, true)) + linha('Equipe', esc(ev.equipe || '—')) + '</div></div>';
      if (ev.fornecedores) corpo += '<div style="font-size:10.5pt;color:#57524c;margin-bottom:20px"><strong style="color:#0e0d0c">Fornecedores:</strong> ' + esc(ev.fornecedores) + '</div>';
      if (ev.gastos.length) {
        corpo += '<div style="font-size:13pt;font-weight:700;margin:24px 0 8px">Gastos lançados</div>';
        ev.gastos.forEach(g => { corpo += linha(g.cat, din(num(g.v))); });
      }
      if (ev.checklist.length) {
        corpo += '<div style="font-size:13pt;font-weight:700;margin:24px 0 10px">Checklist</div>';
        ev.checklist.forEach(t => {
          corpo += '<div style="display:flex;gap:9px;padding:5px 0;font-size:11pt;color:' + (t.done ? '#6e6b64' : '#0e0d0c') + '">'
            + '<span style="font-weight:700;color:' + (t.done ? '#17704a' : '#a9a69d') + '">' + (t.done ? '✓' : '○') + '</span>'
            + '<span style="text-decoration:' + (t.done ? 'line-through' : 'none') + '">' + esc(t.t || '—') + '</span></div>';
        });
      }
      if (ev.notas) corpo += '<div style="font-size:13pt;font-weight:700;margin:24px 0 8px">Observações</div><div style="font-size:11pt;color:#57524c;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere">' + esc(ev.notas) + '</div>';
    } else {
      corpo += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-bottom:26px"><div>'
        + linha('Eventos (sem cancelados)', String(st.n)) + linha('Cancelados', String(st.canc)) + linha('Convidados', String(st.con)) + linha('Dias com evento', String(st.days))
        + '</div><div>' + linha('Receita prevista', din(st.rec)) + linha('Custo lançado', din(st.cus)) + linha('Margem prevista', din(st.mar, true)) + '</div></div>';
      corpo += '<div style="font-size:13pt;font-weight:700;margin:0 0 10px">Eventos do período</div>'
        + '<table style="width:100%;border-collapse:collapse;font-size:10pt"><thead><tr style="border-bottom:1px solid #0e0d0c">'
        + ['Data', 'Evento', 'Cliente', 'Situação', 'Valor', 'Gasto'].map((h, i) => '<th style="text-align:' + (i > 3 ? 'right' : 'left') + ';padding:7px 6px;font-size:8.5pt;letter-spacing:0.06em;text-transform:uppercase;color:#6e6b64">' + h + '</th>').join('')
        + '</tr></thead><tbody>';
      let tOrc = 0, tGasto = 0;
      lista.forEach(e => {
        const d = dt(e.data), canc = e.status === 'Cancelado';
        const o = canc ? 0 : num(e.orcamento), g = cost(e);
        tOrc += o; tGasto += g;
        corpo += '<tr style="border-bottom:1px solid #e8e6e1;' + (canc ? 'color:#8a877f' : '') + '"><td style="padding:7px 6px;white-space:nowrap">' + d.getDate() + '/' + pad2(d.getMonth() + 1) + '</td>'
          + '<td style="padding:7px 6px;' + (canc ? 'text-decoration:line-through' : '') + '">' + esc(e.nome || 'Sem título') + '</td>'
          + '<td style="padding:7px 6px">' + esc(e.cliente || '—') + '</td>'
          + '<td style="padding:7px 6px">' + esc(e.status) + '</td>'
          + '<td style="padding:7px 6px;text-align:right;white-space:nowrap">' + (canc ? '—' : esc(reais(o))) + '</td>'
          + '<td style="padding:7px 6px;text-align:right;white-space:nowrap">' + esc(reais(g)) + '</td></tr>';
      });
      corpo += '<tr style="border-top:2px solid #0e0d0c;font-weight:700"><td colspan="4" style="padding:8px 6px">Total</td><td style="padding:8px 6px;text-align:right;white-space:nowrap">' + esc(reais(tOrc)) + '</td><td style="padding:8px 6px;text-align:right;white-space:nowrap">' + esc(reais(tGasto)) + '</td></tr>';
      corpo += '</tbody></table>';
    }
    if (catRows.length) {
      corpo += '<div style="font-size:13pt;font-weight:700;margin:26px 0 10px">Gastos por categoria</div>';
      catRows.forEach(k => {
        const p = Math.round((cats[k] / totalCat) * 100);
        corpo += '<div style="margin-bottom:9px"><div style="display:flex;justify-content:space-between;font-size:10.5pt;margin-bottom:3px">'
          + '<span>' + esc(k) + '</span><span style="font-variant-numeric:tabular-nums"><strong>' + esc(reais(cats[k])) + '</strong> <span style="color:#6e6b64">' + p + '%</span></span></div>'
          + '<div style="height:7px;background:#eeece7;border-radius:99px;overflow:hidden"><div style="height:7px;width:' + p + '%;background:#0b7d70;border-radius:99px"></div></div></div>';
      });
    }
    const html = '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + esc(titulo) + '</title>'
      + '<sty' + 'le>@page{size:A4;margin:16mm 15mm}*{box-sizing:border-box}'
      + 'body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;color:#0e0d0c;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
      + '.pg{max-width:186mm;margin:0 auto;padding:18mm 0}'
      + '.rodape{margin-top:30px;padding-top:12px;border-top:1px solid #e8e6e1;font-size:8.5pt;color:#6e6b64;display:flex;justify-content:space-between;gap:16px}'
      + '@media screen{body{background:#e2e0da;padding:20px}.pg{background:#fff;padding:20mm 18mm;box-shadow:0 8px 32px rgba(0,0,0,.18);border-radius:2px}'
      + '.barra{position:fixed;top:0;left:0;right:0;background:#0e0d0c;color:#f7f6f3;padding:12px 18px;display:flex;justify-content:space-between;align-items:center;gap:14px;font-size:13px;z-index:9}'
      + '.barra button{border:none;border-radius:99px;padding:10px 18px;background:#12a594;color:#0e0d0c;font-weight:700;font-size:13px;cursor:pointer}body{padding-top:70px}}'
      + '@media screen and (max-width:700px){.pg{padding:8mm 6mm}}'
      + '@media print{.barra{display:none}.pg{box-shadow:none;padding:0;max-width:none}}</sty' + 'le></head><body>'
      + '<div class="barra"><span>Toque em Salvar PDF e escolha "Salvar como PDF"</span><button onclick="window.print()">Salvar PDF</button></div>'
      + '<div class="pg">' + cabecalho + corpo
      + '<div class="rodape"><span>' + esc(marca || 'Gestor de Eventos') + '</span><span>Relatório gerado pelo Gestor de Eventos</span></div>'
      + '</div></body></html>';
    const w = window.open('', '_blank');
    if (!w) { this.setState({ relatAviso: 'O navegador bloqueou a nova aba. Libere as janelas pop-up para este site e tente de novo.' }); return; }
    w.document.write(html);
    w.document.close();
    this.setState({ relat: false, relatAviso: '' });
  }

  // ================= Google Drive =================
  async connectDrive(silencioso) {
    const cid = this.props.googleClientId || GOOGLE_CLIENT;
    if (!navigator.onLine) { this.setState({ drive: 'offline' }); return; }
    if (!silencioso) this.setState({ drive: 'conectando' });
    try {
      await loadScript('https://accounts.google.com/gsi/client');
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: cid, scope: DRIVE_SCOPE,
        callback: resp => {
          if (!resp || !resp.access_token) { this.setState({ drive: silencioso ? 'expirou' : 'erro' }); return; }
          const oa = window.google.accounts.oauth2;
          if (oa.hasGrantedAllScopes && !oa.hasGrantedAllScopes(resp, DRIVE_SCOPE)) {
            this.setState({ drive: 'semperm', salvo: 'O Google não liberou o acesso ao Drive' });
            if (!silencioso) this.aviso('Faltou marcar a permissão do Drive na tela do Google. Toque em Conectar de novo e deixe a caixa marcada.', null, 8000);
            return;
          }
          this._token = resp.access_token;
          this._tokenExp = Date.now() + ((+resp.expires_in || 3600) * 1000);
          lsSet('gestor-eventos-drive', '1');
          this.setState({ drive: 'on' });
          this.pullDrive();
        },
        error_callback: () => this.setState({ drive: silencioso ? 'expirou' : 'erro' })
      });
      client.requestAccessToken(silencioso ? { prompt: '' } : {});
    } catch (e) { this.setState({ drive: silencioso ? 'expirou' : 'erro' }); }
  }
  religar() {
    if (lsGet('gestor-eventos-drive') && this.state.drive !== 'on' && navigator.onLine && this.state.screen === 'app') this.connectDrive(true);
  }
  tokenOk() { return this._token && Date.now() < (this._tokenExp || 0) - 60000; }
  async driveFetch(url, opts) {
    if (!this.tokenOk()) { const e = new Error('token'); e.token = true; throw e; }
    const o = opts || {};
    o.headers = Object.assign({ Authorization: 'Bearer ' + this._token }, o.headers || {});
    const r = await fetch(url, o);
    if (r.status === 401) { const e = new Error('token'); e.token = true; throw e; }
    if (r.status === 403) {
      let motivo = ''; try { const j = await r.json(); motivo = ((j.error && j.error.errors && j.error.errors[0]) || {}).reason || ''; } catch (x) {}
      const e = new Error('drive 403 ' + motivo);
      if (/insufficient|forbidden|authError/i.test(motivo) || !motivo) { e.perm = true; }
      throw e;
    }
    if (!r.ok) throw new Error('drive ' + r.status);
    return r;
  }
  falhaDrive(e) {
    if (e && e.token) this.setState({ drive: 'expirou', salvo: 'Backup no Drive pausado: toque em Reconectar' });
    else if (e && e.perm) this.setState({ drive: 'semperm', salvo: 'O Google não liberou o acesso ao Drive' });
    else this.setState({ drive: 'erro', salvo: 'Salvo neste aparelho (o Drive não respondeu)' });
  }
  async pullDrive() {
    try {
      const q = await this.driveFetch('https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&fields=files(id,name)');
      const j = await q.json();
      const hit = (j.files || []).find(x => x.name === DRIVE_FILE);
      if (!hit) { this.setState({ salvo: 'Conectado — primeiro backup a caminho' }); this.pushDrive(); return; }
      const c = await this.driveFetch('https://www.googleapis.com/drive/v3/files/' + hit.id + '?alt=media');
      const remoto = normDados(await c.json());
      if (remoto) {
        const junto = mesclar({ events: this.state.events, blocked: this.state.blocked, removidos: this.state.removidos }, remoto);
        this.setState({ events: junto.events, blocked: junto.blocked, removidos: junto.removidos, driveFileId: hit.id, salvo: 'Agenda sincronizada com o seu Drive' }, () => this.pushDrive());
      } else {
        this.setState({ driveFileId: hit.id }, () => this.pushDrive());
      }
    } catch (e) { this.falhaDrive(e); }
  }
  async pushDrive() {
    if (this.state.drive !== 'on') return;
    if (!this._usoDrive) { this._usoDrive = true; this.uso('backup_drive'); }
    const body = JSON.stringify(this.dadosAtuais());
    try {
      let id = this.state.driveFileId;
      if (!id) {
        const form = new FormData();
        form.append('metadata', new Blob([JSON.stringify({ name: DRIVE_FILE, parents: ['appDataFolder'] })], { type: 'application/json' }));
        form.append('file', new Blob([body], { type: 'application/json' }));
        const r = await this.driveFetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', body: form });
        id = (await r.json()).id;
        this.setState({ driveFileId: id });
      } else {
        await this.driveFetch('https://www.googleapis.com/upload/drive/v3/files/' + id + '?uploadType=media', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body });
      }
      const h = new Date();
      lsSet('gestor-eventos-drive-ass', this.assinatura());
      this.setState({ driveSujo: false, salvo: 'Salvo no aparelho e no seu Drive às ' + pad2(h.getHours()) + ':' + pad2(h.getMinutes()) });
    } catch (e) { this.falhaDrive(e); }
  }
  baixarBackup() {
    const blob = new Blob([JSON.stringify(this.dadosAtuais(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'gestor-eventos-backup-' + hoje() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    lsSet('gestor-eventos-ultimo-backup', String(Date.now()));
    this.setState({ salvo: 'Backup baixado' });
  }
  importarIcs(file) {
    if (!file) return;
    if (this.locked()) { this.setState({ paywall: 'criar', dados: false }); return; }
    if (file.size > 15 * 1024 * 1024) { this.aviso('Arquivo grande demais (máximo 15 MB).'); return; }
    const fr = new FileReader();
    fr.onload = () => {
      this.uso('importou_agenda');
      let lidos = [];
      try { lidos = lerIcs(String(fr.result || '')); } catch (e) {}
      if (!lidos.length) { this.setState({ dados: false }); this.aviso('Não encontramos compromissos nesse arquivo. Ele precisa ser um .ics exportado da agenda.'); return; }
      const corte = addDias(hoje(), -365), limite = addDias(hoje(), 730);
      const ocorrencias = [];
      lidos.forEach(c => { if (!c.cancelado) expandirIcs(c, corte, limite).forEach(o => ocorrencias.push(o)); });
      const jaTem = new Set(this.state.events.map(e => e.origem).filter(Boolean));
      const chave = e => e.data + '|' + (e.hora || '') + '|' + (e.nome || '').trim().toLowerCase();
      const jaTemChave = new Set(this.state.events.map(chave));
      let id = this.proximoId();
      const agora = Date.now(), hj = hoje();
      const novos = [];
      ocorrencias.forEach(c => {
        if (c.origem && jaTem.has(c.origem)) return;
        if (jaTemChave.has(chave(c))) return;
        jaTem.add(c.origem); jaTemChave.add(chave(c));
        novos.push(normEvento({
          id: id++, uid: novoUid(), upd: agora, nome: c.nome || 'Compromisso importado', tipo: 'Outro',
          data: c.data, ate: c.ate || '', hora: c.hora || '', local: c.local || '',
          status: c.data < hj ? 'Concluído' : 'Confirmado', notas: c.notas || '', origem: c.origem || null
        }));
      });
      const ignorados = ocorrencias.length - novos.length;
      const uids = new Set(novos.map(e => e.uid));
      this.setState(s => ({ events: s.events.concat(novos), dados: false }));
      if (novos.length) this.aviso(plural(novos.length, 'evento importado', 'eventos importados') + (ignorados ? ' · ' + ignorados + ' já existiam' : ''), () => {
        this.setState(s => ({ events: s.events.filter(e => !uids.has(e.uid)) }));
        this.aviso('Importação desfeita.');
      }, 15000);
      else this.aviso('Nada novo: esses compromissos já estavam na agenda.');
    };
    fr.readAsText(file);
  }
  restaurarBackup(file) {
    if (!file) return;
    if (this.locked()) { this.setState({ paywall: 'editar', dados: false }); return; }
    const fr = new FileReader();
    fr.onload = () => {
      let d = null;
      try { d = normDados(JSON.parse(fr.result)); } catch (e) {}
      if (!d) { this.setState({ dados: false }); this.aviso('Esse arquivo não é um backup do Gestor de Eventos.'); return; }
      const antes = { events: this.state.events, blocked: this.state.blocked, removidos: this.state.removidos };
      const agora = Date.now();
      // o backup restaurado vira a versão mais nova (para o Drive não "desfazer" a restauração)
      const evs = d.events.map(e => Object.assign({}, e, { upd: agora }));
      this.setState({ events: evs, blocked: d.blocked, removidos: {}, dados: false });
      this.aviso('Agenda restaurada: ' + plural(evs.length, 'evento') + (d.ignorados ? ' (' + d.ignorados + ' itens inválidos ignorados)' : '') + '.', () => this.setState(antes), 15000);
    };
    fr.readAsText(file);
  }

  // ================= eventos =================
  ty(k) { return TYPES.find(t => t.k === k) || TYPES[TYPES.length - 1]; }
  tipoPadrao() {
    const cont = {};
    this.state.events.forEach(e => { if (e.uid !== 'exemplo-casamento' && e.tipo !== 'Outro') cont[e.tipo] = (cont[e.tipo] || 0) + 1; });
    const k = Object.keys(cont).sort((a, b) => cont[b] - cont[a])[0];
    return k || 'Outro';
  }
  patch(id, key, val) { if (this.locked()) { this.setState({ paywall: 'editar', editing: null }); return; } this.mexer(id, e => Object.assign({}, e, { [key]: val })); }
  patchTasks(id, fn) { if (this.locked()) { this.setState({ paywall: 'editar', editing: null }); return; } this.mexer(id, e => Object.assign({}, e, { checklist: fn(e.checklist) })); }
  patchGastos(id, fn) { if (this.locked()) { this.setState({ paywall: 'editar', editing: null }); return; } this.mexer(id, e => Object.assign({}, e, { gastos: fn(e.gastos) })); }
  // O cronograma do Modo Dia D nunca trava: no meio do evento ninguém pode ficar sem ele.
  patchCrono(id, fn, livre) { if (!livre && this.locked()) { this.setState({ paywall: 'editar', editing: null }); return; } this.mexer(id, e => Object.assign({}, e, { cronograma: fn((e.cronograma || []).slice()) })); }
  roteiro(ev) {
    const r = ROTEIROS[ev.tipo] || ROTEIROS.padrao;
    const desloc = ev.hora ? hm2m(ev.hora) - hm2m(r.itens[r.ancora][0]) : 0;
    return r.itens.map(([h, t]) => ({ h: m2hm(hm2m(h) + desloc), t, done: false, feito: null }));
  }
  abrirDD(id) {
    this.uso('diad_aberto');
    this.setState({ diaD: id, ddNovoH: '', ddNovoT: '', editing: null });
    clearInterval(this._ddT); this._ddT = setInterval(() => this.forceUpdate(), 30000);
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { this._wl = l; }).catch(() => {}); } catch (e) {}
  }
  fecharDD() {
    clearInterval(this._ddT);
    try { if (this._wl) this._wl.release(); } catch (e) {}
    this._wl = null;
    this.setState({ diaD: null });
  }
  // Marcar etapa: o atraso é medido contra o horário da PRÓXIMA etapa (marcar tarde algo esquecido não empurra o evento).
  ddToggle(evId, idx) {
    const n = new Date(); const nowM = n.getHours() * 60 + n.getMinutes();
    const agoraOrd = nowM < 360 ? nowM + 1440 : nowM;
    this.mexer(evId, e => {
      const cr = (e.cronograma || []).slice(); const it = cr[idx]; if (!it) return e;
      let atraso = +e.atraso || 0;
      if (!it.done) {
        cr[idx] = Object.assign({}, it, { done: true, feito: m2hm(nowM) });
        if (ehDiaDoEvento(e.data)) {
          const prox = cr.map((c, i) => Object.assign({ i }, c)).filter(c => !c.done).sort((a, b) => ordM(a.h) - ordM(b.h))[0];
          if (prox) { const diff = agoraOrd - ordM(prox.h); atraso = diff > 5 ? diff : 0; }
        }
      } else {
        cr[idx] = Object.assign({}, it, { done: false, feito: null });
      }
      return Object.assign({}, e, { cronograma: cr, atraso });
    });
  }
  sugestao(ev) {
    const hj = hoje();
    const outros = this.state.events.filter(e => e.uid !== ev.uid && e.status !== 'Cancelado' && e.data < hj && cost(e) > 0);
    const conv = int(ev.convidados);
    let base = conv > 0 ? outros.filter(e => e.tipo === ev.tipo && int(e.convidados) > 0 && Math.abs(int(e.convidados) - conv) / conv <= 0.4) : [];
    let modo = 'parecidos';
    if (base.length < 3) { base = outros.filter(e => e.tipo === ev.tipo); modo = 'tipo'; }
    if (base.length < 3) return null;
    let custo;
    if (conv > 0 && base.every(e => int(e.convidados) > 0)) custo = conv * mediana(base.map(e => cost(e) / int(e.convidados)));
    else custo = mediana(base.map(cost));
    const ms = base.filter(e => num(e.orcamento) > 0).map(e => (num(e.orcamento) - cost(e)) / num(e.orcamento));
    return { n: base.length, modo, custo, mMedia: ms.length ? mediana(ms) : null };
  }
  ddVals() {
    const S = this.state;
    const ev = S.diaD != null ? S.events.find(e => e.id === S.diaD) : null;
    if (!ev) return { ddAberto: false, dd: { itens: [] }, onFecharDD: () => this.fecharDD() };
    const n = new Date(); const nowM = n.getHours() * 60 + n.getMinutes();
    const ehHoje = ehDiaDoEvento(ev.data);
    const passou = !ehHoje && ev.data < hoje();
    const atraso = +ev.atraso || 0;
    const cr = (ev.cronograma || []).map((c, i) => Object.assign({ i }, c)).sort((a, b) => ordM(a.h) - ordM(b.h));
    const feitos = cr.filter(c => c.done).length;
    const pend = cr.filter(c => !c.done);
    const atual = pend[0], prox = pend[1];
    const hr = c => m2hm(ordM(c.h) + (c.done ? 0 : atraso));
    const agoraOrd = nowM < 360 ? nowM + 1440 : nowM;
    const atrasadoAgora = ehHoje && atual && agoraOrd - (ordM(atual.h) + atraso) > 5;
    const nomeTipo = { Casamento: 'casamento', Show: 'show', Feira: 'feira', Corporativo: 'evento corporativo' }[ev.tipo] || 'evento';
    return {
      ddAberto: true,
      onFecharDD: () => this.fecharDD(),
      dd: {
        nome: ev.nome || 'Sem título',
        agora: m2hm(nowM),
        pill: ehHoje ? 'AO VIVO' : passou ? 'ENCERRADO · ' + ev.data.split('-').reverse().slice(0, 2).join('/') : 'ENSAIO · ' + ev.data.split('-').reverse().slice(0, 2).join('/'),
        pillBg: ehHoje ? '#a8311a' : 'rgba(247,246,243,.14)',
        prog: feitos + ' de ' + cr.length + ' etapas',
        pct: (cr.length ? Math.round(feitos / cr.length * 100) : 0) + '%',
        atrasoTxt: atraso > 0 ? 'Atraso de ' + atraso + ' min' : 'No horário',
        atrasoCor: atraso > 0 ? '#ffb08a' : '#7ddcb0',
        temAtraso: atraso > 0,
        onZerar: () => this.mexer(ev.id, e => Object.assign({}, e, { atraso: 0 })),
        temAgora: !!atual,
        agoraRotulo: atrasadoAgora ? 'AGORA · ATRASADO' : 'AGORA',
        agoraHora: atual ? hr(atual) : '',
        agoraTitulo: atual ? atual.t || 'Etapa sem nome' : '',
        temProx: !!prox, proxTxt: prox ? hr(prox) + ' · ' + (prox.t || '') : '',
        onFeito: () => { if (atual) this.ddToggle(ev.id, atual.i); },
        tudoFeito: cr.length > 0 && !atual,
        fimTxt: atraso > 0 ? 'Terminou com ' + atraso + ' min de diferença do planejado.' : 'Tudo no horário. Parabéns!',
        vazio: cr.length === 0,
        roteiroLabel: 'Usar roteiro de ' + nomeTipo,
        onRoteiro: () => this.patchCrono(ev.id, () => this.roteiro(ev), true),
        itens: cr.map(c => {
          const h = hr(c), mudou = !c.done && atraso > 0;
          const ehAtual = atual && c.i === atual.i;
          return {
            t: c.t || 'Etapa sem nome', hora: h, h0: c.h, mudou,
            aria: h + ', ' + (c.t || 'Etapa sem nome') + (c.done ? ', feita às ' + (c.feito || '') : ehAtual ? ', etapa atual' : '') + '. Toque para ' + (c.done ? 'desmarcar' : 'marcar como feita'),
            pressed: c.done ? 'true' : 'false',
            horaCor: mudou ? '#ffb08a' : '#f7f6f3',
            ic: c.done ? '✓' : '', bg: c.done ? 'var(--accent-500)' : 'transparent', bd: c.done ? 'var(--accent-500)' : ehAtual ? '#f7f6f3' : 'rgba(247,246,243,.55)',
            op: c.done ? 0.6 : 1, deco: c.done ? 'line-through' : 'none',
            temFeito: !!(c.done && c.feito), feito: c.feito || '',
            onToggle: () => this.ddToggle(ev.id, c.i)
          };
        }),
        novoH: S.ddNovoH || '', novoT: S.ddNovoT || '',
        chNovoH: e => this.setState({ ddNovoH: e.target.value }),
        chNovoT: e => this.setState({ ddNovoT: e.target.value }),
        onAdd: () => {
          const tx = (S.ddNovoT || '').trim(); if (!tx) return;
          this.patchCrono(ev.id, l => l.concat([{ h: S.ddNovoH || m2hm(nowM + 30), t: tx, done: false, feito: null }]), true);
          this.setState({ ddNovoH: '', ddNovoT: '' });
        }
      }
    };
  }
  pedirExcluir(id) { this.setState({ confirmDel: id }); }
  remove(id) {
    const ev = this.state.events.find(e => e.id === id);
    if (!ev) return;
    const agora = Date.now();
    this.setState(s => ({ events: s.events.filter(e => e.id !== id), removidos: Object.assign({}, s.removidos, { [ev.uid]: agora }), editing: null, confirmDel: null }));
    this.aviso('Evento excluído', () => {
      this.setState(s => {
        const r = Object.assign({}, s.removidos); delete r[ev.uid];
        return { events: s.events.concat([Object.assign({}, ev, { upd: Date.now() })]), removidos: r };
      });
    });
  }
  add(dateIso) {
    if (this.locked()) { this.setState({ paywall: 'criar' }); return; }
    const id = this.proximoId();
    const ev = normEvento({
      id, uid: novoUid(), upd: Date.now(), nome: '', tipo: this.tipoPadrao(), data: dateIso, hora: '19:00',
      status: 'Planejado', gastos: [], checklist: [{ t: 'Briefing com cliente', done: false }]
    });
    ev.novo = true;
    this.uso('evento_criado');
    const d = dt(dateIso);
    this.setState(s => ({ events: s.events.concat([ev]), editing: id, sel: dateIso, y: d.getFullYear(), m: d.getMonth(), mode: s.mode === 'ano' ? 'mes' : s.mode, tab: 'agenda' }));
  }
  // Ao fechar a edição: convites (backup, depois avisos), um de cada vez e nunca no meio do cadastro.
  terminarEdicao() {
    this.setState(s => ({ editing: null, events: s.events.map(e => (e.novo ? Object.assign({}, e, { novo: undefined }) : e)) }));
    const proprios = this.state.events.filter(e => e.uid !== 'exemplo-casamento').length;
    if (proprios < 1) return;
    // quem já tem muitos eventos (restaurou backup) não precisa do convite de "primeiro evento"
    if (proprios > 5) lsSet('gestor-eventos-avisou-backup', '1');
    if (this.state.drive !== 'on' && !lsGet('gestor-eventos-avisou-backup') && !lsGet('gestor-eventos-ultimo-backup')) {
      lsSet('gestor-eventos-avisou-backup', '1');
      setTimeout(() => this.setState({ convite: true }), 500);
    } else if (this.permissao() === 'default' && !lsGet('gestor-eventos-avisou-notif')) {
      lsSet('gestor-eventos-avisou-notif', '1');
      setTimeout(() => this.setState({ conviteNotif: true }), 500);
    }
  }
  // Duplicar cria um modelo: mesmos dados, mas como planejado, sem gastos e com tarefas e roteiro zerados.
  duplicate(id) {
    if (this.locked()) { this.setState({ paywall: 'criar', editing: null }); return; }
    const src = this.state.events.find(e => e.id === id);
    if (!src) return;
    const nid = this.proximoId();
    const copia = Object.assign({}, src, {
      id: nid, uid: novoUid(), upd: Date.now(), nome: (src.nome || 'Evento') + ' (cópia)', status: 'Planejado', gastos: [], origem: null, atraso: 0,
      checklist: src.checklist.map(c => ({ t: c.t, done: false })), cronograma: (src.cronograma || []).map(c => ({ h: c.h, t: c.t, done: false, feito: null }))
    });
    this.setState(s => ({ events: s.events.concat([copia]), editing: nid }));
    this.aviso('Cópia criada como modelo: ajuste a data e o que mudar.');
  }
  openEvent(ev) {
    const d = dt(ev.data);
    this.setState({ tab: 'agenda', mode: 'mes', editing: null, sel: ev.data, y: d.getFullYear(), m: d.getMonth() });
  }
  irParaMes(y, m) {
    const hj = hoje();
    const sel = hj.slice(0, 7) === iso(y, m, 1).slice(0, 7) ? hj : iso(y, m, 1);
    return { y, m, sel, editing: null };
  }
  startDrag(ev, e) {
    if (e.button && e.button !== 0) return;
    const sx = e.clientX, sy = e.clientY;
    const toque = e.pointerType === 'touch' || e.pointerType === 'pen';
    let timer = setTimeout(() => {
      if (this.locked()) { this.setState({ paywall: 'editar' }); limpar(); return; }
      this.setState({ drag: ev.id, dragPos: { x: sx, y: sy } });
      try { if (navigator.vibrate) navigator.vibrate(15); } catch (er) {}
    }, toque ? 350 : 200);
    const move = m => {
      if (this.state.drag === ev.id) { this.setState({ dragPos: { x: m.clientX, y: m.clientY } }); if (m.cancelable) m.preventDefault(); }
      else if (Math.hypot(m.clientX - sx, m.clientY - sy) > 9) { clearTimeout(timer); limpar(); }
    };
    const up = u => {
      clearTimeout(timer);
      if (this.state.drag === ev.id) {
        const el = document.elementFromPoint(u.clientX, u.clientY);
        const cell = el && el.closest ? el.closest('[data-day]') : null;
        const to = cell && cell.getAttribute('data-day');
        if (to && to !== ev.data) {
          const dur = ev.ate ? diffDias(ev.data, ev.ate) : 0;
          const antes = { data: ev.data, ate: ev.ate };
          this.mexer(ev.id, x => Object.assign({}, x, { data: to, ate: dur ? addDias(to, dur) : '' }));
          this.setState({ sel: to });
          this.aviso((ev.nome || 'Evento') + ' movido para ' + dataLonga(to), () => this.mexer(ev.id, x => Object.assign({}, x, antes)));
        }
        this.setState({ drag: null });
        this._arrastou = Date.now();
      }
      limpar();
    };
    const cancel = () => { clearTimeout(timer); if (this.state.drag === ev.id) this.setState({ drag: null }); limpar(); };
    const menu = c => { if (this.state.drag === ev.id || toque) c.preventDefault(); };
    const limpar = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('contextmenu', menu);
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('contextmenu', menu);
  }

  // ================= números =================
  // Eventos = sem cancelados. Receita = valor fechado dos não cancelados.
  // Custo = tudo que foi lançado (dinheiro gasto em evento cancelado também saiu do caixa).
  // Médias = só eventos não cancelados que já têm gasto lançado.
  stats(list) {
    const ativos = list.filter(e => e.status !== 'Cancelado');
    const rec = ativos.reduce((a, e) => a + num(e.orcamento), 0);
    const cus = list.reduce((a, e) => a + cost(e), 0);
    const comGasto = ativos.filter(e => cost(e) > 0);
    const cusCG = comGasto.reduce((a, e) => a + cost(e), 0);
    const conCG = comGasto.reduce((a, e) => a + int(e.convidados), 0);
    return {
      n: ativos.length, canc: list.length - ativos.length, rec, cus, mar: rec - cus,
      con: ativos.reduce((a, e) => a + int(e.convidados), 0),
      days: new Set(ativos.map(e => e.data)).size,
      medio: comGasto.length ? cusCG / comGasto.length : 0, nMedio: comGasto.length,
      porConv: conCG ? cusCG / conCG : 0
    };
  }
  inMonth(y, m) { const p = iso(y, m, 1).slice(0, 7); return this.state.events.filter(e => e.data.slice(0, 7) === p); }
  inYear(y) { return this.state.events.filter(e => +e.data.slice(0, 4) === y); }
  // mapa dia -> eventos (inclui os dias seguintes de eventos de vários dias)
  mapaDias(ini, fim) {
    const mapa = {};
    this.state.events.forEach(e => {
      if (e.data > fim) return;
      const ult = e.ate && e.ate > e.data ? e.ate : e.data;
      if (ult < ini) return;
      let d = e.data < ini ? ini : e.data, guarda = 0;
      while (d <= ult && d <= fim && guarda++ < 400) { (mapa[d] = mapa[d] || []).push(e); d = addDias(d, 1); }
    });
    Object.keys(mapa).forEach(k => mapa[k].sort((a, b) => (a.hora || '').localeCompare(b.hora || '')));
    return mapa;
  }
  anosDisponiveis(extra) {
    const y = new Date().getFullYear();
    let min = y - 2, max = y + 1;
    this.state.events.forEach(e => { const a = +e.data.slice(0, 4); if (a < min) min = a; if (a > max) max = a; });
    (extra || []).forEach(a => { if (a < min) min = a; if (a > max) max = a; });
    const out = []; for (let a = min; a <= max; a++) out.push(a);
    return out;
  }

  vm(ev) {
    const t = this.ty(ev.tipo);
    const editing = this.state.editing === ev.id;
    const d = dt(ev.data);
    const pend = ev.checklist.filter(c => !c.done).length;
    const stMap = {
      Confirmado: ['var(--success-100)', 'var(--success-500)'],
      Planejado: ['var(--accent-25)', 'var(--accent-700)'],
      'Concluído': ['var(--gray-50)', 'var(--gray-600)'],
      Cancelado: ['var(--danger-100)', 'var(--danger-500)']
    };
    const st = stMap[ev.status] || stMap.Planejado;
    const spent = cost(ev);
    const orcv = num(ev.orcamento);
    const ratio = orcv ? spent / orcv : 0;
    const nomeEv = ev.nome || 'Sem título';
    const quando = d.getDate() + ' ' + MSHORT[d.getMonth()] + (ev.ate ? ' a ' + dt(ev.ate).getDate() + ' ' + MSHORT[dt(ev.ate).getMonth()] : '') + ' · ' + (ev.hora || 'dia todo');
    const sug = (() => {
      if (!this.money() || !editing) return { temSug: false, sugMargens: [] };
      const sg = this.sugestao(ev);
      const alvo = this.state.margemAlvo || 30;
      if (!sg) return { temSug: true, sugOk: false, sugSemBase: true, sugBase: '', sugMargens: [] };
      const preco = Math.ceil(sg.custo / (1 - alvo / 100) / 100) * 100;
      const orc = num(ev.orcamento), conv = int(ev.convidados);
      const tipoTxt = (ev.tipo || 'evento').toLowerCase();
      const margemOrc = orc > 0 ? Math.round((orc - sg.custo) / orc * 100) : null;
      return {
        temSug: true, sugOk: true, sugSemBase: false,
        sugBase: 'base: ' + plural(sg.n, 'evento realizado', 'eventos realizados'),
        sugTexto: (sg.modo === 'parecidos'
          ? 'Seus eventos de ' + tipoTxt + ' já realizados, com tamanho parecido, custaram por volta de ' + reais(Math.round(sg.custo)) + ' para ' + conv + ' convidados (mediana).'
          : 'Seus eventos de ' + tipoTxt + ' já realizados custaram por volta de ' + reais(Math.round(sg.custo)) + ' (mediana).')
          + (sg.mMedia != null ? ' Sua margem neles ficou em torno de ' + Math.round(sg.mMedia * 100) + '% do valor cobrado.' : ''),
        sugMargens: [20, 30, 40].map(m => ({ label: m + '% de margem', pick: () => this.setState({ margemAlvo: m }), pressed: alvo === m ? 'true' : 'false', bg: alvo === m ? 'var(--accent-500)' : 'transparent', fg: alvo === m ? 'var(--gray-950)' : 'rgba(247,246,243,.85)', bd: alvo === m ? 'var(--accent-500)' : 'rgba(247,246,243,.35)' })),
        sugPreco: reais(preco),
        onUsarSug: () => this.patch(ev.id, 'orcamento', preco),
        sugAlerta: orc > 0 && orc < preco,
        sugAlertaTxt: orc > 0 ? 'Com o valor atual (' + reais(orc) + '), sua margem estimada seria de ' + margemOrc + '%.' : ''
      };
    })();
    return Object.assign({
      id: ev.id, nome: nomeEv, tipo: ev.tipo, color: t.c,
      data: ev.data, ate: ev.ate, hora: ev.hora, local: ev.local, cliente: ev.cliente,
      orcamento: ev.orcamento, convidados: ev.convidados,
      status: ev.status, equipe: ev.equipe, fornecedores: ev.fornecedores,
      links: ev.links, notas: ev.notas,
      tipoDestaque: ev.novo && ev.tipo === 'Outro' ? 'var(--accent-500)' : 'var(--border-default)',
      tipoDica: ev.novo && ev.tipo === 'Outro',
      metaLine: quando + (ev.local ? ' · ' + ev.local : '') + (ev.cliente ? ' · ' + ev.cliente : ''),
      convLabel: plural(int(ev.convidados), 'convidado'),
      temConv: int(ev.convidados) > 0,
      orcLabel: reais(orcv), temOrc: orcv > 0,
      orcFmt: orcv > 0 ? '= ' + reais(orcv) : 'Ex.: 42.000,00',
      statusBg: st[0], statusFg: st[1],
      taskPending: pend > 0, taskLabel: plural(pend, 'pendência'),
      editing, reading: !editing, bd: editing ? 'var(--gray-300)' : 'var(--border-default)',
      ariaAbrir: 'Editar ' + nomeEv + ', ' + quando,
      ariaEditar: 'Editar ' + nomeEv, ariaPdf: 'Relatório em PDF de ' + nomeEv, ariaExcluir: 'Excluir ' + nomeEv,
      onEdit: () => { if (this._arrastou && Date.now() - this._arrastou < 400) return; this.gate('editar', () => this.setState({ editing: ev.id })); },
      onEditKey: k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); this.gate('editar', () => this.setState({ editing: ev.id })); } },
      onDone: () => this.terminarEdicao(),
      onDelete: e => { if (e && e.stopPropagation) e.stopPropagation(); this.pedirExcluir(ev.id); },
      onDuplicate: () => this.duplicate(ev.id),
      onRelatorio: e2 => { if (e2 && e2.stopPropagation) e2.stopPropagation(); this.relatorio('evento', ev.id); },
      onAddTask: () => this.patchTasks(ev.id, l => l.concat([{ t: '', done: false }])),
      chNome: e => this.patch(ev.id, 'nome', e.target.value),
      chTipo: e => this.patch(ev.id, 'tipo', e.target.value),
      chStatus: e => this.patch(ev.id, 'status', e.target.value),
      chData: e => {
        const v = e.target.value; if (!isoValido(v)) return;
        const dur = ev.ate ? diffDias(ev.data, ev.ate) : 0;
        this.mexerSeLivre(ev.id, x => Object.assign({}, x, { data: v, ate: dur ? addDias(v, dur) : '' }));
        const dd = dt(v); this.setState({ sel: v, y: dd.getFullYear(), m: dd.getMonth() });
      },
      chAte: e => { const v = e.target.value; this.patch(ev.id, 'ate', isoValido(v) && v > ev.data ? v : ''); },
      chHora: e => this.patch(ev.id, 'hora', horaValida(e.target.value)),
      chLocal: e => this.patch(ev.id, 'local', e.target.value),
      chCliente: e => this.patch(ev.id, 'cliente', e.target.value),
      chConv: e => this.patch(ev.id, 'convidados', e.target.value.replace(/\D/g, '').slice(0, 6)),
      chEquipe: e => this.patch(ev.id, 'equipe', e.target.value),
      chOrc: e => this.patch(ev.id, 'orcamento', e.target.value.slice(0, 20)),
      custoLabel: reais(spent),
      custoColor: orcv && spent > orcv ? 'var(--danger-500)' : (ratio > 0.85 ? 'var(--accent-700)' : 'var(--success-500)'),
      gastoRatio: orcv ? Math.round(ratio * 100) + '% do valor fechado' : (spent ? 'sem valor fechado' : ''),
      gastoPct: Math.min(100, Math.round(ratio * 100)) + '%',
      gastoEstouro: orcv > 0 && spent > orcv,
      showBudget: this.money() && orcv > 0,
      gastos: ev.gastos.map((g, i) => ({
        cat: g.cat, v: g.v === 0 ? '' : String(g.v),
        rotulo: 'Valor do gasto ' + (i + 1) + ' (' + g.cat + ')', catRotulo: 'Categoria do gasto ' + (i + 1),
        rmLabel: 'Remover gasto ' + g.cat + (num(g.v) ? ' de ' + reais(num(g.v)) : ''),
        onCat: e => this.patchGastos(ev.id, l => l.map((x, j) => j === i ? { cat: e.target.value, v: x.v } : x)),
        onVal: e => this.patchGastos(ev.id, l => l.map((x, j) => j === i ? { cat: x.cat, v: e.target.value.slice(0, 20) } : x)),
        onRemove: () => this.patchGastos(ev.id, l => l.filter((x, j) => j !== i))
      })),
      gastoBars: ev.gastos.filter(g => num(g.v) > 0).map(g => ({ c: CATC[g.cat] || 'var(--gray-300)', w: Math.round((num(g.v) / Math.max(1, spent)) * 100) + '%' })),
      onAddGasto: () => this.patchGastos(ev.id, l => l.concat([{ cat: 'Outros', v: '' }])),
      chForn: e => this.patch(ev.id, 'fornecedores', e.target.value),
      chLinks: e => this.patch(ev.id, 'links', e.target.value),
      chNotas: e => this.patch(ev.id, 'notas', e.target.value),
      ehHoje: ehDiaDoEvento(ev.data) && ev.status !== 'Cancelado',
      diaDLabel: (() => { const c = ev.cronograma || []; const f = c.filter(x => x.done).length; return c.length && f ? 'Continuar o Dia D · ' + f + '/' + c.length : 'Começar o Dia D'; })(),
      onDiaD: e => { if (e && e.stopPropagation) e.stopPropagation(); this.abrirDD(ev.id); },
      crono: (ev.cronograma || []).map((c, i) => ({
        h: c.h, t: c.t, horaRotulo: 'Horário da etapa ' + (i + 1), textoRotulo: 'Nome da etapa ' + (i + 1), rmLabel: 'Remover etapa ' + (c.t || (i + 1)),
        onHora: e => this.patchCrono(ev.id, l => l.map((x, j) => j === i ? Object.assign({}, x, { h: horaValida(e.target.value) }) : x)),
        onTexto: e => this.patchCrono(ev.id, l => l.map((x, j) => j === i ? Object.assign({}, x, { t: e.target.value }) : x)),
        onRemove: () => this.patchCrono(ev.id, l => l.filter((x, j) => j !== i))
      })),
      cronoVazio: !(ev.cronograma || []).length,
      roteiroLabel: 'Roteiro pronto de ' + ((ev.tipo === 'Outro' ? 'evento' : ev.tipo) || 'evento').toLowerCase(),
      onAddCrono: () => this.patchCrono(ev.id, l => l.concat([{ h: l.length ? m2hm(ordM(l[l.length - 1].h) + 60) : (ev.hora || '19:00'), t: '', done: false, feito: null }])),
      onRoteiro: () => this.patchCrono(ev.id, () => this.roteiro(ev)),
      checklist: ev.checklist.map((c, i) => ({
        t: c.t, bd: c.done ? t.c : 'var(--gray-400)', bg: c.done ? t.c : 'transparent',
        tickOp: c.done ? 1 : 0, fg: c.done ? 'var(--gray-500)' : 'var(--text-primary)',
        deco: c.done ? 'line-through' : 'none',
        checked: c.done ? 'true' : 'false',
        ariaCheck: (c.t || 'Tarefa ' + (i + 1)) + (c.done ? ': feita' : ': pendente'),
        textoRotulo: 'Tarefa ' + (i + 1), rmLabel: 'Remover tarefa ' + (c.t || (i + 1)),
        onToggle: () => this.patchTasks(ev.id, l => l.map((x, j) => j === i ? { t: x.t, done: !x.done } : x)),
        onText: e => this.patchTasks(ev.id, l => l.map((x, j) => j === i ? { t: e.target.value, done: x.done } : x)),
        onRemove: () => this.patchTasks(ev.id, l => l.filter((x, j) => j !== i))
      }))
    }, sug);
  }
  mexerSeLivre(id, fn) { if (this.locked()) { this.setState({ paywall: 'editar', editing: null }); return; } this.mexer(id, fn); }

  // ================= render =================
  renderVals() {
    const S = this.state;
    const money = this.money();
    const hj = hoje();
    const contaSt = this.conta();
    const cs = this.contaSrv();
    const restam = this.diasRestantes();
    const seg = (k, cur) => ({
      bg: k === cur ? 'var(--gray-900)' : 'var(--gray-0)',
      fg: k === cur ? 'var(--gray-25)' : 'var(--gray-600)',
      bd: k === cur ? 'var(--gray-900)' : 'var(--gray-300)',
      pressed: k === cur ? 'true' : 'false'
    });
    const modes = [['mes', 'Mês'], ['semana', 'Semana'], ['ano', 'Ano'], ['lista', 'Lista']].map(([k, label]) =>
      Object.assign({ label, onPick: () => (k === 'ano' ? this.gate('ano', () => this.setState({ mode: k, editing: null })) : this.setState({ mode: k, editing: null })) }, seg(k, S.mode)));

    // ---- grade do mês
    const first = new Date(S.y, S.m, 1).getDay();
    const offset = this.weekStartSun() ? first : (first + 6) % 7;
    const total = dim(S.y, S.m);
    const semanas = Math.ceil((offset + total) / 7);
    const iniGrade = addDias(iso(S.y, S.m, 1), -offset);
    const fimGrade = addDias(iniGrade, semanas * 7 - 1);
    const mapaMes = this.mapaDias(iniGrade, fimGrade);
    const days = [];
    for (let i = 0; i < semanas * 7; i++) {
      const key = addDias(iniGrade, i);
      const dd = dt(key);
      const out = dd.getMonth() !== S.m;
      const evs = mapaMes[key] || [];
      const blocked = S.blocked.indexOf(key) >= 0;
      const isToday = key === hj, isSel = key === S.sel;
      days.push({
        iso: key, num: dd.getDate(), op: 1,
        tab: isSel ? '0' : '-1',
        atual: isToday ? 'date' : 'false',
        aria: dd.getDate() + ' de ' + MONTHS[dd.getMonth()].toLowerCase() + (isToday ? ', hoje' : '') + ', ' + (evs.length ? plural(evs.length, 'evento') + ': ' + evs.slice(0, 3).map(e => e.nome || 'Sem título').join(', ') : 'sem eventos, toque para criar') + (isSel ? ', selecionado' : ''),
        bg: isSel ? 'var(--gray-900)' : (blocked ? 'repeating-linear-gradient(135deg, var(--gray-50) 0 4px, var(--gray-100) 4px 8px)' : (out ? 'var(--gray-50)' : 'var(--gray-0)')),
        bd: isSel ? 'var(--gray-900)' : (isToday ? 'var(--accent-600)' : (out ? 'transparent' : 'var(--border-default)')),
        bw: isToday && !isSel ? '2px' : '1px',
        numColor: isSel ? 'var(--gray-25)' : (isToday ? 'var(--accent-700)' : (out ? 'var(--gray-500)' : 'var(--gray-700)')),
        chips: evs.slice(0, 2).map(e => ({
          short: this.ty(e.tipo).short, color: this.ty(e.tipo).c,
          op: S.drag === e.id ? 0.3 : 1,
          onDown: ev2 => { if (ev2 && ev2.stopPropagation) ev2.stopPropagation(); this.startDrag(e, ev2); }
        })),
        more: evs.length > 2, moreLabel: '+' + (evs.length - 2),
        onTap: () => { if (this._arrastou && Date.now() - this._arrastou < 400) return; evs.length ? this.setState({ sel: key, editing: null, y: dd.getFullYear(), m: dd.getMonth() }) : this.add(key); },
        onKey: k => {
          const passos = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
          if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); evs.length ? this.setState({ sel: key, editing: null }) : this.add(key); return; }
          if (passos[k.key]) {
            k.preventDefault();
            const nv = addDias(key, passos[k.key]); const nd = dt(nv);
            this._focoDia = nv;
            this.setState({ sel: nv, y: nd.getFullYear(), m: nd.getMonth() });
          }
        }
      });
    }

    // ---- grade do ano
    const mapaAno = S.mode === 'ano' && S.tab === 'agenda' ? this.mapaDias(iso(S.y, 0, 1), iso(S.y, 11, 31)) : {};
    const months = S.mode === 'ano' ? MONTHS.map((label, i) => {
      const list = this.inMonth(S.y, i).filter(e => e.status !== 'Cancelado');
      const n = dim(S.y, i);
      let comEv = 0;
      const cells = [];
      const off = (this.weekStartSun() ? new Date(S.y, i, 1).getDay() : (new Date(S.y, i, 1).getDay() + 6) % 7);
      for (let k = 0; k < off; k++) cells.push({ bg: 'transparent', h: '9px' });
      for (let d = 1; d <= n; d++) {
        const q = (mapaAno[iso(S.y, i, d)] || []).length;
        if (q) comEv++;
        cells.push({ bg: q ? (q > 1 ? 'var(--accent-700)' : 'var(--accent-300)') : 'var(--gray-50)', h: '9px' });
      }
      return {
        label: label.slice(0, 3), count: list.length,
        aria: label + ' de ' + S.y + ': ' + plural(list.length, 'evento') + ', ' + comEv + ' de ' + n + ' dias ocupados. Abrir o mês.',
        countColor: list.length ? 'var(--accent-700)' : 'var(--gray-400)',
        bd: i === S.m ? 'var(--accent-600)' : 'var(--border-default)',
        load: Math.round((comEv / n) * 100) + '%',
        cells, onOpen: () => this.setState(Object.assign({ mode: 'mes' }, this.irParaMes(S.y, i))),
        onKey: k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); this.setState(Object.assign({ mode: 'mes' }, this.irParaMes(S.y, i))); } }
      };
    }) : [];

    // ---- cards
    let cards = [], cardsTitle = '';
    const ordHora = (a, b) => (a.data + (a.hora || '')).localeCompare(b.data + (b.hora || ''));
    if (S.mode === 'mes') {
      const d = dt(S.sel);
      cards = (this.mapaDias(S.sel, S.sel)[S.sel] || []).slice();
      cardsTitle = d.getDate() + ' de ' + MONTHS[d.getMonth()] + ' — ' + plural(cards.length, 'evento');
    } else if (S.mode === 'semana') {
      const base = dt(S.sel);
      const shift = this.weekStartSun() ? base.getDay() : (base.getDay() + 6) % 7;
      const ini = addDias(S.sel, -shift), fim = addDias(ini, 6);
      const mp = this.mapaDias(ini, fim); const vistos = new Set();
      for (let i = 0; i < 7; i++) (mp[addDias(ini, i)] || []).forEach(e => { if (!vistos.has(e.id)) { vistos.add(e.id); cards.push(e); } });
      cards.sort(ordHora);
      const a = dt(ini), b = dt(fim);
      cardsTitle = 'Semana de ' + a.getDate() + ' ' + MSHORT[a.getMonth()] + ' a ' + b.getDate() + ' ' + MSHORT[b.getMonth()] + ' — ' + plural(cards.length, 'evento');
    } else if (S.mode === 'lista') {
      cards = this.inMonth(S.y, S.m).slice().sort(ordHora);
      cardsTitle = MONTHS[S.m] + ' ' + S.y + ' — ' + plural(cards.length, 'evento');
    }
    if (S.editing != null && S.mode !== 'ano' && !cards.some(e => e.id === S.editing)) {
      const ed = S.events.find(e => e.id === S.editing); if (ed) cards.push(ed);
    }
    const cardVms = cards.map(e => this.vm(e));

    // ---- painel
    const isAno = S.period === 'ano';
    const labA = isAno ? String(S.cmpAY) : MONTHS[S.cmpA.m] + ' ' + S.cmpA.y;
    const labB = isAno ? String(S.cmpBY) : MONTHS[S.cmpB.m] + ' ' + S.cmpB.y;
    let kpis = [], bars = [], cmpRows = [], mix = [], alerts = [], upcoming = [], cats = [], ticket = '', perGuest = '', ticketSub = '', cmpPickers = [], chYA = S.cmpAY, chYB = S.cmpBY;
    if (S.tab === 'dash') {
      const cur = isAno ? this.inYear(S.cmpAY) : this.inMonth(S.cmpA.y, S.cmpA.m);
      const prev = isAno ? this.inYear(S.cmpBY) : this.inMonth(S.cmpB.y, S.cmpB.m);
      const A = this.stats(cur), B = this.stats(prev);
      const bis = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
      const dpA = isAno ? (bis(S.cmpAY) ? 366 : 365) : dim(S.cmpA.y, S.cmpA.m);
      const dpB = isAno ? (bis(S.cmpBY) ? 366 : 365) : dim(S.cmpB.y, S.cmpB.m);
      const occ = Math.round((A.days / dpA) * 100), occPrev = Math.round((B.days / dpB) * 100);
      const prevLabel = 'vs ' + (isAno ? labB : MONTHS[S.cmpB.m].slice(0, 3) + ' ' + String(S.cmpB.y).slice(2));
      const anos = this.anosDisponiveis([S.cmpA.y, S.cmpB.y, S.cmpAY, S.cmpBY]);
      const monthOpts = []; anos.forEach(y => MONTHS.forEach((mn, i) => monthOpts.push({ v: y + '-' + i, l: mn.slice(0, 3) + ' ' + y })));
      const yearOpts = anos.map(y => ({ v: String(y), l: String(y) }));
      const setCmp = (which, v) => {
        if (isAno) this.setState({ [which === 'A' ? 'cmpAY' : 'cmpBY']: +v });
        else { const p = v.split('-'); this.setState({ [which === 'A' ? 'cmpA' : 'cmpB']: { y: +p[0], m: +p[1] } }); }
      };
      cmpPickers = [
        { label: 'Período', value: isAno ? String(S.cmpAY) : S.cmpA.y + '-' + S.cmpA.m, dot: 'var(--accent-500)', options: isAno ? yearOpts : monthOpts, onChange: e => setCmp('A', e.target.value) },
        { label: 'Comparar com', value: isAno ? String(S.cmpBY) : S.cmpB.y + '-' + S.cmpB.m, dot: 'var(--gray-300)', options: isAno ? yearOpts : monthOpts, onChange: e => setCmp('B', e.target.value) }
      ];
      const catTotals = CATS.map(c => ({ k: c, c: CATC[c], n: cur.reduce((a, e) => a + e.gastos.filter(g => g.cat === c).reduce((x, g) => x + num(g.v), 0), 0) })).filter(r => r.n > 0).sort((a, b) => b.n - a.n);
      const catMax = Math.max(1, ...catTotals.map(r => r.n));
      const catSum = Math.max(1, catTotals.reduce((a, r) => a + r.n, 0));
      cats = catTotals.map(r => ({ k: r.k, c: r.c, w: Math.round((r.n / catMax) * 100) + '%', v: reais(Math.round(r.n)), share: Math.round((r.n / catSum) * 100) + '%' }));
      ticket = A.nMedio ? reais(Math.round(A.medio)) : '—';
      perGuest = A.porConv ? reais(Math.round(A.porConv)) : '—';
      ticketSub = A.nMedio ? 'em ' + plural(A.nMedio, 'evento com gasto lançado', 'eventos com gasto lançado') : 'nenhum gasto lançado ainda';
      const kFin = [
        { label: 'Receita prevista', value: brl(A.rec), delta: pct(A.rec, B.rec), sub: prevLabel, dark: false, up: A.rec >= B.rec },
        { label: 'Custo lançado', value: brl(A.cus), delta: pct(A.cus, B.cus), sub: prevLabel, dark: false, up: A.cus <= B.cus },
        { label: 'Margem prevista', value: brl(A.mar), delta: pct(A.mar, B.mar), sub: prevLabel, dark: true, up: A.mar >= B.mar },
        { label: 'Eventos', value: String(A.n), delta: pct(A.n, B.n), sub: A.canc ? '+ ' + A.canc + ' cancelado' + (A.canc > 1 ? 's' : '') + ' · ' + prevLabel : prevLabel, dark: false, up: A.n >= B.n }
      ];
      const kOps = [
        { label: 'Eventos', value: String(A.n), delta: pct(A.n, B.n), sub: prevLabel, dark: true, up: A.n >= B.n },
        { label: 'Convidados', value: A.con >= 1000 ? (A.con / 1000).toFixed(1).replace('.', ',') + 'k' : String(A.con), delta: pct(A.con, B.con), sub: prevLabel, dark: false, up: A.con >= B.con },
        { label: 'Ocupação', value: occ + '%', delta: pct(occ, occPrev), sub: prevLabel, dark: false, up: occ >= occPrev },
        { label: 'Pendências', value: String(cur.reduce((a, e) => a + (e.status === 'Cancelado' ? 0 : e.checklist.filter(c => !c.done).length), 0)), delta: '', sub: 'tarefas abertas', dark: false, up: true }
      ];
      kpis = (money ? kFin : kOps).map(k => ({
        label: k.label, value: k.value, delta: k.delta, sub: k.sub,
        bg: k.dark ? 'var(--gray-900)' : 'var(--gray-0)', bd: k.dark ? 'var(--gray-900)' : 'var(--border-default)',
        fg: k.dark ? 'var(--gray-25)' : 'var(--text-primary)',
        labelColor: k.dark ? 'var(--accent-300)' : 'var(--gray-500)',
        subColor: k.dark ? 'var(--text-inverse-secondary)' : 'var(--gray-500)',
        deltaColor: k.delta ? (k.dark ? (k.up ? '#9be3c3' : 'var(--accent-300)') : (k.up ? 'var(--success-500)' : 'var(--danger-500)')) : 'transparent'
      }));
      const metric = e => (money ? num(e.orcamento) : 1);
      chYA = isAno ? S.cmpAY : S.cmpA.y;
      chYB = isAno ? S.cmpBY : (S.cmpB.y !== S.cmpA.y ? S.cmpB.y : S.cmpA.y - 1);
      const seriesA = MONTHS.map((_, i) => this.inMonth(chYA, i).filter(e => e.status !== 'Cancelado').reduce((a, e) => a + metric(e), 0));
      const seriesB = MONTHS.map((_, i) => this.inMonth(chYB, i).filter(e => e.status !== 'Cancelado').reduce((a, e) => a + metric(e), 0));
      const max = Math.max(1, ...seriesA, ...seriesB);
      bars = MONTHS.map((mn, i) => ({
        label: MSHORT[i],
        aria: mn + ': ' + (money ? reais(seriesA[i]) + ' em ' + chYA + ' e ' + reais(seriesB[i]) + ' em ' + chYB : seriesA[i] + ' eventos em ' + chYA + ' e ' + seriesB[i] + ' em ' + chYB),
        titulo: mn + ' — ' + chYA + ': ' + (money ? reais(seriesA[i]) : seriesA[i]) + ' · ' + chYB + ': ' + (money ? reais(seriesB[i]) : seriesB[i]),
        hA: Math.round((seriesA[i] / max) * 100) + '%', hB: Math.round((seriesB[i] / max) * 100) + '%',
        colorA: (!isAno && i === S.cmpA.m) ? 'var(--gray-900)' : 'var(--accent-500)',
        labelColor: (!isAno && i === S.cmpA.m) ? 'var(--gray-900)' : 'var(--gray-500)',
        onPick: () => this.setState(s => (s.period === 'ano' ? { m: i } : { cmpA: { y: chYA, m: i }, cmpB: i === 0 ? { y: chYA - 1, m: 11 } : { y: chYA, m: i - 1 }, m: i })),
        onKey: k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); this.setState(s => (s.period === 'ano' ? { m: i } : { cmpA: { y: chYA, m: i }, cmpB: i === 0 ? { y: chYA - 1, m: 11 } : { y: chYA, m: i - 1 } })); } }
      }));
      const cmpDefs = money
        ? [['Receita prevista', A.rec, B.rec, reais(A.rec), reais(B.rec), true], ['Custo lançado', A.cus, B.cus, reais(A.cus), reais(B.cus), false], ['Margem prevista', A.mar, B.mar, reais(A.mar), reais(B.mar), true], ['Eventos', A.n, B.n, String(A.n), String(B.n), true]]
        : [['Eventos', A.n, B.n, String(A.n), String(B.n), true], ['Convidados', A.con, B.con, String(A.con), String(B.con), true], ['Ocupação', occ, occPrev, occ + '%', occPrev + '%', true], ['Dias ativos', A.days, B.days, String(A.days), String(B.days), true]];
      cmpRows = cmpDefs.map(([label, a, b, la, lb, more]) => {
        const mx = Math.max(1, Math.abs(a), Math.abs(b));
        const up = more ? a >= b : a <= b;
        return { label, a: la, b: lb, delta: pct(a, b), pctA: Math.round((Math.max(0, a) / mx) * 100) + '%', pctB: Math.round((Math.max(0, b) / mx) * 100) + '%', deltaColor: up ? 'var(--success-500)' : 'var(--danger-500)' };
      });
      const ativosCur = cur.filter(e => e.status !== 'Cancelado');
      const mixMax = Math.max(1, ...TYPES.map(t => ativosCur.filter(e => e.tipo === t.k).length));
      mix = TYPES.map(t => { const n = ativosCur.filter(e => e.tipo === t.k).length; return { k: t.k, c: t.c, n, w: Math.round((n / mixMax) * 100) + '%' }; }).filter(x => x.n > 0 || x.k !== 'Outro').sort((a, b) => b.n - a.n);
      alerts = S.events
        .filter(e => e.data >= hj && e.status !== 'Cancelado' && (e.status === 'Planejado' || (num(e.orcamento) > 0 && cost(e) > num(e.orcamento)) || e.checklist.filter(c => !c.done).length >= 3))
        .sort((a, b) => a.data.localeCompare(b.data)).slice(0, 4)
        .map(e => {
          const d = dt(e.data);
          const pend = e.checklist.filter(c => !c.done).length;
          const overBudget = num(e.orcamento) > 0 && cost(e) > num(e.orcamento);
          return {
            t: (e.nome || 'Sem título') + ' · ' + d.getDate() + ' ' + MSHORT[d.getMonth()],
            sub: overBudget ? 'Gastos acima do valor fechado' : (e.status === 'Planejado' ? 'Ainda não confirmado · ' + plural(pend, 'tarefa aberta', 'tarefas abertas') : plural(pend, 'tarefa aberta', 'tarefas abertas')),
            onOpen: () => this.openEvent(e),
            onKey: k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); this.openEvent(e); } }
          };
        });
      upcoming = S.events.filter(e => e.data >= hj && e.status !== 'Cancelado').sort(ordHora).slice(0, 4).map(e => {
        const d = dt(e.data);
        return {
          d: d.getDate(), m: MSHORT[d.getMonth()], nome: e.nome || 'Sem título',
          sub: (e.hora || 'dia todo') + ' · ' + (e.local || 'local a definir'), color: this.ty(e.tipo).c,
          aria: (e.nome || 'Sem título') + ', ' + dataLonga(e.data) + ', ' + (e.hora || 'dia todo'),
          onOpen: () => this.openEvent(e),
          onKey: k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); this.openEvent(e); } }
        };
      });
    }

    // ---- faixa de conta (teste, plano vencendo, vencido)
    let faixa = null;
    if (this.livre()) faixa = null;
    else if (contaSt === 'Teste') faixa = { txt: restam === 0 ? 'Último dia de teste grátis' : 'Teste grátis · ' + plural(restam, 'dia restante', 'dias restantes'), cta: 'Ver planos', escura: false };
    else if (contaSt === 'Ativo' && restam <= 5) faixa = { txt: restam === 0 ? 'Seu plano vence hoje' : 'Seu plano vence em ' + plural(restam, 'dia'), cta: 'Renovar', escura: false };
    else if (contaSt === 'Vencido') faixa = { txt: this.pago() ? 'Seu plano venceu · a agenda segue visível' : 'Seu teste acabou · a agenda segue visível', cta: this.pago() ? 'Renovar' : 'Ver planos', escura: true };

    // ---- tour
    const passo = S.tour != null ? (TOUR[S.tour] || TOUR[0]) : null;
    const tr = S.tourRect || { top: 120, left: 16, h: 200, w: 340, rh: 800 };
    const embaixo = tr.top + tr.h + 230 < tr.rh;

    const nuvemCor = S.drive === 'on' ? 'var(--success-500)' : (S.drive === 'erro' || S.drive === 'expirou' || S.drive === 'semperm' || S.drive === 'offline' ? 'var(--danger-500)' : 'var(--gray-500)');
    const acc = this.props.accent || '#12a594';
    const accPadrao = acc.toLowerCase() === '#12a594';
    const precoAnual = this.props.precoAnual || 'R$ 29', precoMensal = this.props.precoMensal || 'R$ 39,99';
    const mailto = (assunto, corpo) => 'mailto:' + SUPORTE + '?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(corpo + '\n\n—\nConta: ' + (cs ? cs.email : 'sem conta') + '\nVersão: ' + VERSAO);
    const anosRelat = this.anosDisponiveis([S.relatMes.y, S.relatAno]);
    const legalDoc = S.legal === 'privacidade' ? PRIVACIDADE : TERMOS;
    const contaPlanoTxt = !cs ? '' : (cs.plano === 'livre' ? 'Gratuito' : cs.plano === 'teste' ? 'Teste grátis' : cs.plano === 'anual' ? 'Plano anual' : cs.plano === 'mensal' ? 'Plano mensal' : 'Plano ' + cs.plano);

    return Object.assign({
      versao: VERSAO,
      accentStyle: accPadrao ? '' : '--accent-500: ' + acc + '; --accent-600: color-mix(in srgb, ' + acc + ' 80%, black); --accent-700: color-mix(in srgb, ' + acc + ' 65%, black); --accent-300: color-mix(in srgb, ' + acc + ' 60%, white); --accent-100: color-mix(in srgb, ' + acc + ' 25%, white); --accent-25: color-mix(in srgb, ' + acc + ' 8%, white);',
      salvoTexto: S.salvo,
      nuvemColor: nuvemCor,
      nuvemAria: 'Seus dados e backup: ' + S.salvo,
      backupPausado: (S.drive === 'expirou' || S.drive === 'semperm') && !!S.driveSujo && S.screen === 'app',
      onReconectar: () => this.connectDrive(),
      // tour
      tourOn: !!passo,
      tour: passo ? {
        t: passo.t, d: passo.d, contador: (S.tour + 1) + ' de ' + TOUR.length, cta: S.tour === TOUR.length - 1 ? 'Entendi' : 'Próximo',
        bt: tr.top + 'px', bl: tr.left + 'px', bw: tr.w + 'px', bh: tr.h + 'px',
        balTop: embaixo ? (tr.top + tr.h + 12) + 'px' : 'auto', balBottom: embaixo ? 'auto' : (tr.rh - tr.top + 12) + 'px'
      } : {},
      onTourNext: () => { const n = (S.tour || 0) + 1; if (n >= TOUR.length) this.fimTour(); else this.setState({ tour: n, tab: n === 5 ? 'agenda' : S.tab }); },
      onTourSkip: () => this.fimTour(),
      onTourStart: () => this.setState({ tour: 0, dados: false, tab: 'agenda', mode: 'mes', editing: null }),
      // legal
      legalAberto: !!S.legal,
      legalTermos: S.legal !== 'privacidade', legalPrivacidade: S.legal === 'privacidade',
      legalTitulo: legalDoc.titulo, legalResumo: legalDoc.resumo, legalAtualizado: 'Última atualização: ' + LEGAL_ATUALIZADO,
      legalSecoes: legalDoc.secoes.map(s => ({ t: s.t, ps: s.ps.map(t => ({ t })) })),
      legalTabT: seg('termos', S.legal === 'privacidade' ? 'privacidade' : 'termos'), legalTabP: seg('privacidade', S.legal === 'privacidade' ? 'privacidade' : 'termos'),
      onAbrirTermos: e => { if (e && e.preventDefault) e.preventDefault(); if (e && e.stopPropagation) e.stopPropagation(); this.setState({ legal: 'termos' }); },
      onAbrirPrivacidade: e => { if (e && e.preventDefault) e.preventDefault(); if (e && e.stopPropagation) e.stopPropagation(); this.setState({ legal: 'privacidade' }); },
      onFecharLegal: () => this.setState({ legal: null }),
      // convites
      conviteAberto: !!S.convite,
      onFecharConvite: () => this.setState({ convite: false }),
      onConviteDrive: () => { this.setState({ convite: false }); this.connectDrive(); },
      onConviteBackup: () => { this.setState({ convite: false }); this.baixarBackup(); },
      conviteNotifAberto: !!S.conviteNotif,
      onFecharConviteNotif: () => this.setState({ conviteNotif: false }),
      onAceitarNotif: () => { this.setState({ conviteNotif: false }); this.pedirPermissao(); },
      // excluir
      confirmAberto: S.confirmDel != null,
      confirmNome: (() => { const e = S.events.find(x => x.id === S.confirmDel); return e ? (e.nome || 'Sem título') : ''; })(),
      onConfirmarExcluir: () => this.remove(S.confirmDel),
      onCancelarExcluir: () => this.setState({ confirmDel: null }),
      // troca de conta
      trocaAberto: !!S.trocaPend,
      trocaTexto: S.trocaPend ? 'Este aparelho está com a conta ' + (cs ? cs.email : '') + '. O link é da conta ' + S.trocaPend.email + '. A agenda deste aparelho continua aqui nos dois casos.' : '',
      trocaNovo: S.trocaPend ? 'Entrar como ' + S.trocaPend.email : '',
      trocaAtual: cs ? 'Continuar como ' + cs.email : 'Cancelar',
      onTrocaAceitar: () => this.aplicarEntrada(S.trocaPend),
      onTrocaRecusar: () => this.setState({ trocaPend: null }),
      // relatório
      relatAberto: !!S.relat,
      onAbrirRelat: () => { this.uso('relatorio'); this.setState({ relat: true, dados: false }); },
      onFecharRelat: () => this.setState({ relat: false }),
      relatMesV: S.relatMes.y + '-' + S.relatMes.m,
      relatMesOpts: (() => { const o = []; anosRelat.forEach(y => MONTHS.forEach((mn, i) => o.push({ v: y + '-' + i, l: mn + ' ' + y }))); return o; })(),
      chRelatMes: e => { const p = e.target.value.split('-'); this.setState({ relatMes: { y: +p[0], m: +p[1] } }); },
      relatAnoV: String(S.relatAno),
      relatAnoOpts: anosRelat.map(y => ({ v: String(y), l: String(y) })),
      chRelatAno: e => this.setState({ relatAno: +e.target.value }),
      onRelatMes: () => this.relatorio('mes', S.relatMes),
      onRelatAno: () => this.relatorio('ano', S.relatAno),
      relatMesLabel: 'Gerar relatório de ' + MONTHS[S.relatMes.m].toLowerCase() + ' de ' + S.relatMes.y,
      relatAnoLabel: 'Gerar relatório do ano de ' + S.relatAno,
      relatAviso: S.relatAviso || '', temRelatAviso: !!S.relatAviso,
      marcaTexto: this.marca(),
      chMarca: e => this.setMarca(e.target.value),
      // avisos
      avisosAberto: !!S.avisos,
      onAbrirAvisos: () => this.setState({ avisos: true, dados: false }),
      onFecharAvisos: () => this.setState({ avisos: false }),
      permPendente: this.permissao() === 'default', permNegada: this.permissao() === 'denied',
      notifAviso: S.notifAviso || '', temNotifAviso: !!S.notifAviso,
      onPedirPerm: () => this.pedirPermissao(),
      permTexto: this.permissao() === 'granted' ? 'Avisos ligados neste aparelho' : (this.permissao() === 'denied' ? 'Avisos bloqueados no navegador' : (this.permissao() === 'unsupported' ? 'Este navegador não mostra avisos' : 'Avisos ainda não liberados')),
      permCor: this.permissao() === 'granted' ? 'var(--success-500)' : (this.permissao() === 'denied' ? 'var(--danger-500)' : 'var(--gray-500)'),
      tiposAviso: (() => {
        const p = this.prefs(); const on = this.permissao() === 'granted';
        return [
          { k: 'vespera', t: 'Véspera do evento', d: 'Um dia antes, com horário e local' },
          { k: 'nodia', t: 'No dia do evento', d: 'Quando você abrir o app no dia, a partir da hora escolhida' },
          { k: 'tarefa', t: 'Tarefa pendente', d: 'Quando faltam 3 dias e o checklist não fechou' },
          { k: 'orcamento', t: 'Gasto acima do valor fechado', d: 'Assim que os lançamentos passam do previsto' },
          { k: 'teste', t: 'Teste ou plano acabando', d: 'Nos últimos dias, para não travar de surpresa' },
          { k: 'resumo', t: 'Resumo da semana', d: 'Quantos eventos vêm nos próximos 7 dias' }
        ].map(x => ({
          t: x.t, d: x.d, checked: p[x.k] ? 'true' : 'false',
          trilhaBg: p[x.k] ? (on ? 'var(--gray-900)' : 'var(--gray-500)') : 'var(--gray-300)',
          bolinhaX: p[x.k] ? '23px' : '3px', op: on ? 1 : 0.7,
          onToggle: () => this.setPref(x.k, !p[x.k])
        }));
      })(),
      horaResumo: this.prefs().hora, chHoraResumo: e => this.setPref('hora', horaValida(e.target.value) || '08:00'),
      diaResumo: this.prefs().diaResumo, chDiaResumo: e => this.setPref('diaResumo', e.target.value),
      diasSemana: DIAS_SEMANA.map(k => ({ k })),
      // folha "Mais"
      dadosAberto: S.dados,
      onAbrirDados: () => this.setState({ dados: true, editing: null }),
      onFecharDados: () => this.setState({ dados: false }),
      onBaixarBackup: () => this.baixarBackup(),
      onEscolherArquivo: e => { this.restaurarBackup(e.target.files && e.target.files[0]); e.target.value = ''; },
      onEscolherIcs: e => { this.importarIcs(e.target.files && e.target.files[0]); e.target.value = ''; },
      driveTitulo: S.drive === 'on' ? 'Google Drive conectado' : (S.drive === 'expirou' ? 'Backup no Drive pausado' : S.drive === 'semperm' ? 'Falta liberar o Drive' : 'Backup no Google Drive'),
      driveSub: S.drive === 'on'
        ? 'Cada alteração é copiada para uma área reservada do app na sua conta Google, invisível na navegação do Drive. Trocou de aparelho? Entre com o mesmo e-mail, conecte o mesmo Google e a agenda volta.'
        : S.drive === 'semperm' ? 'Na tela do Google, deixe marcada a caixa que permite ao Gestor guardar a cópia no seu Drive. Sem ela o Google bloqueia o backup.'
        : (S.drive === 'expirou' ? 'O Google pede para confirmar o acesso de tempos em tempos. Toque em Reconectar: o que mudou no aparelho é juntado com o que já está no Drive, sem apagar nada.'
          : (S.drive === 'offline' ? 'Você está sem internet. A agenda continua salvando aqui no aparelho; conecte o Drive quando a conexão voltar.'
            : (S.drive === 'erro' ? 'Não conseguimos falar com o Google. Pode ser bloqueador de anúncios, rede da empresa ou internet instável. Enquanto isso, use "Baixar backup".'
              : 'Seus dados ficam no aparelho e, se você quiser, numa cópia no seu Drive — não em servidor nosso.'))),
      driveBtnLabel: S.drive === 'on' ? 'Fazer backup agora' : (S.drive === 'conectando' ? 'Conectando...' : (S.drive === 'expirou' ? 'Reconectar o Google Drive' : S.drive === 'semperm' ? 'Conectar de novo' : (S.drive === 'erro' ? 'Tentar de novo' : 'Conectar com o Google'))),
      onDriveBtn: () => (this.state.drive === 'on' ? (this.tokenOk() ? this.pushDrive() : this.connectDrive()) : this.connectDrive()),
      temConta: !!cs,
      contaEmail: cs ? cs.email : '',
      contaPlano: contaPlanoTxt,
      contaValidade: cs ? (this.livre() ? 'acesso completo, sem prazo' : contaSt === 'Vencido' ? 'Venceu em ' + cs.expira : 'Válido até ' + cs.expira) : '',
      mostrarPlanosConta: !!cs && !this.livre(),
      contaValCor: contaSt === 'Vencido' ? 'var(--danger-500)' : 'var(--gray-600)',
      contaCodigo: cs ? (S.verCodigo ? cs.codigo : 'GE-••••••') : '',
      verCodigoLabel: S.verCodigo ? 'Ocultar' : 'Mostrar',
      onVerCodigo: () => this.setState({ verCodigo: !S.verCodigo }),
      onPlanosConta: () => this.setState({ screen: 'planos', dados: false }),
      planosContaLabel: contaSt === 'Ativo' ? 'Renovar ou ver planos' : 'Ver planos',
      onSair: () => this.sair(),
      suporteHref: mailto('Ajuda com o Gestor de Eventos', 'Olá! Preciso de ajuda com:'),
      cancelarHref: mailto('Cancelamento ou reembolso', 'Quero cancelar / pedir reembolso do Gestor de Eventos.'),
      aparelhosHref: mailto('Liberar aparelho ou trocar código', 'Quero liberar um aparelho que não uso mais / trocar meu código.'),
      semanaV: this.weekStartSun() ? 'Domingo' : 'Segunda',
      semanaOpts: [{ k: 'Domingo' }, { k: 'Segunda' }],
      chSemana: e => this.setPref('semana', e.target.value),
      // telas
      showApp: S.screen === 'app', showAuth: S.screen === 'login', showPlanos: S.screen === 'planos',
      termos: !!S.termos, termosChecked: S.termos ? 'true' : 'false',
      termosBg: S.termos ? 'var(--gray-900)' : 'var(--gray-0)', termosBd: S.termos ? 'var(--gray-900)' : 'var(--gray-500)', termosTick: S.termos ? 1 : 0,
      onTermos: () => this.setState(s => ({ termos: !s.termos, loginErro: '' })),
      entrarBg: S.termos ? 'var(--gray-900)' : 'var(--gray-300)', entrarFg: S.termos ? 'var(--gray-25)' : 'var(--gray-700)',
      entrarErro: S.loginErro || '', temEntrarErro: !!S.loginErro,
      loginModoEmail: S.loginModo !== 'codigo', loginModoCodigo: S.loginModo === 'codigo',
      loginEmail: S.loginEmail || '', chLoginEmail: e => this.setState({ loginEmail: e.target.value, loginErro: '' }),
      loginCodigo: S.loginCodigo || '', chLoginCodigo: e => this.setState({ loginCodigo: e.target.value.toUpperCase(), loginErro: '' }),
      onPedirLink: () => this.pedirLink(),
      onEntrarCodigo: () => {
        if (!S.termos) { this.setState({ loginErro: 'Marque "Li e aceito os Termos" para continuar.' }); return; }
        const c = this.normalizarCodigo(S.loginCodigo);
        if (!/^GE-[A-Z0-9]{6}$/.test(c)) { this.setState({ loginErro: 'O código tem o formato GE-XXXXXX. Ele vem no e-mail de acesso.' }); return; }
        this.entrarConta('code', c);
      },
      linkLabel: S.linkEnviando ? 'Enviando...' : 'Receber link de acesso',
      codigoLabel: S.linkEnviando ? 'Conferindo...' : 'Entrar com código',
      temLinkMsg: !!S.linkMsg, linkMsg: S.linkMsg || '',
      loginTabs: [['email', 'Entrar por e-mail'], ['codigo', 'Tenho um código']].map(([k, label]) => { const on = (S.loginModo === 'codigo' ? 'codigo' : 'email') === k; return { label, pressed: on ? 'true' : 'false', bg: on ? 'var(--gray-900)' : 'transparent', fg: on ? 'var(--gray-25)' : 'var(--gray-600)', pick: () => this.setState({ loginModo: k, loginErro: '', linkMsg: '' }) }; }),
      planoAviso: cs ? 'No pagamento, use o mesmo e-mail da sua conta (' + cs.email + '): é por ele que o acesso é liberado.' : 'No pagamento, use o mesmo e-mail com que você entra no app: é por ele que o acesso é liberado.',
      aguardandoPag: !!S.aguardandoPag,
      onVerPlanos: () => this.setState({ screen: 'planos', paywall: null, dados: false }),
      onFecharPlanos: () => this.setState({ screen: 'app' }),
      onFecharPaywall: () => this.setState({ paywall: null }),
      faixa: !!faixa && S.screen === 'app',
      faixaTexto: faixa ? faixa.txt : '', faixaCta: faixa ? faixa.cta : '',
      faixaBg: faixa && faixa.escura ? 'var(--gray-900)' : 'var(--accent-25)', faixaFg: faixa && faixa.escura ? 'var(--gray-25)' : 'var(--accent-900)',
      faixaBtnBg: faixa && faixa.escura ? 'var(--accent-500)' : 'var(--gray-900)', faixaBtnFg: faixa && faixa.escura ? 'var(--gray-950)' : 'var(--gray-25)',
      licAtiva: contaSt === 'Ativo' || contaSt === 'Teste',
      licValidade: cs ? (contaSt === 'Teste' ? 'Teste grátis até ' + cs.expira + '.' : contaSt === 'Ativo' ? 'Acesso liberado até ' + cs.expira + '.' : '') : '',
      codigoLic: S.codigoLic || '', licErro: S.licErro || '', temErro: !!S.licErro,
      chCodigoLic: e => this.setState({ codigoLic: e.target.value, licErro: '' }),
      onAtivar: () => this.ativarCodigo(),
      ativarLabel: (S.codigoLic || '').trim() ? 'Entrar com este código' : 'Já paguei: conferir agora',
      ...this.ddVals(),
      paywallOpen: !!S.paywall,
      paywallOlho: this.pago() ? 'Seu plano venceu' : 'Seu teste acabou',
      paywallTitle: ({ criar: 'Cadastrar eventos faz parte dos planos', editar: 'Editar faz parte dos planos', painel: 'O painel financeiro faz parte dos planos', ano: 'A visão de 12 meses faz parte dos planos', relatorio: 'O relatório em PDF faz parte dos planos' })[S.paywall] || 'Recurso dos planos',
      paywallSub: 'Seus ' + plural(S.events.length, 'evento') + ' continuam aqui para consulta, o backup segue liberado e o Modo Dia D funciona no dia do evento. Para criar e alterar, ' + (this.pago() ? 'renove o plano.' : 'escolha um plano.'),
      paywallCta: 'Ver planos a partir de ' + precoAnual + '/mês',
      planosTitulo: 'Toda a sua operação por ' + precoAnual + '/mês',
      planos: [
        { nome: 'Anual', preco: precoAnual, unidade: '/mês', nota: 'cobrado uma vez por ano · R$ 348', badge: 'Economize R$ 131,88', dark: true },
        { nome: 'Mensal', preco: precoMensal, unidade: '/mês', nota: 'renove ou cancele quando quiser', badge: '', dark: false }
      ].map(p => Object.assign(p, {
        bg: p.dark ? 'var(--gray-900)' : 'var(--gray-0)', bd: p.dark ? 'var(--gray-900)' : 'var(--border-default)', fg: p.dark ? 'var(--gray-25)' : 'var(--text-primary)',
        sub: p.dark ? 'var(--text-inverse-secondary)' : 'var(--gray-500)', btnBg: p.dark ? 'var(--accent-500)' : 'var(--gray-0)', btnFg: p.dark ? 'var(--gray-950)' : 'var(--gray-900)', btnBd: p.dark ? 'var(--accent-500)' : 'var(--gray-900)',
        itens: ['Eventos ilimitados', 'Agenda mês, semana, ano e lista', 'Gastos por categoria e valor fechado', 'Painel financeiro e comparações', 'Relatório em PDF com sua marca', 'Suporte por e-mail com quem criou o app'].map(t => ({ t, c: p.dark ? 'var(--accent-300)' : 'var(--success-500)', fg: p.dark ? 'var(--gray-25)' : 'var(--text-primary)', deco: 'none' })),
        onPick: () => {
          const url = p.nome === 'Anual' ? (this.props.linkAnual || 'https://www.asaas.com/c/g8tbwdp7rcyu0e2c') : (this.props.linkMensal || 'https://www.asaas.com/c/rtii5l7dol7mn07m');
          window.open(url, '_blank', 'noopener');
          this.aguardarPagamento();
        }
      })),
      showMoney: money,
      eyebrow: S.tab === 'dash' ? 'Painel' : 'Sua agenda',
      headline: S.tab === 'dash' ? (isAno ? 'Ano ' + S.cmpAY : labA) : (S.mode === 'ano' ? String(S.y) : MONTHS[S.m] + ' ' + S.y),
      tabAgenda: S.tab === 'agenda', tabDash: S.tab === 'dash',
      showMonth: S.tab === 'agenda' && S.mode === 'mes',
      showYear: S.tab === 'agenda' && S.mode === 'ano',
      showCards: S.tab === 'agenda' && S.mode !== 'ano',
      modes,
      weekdays: (this.weekStartSun() ? ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'] : ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']).map((l, i) => ({ l, nome: (this.weekStartSun() ? DIAS_SEMANA : DIAS_SEMANA.slice(1).concat(['Domingo']))[i] })),
      days, months,
      legend: TYPES.map(t => ({ k: t.k, c: t.c })),
      cards: cardVms, cardsTitle, cardsEmpty: cardVms.length === 0,
      typeOptions: TYPES.map(t => ({ k: t.k })),
      statusOptions: STATUS.map(k => ({ k })),
      prevAria: S.tab === 'dash' ? (isAno ? 'Ano anterior' : 'Mês anterior') : (S.mode === 'semana' ? 'Semana anterior' : S.mode === 'ano' ? 'Ano anterior' : 'Mês anterior'),
      nextAria: S.tab === 'dash' ? (isAno ? 'Próximo ano' : 'Próximo mês') : (S.mode === 'semana' ? 'Próxima semana' : S.mode === 'ano' ? 'Próximo ano' : 'Próximo mês'),
      onPrev: () => this.navegar(-1),
      onNext: () => this.navegar(1),
      onHoje: () => { const n = new Date(); this.setState(Object.assign({ tab: S.tab }, this.irParaMes(n.getFullYear(), n.getMonth()), { sel: isoLocal(n) })); },
      verHoje: S.tab === 'agenda' && (S.y !== new Date().getFullYear() || S.m !== new Date().getMonth() || S.sel !== hj),
      fabVisivel: S.screen === 'app' && S.editing == null && S.tab === 'agenda',
      onNew: () => {
        const noMes = S.sel.slice(0, 7) === iso(S.y, S.m, 1).slice(0, 7);
        this.add(noMes ? S.sel : (hj.slice(0, 7) === iso(S.y, S.m, 1).slice(0, 7) ? hj : iso(S.y, S.m, 1)));
      },
      novoLabel: 'Novo evento em ' + dataLonga(S.sel.slice(0, 7) === iso(S.y, S.m, 1).slice(0, 7) ? S.sel : iso(S.y, S.m, 1)),
      tabs: [
        { label: 'Agenda', isCal: true, isDash: false, isMais: false, atual: S.tab === 'agenda' ? 'page' : 'false', fg: S.tab === 'agenda' ? 'var(--gray-900)' : 'var(--gray-500)', onPick: () => this.setState({ tab: 'agenda', dados: false }) },
        { label: 'Painel', isCal: false, isDash: true, isMais: false, atual: S.tab === 'dash' ? 'page' : 'false', fg: S.tab === 'dash' ? 'var(--gray-900)' : 'var(--gray-500)', onPick: () => this.gate('painel', () => { this.uso('painel_aberto'); this.setState({ tab: 'dash', editing: null }); }) },
        { label: 'Mais', isCal: false, isDash: false, isMais: true, atual: S.dados ? 'true' : 'false', fg: S.dados ? 'var(--gray-900)' : 'var(--gray-500)', onPick: () => this.setState({ dados: true, editing: null }) }
      ],
      periods: [['mes', 'Mês'], ['ano', 'Ano']].map(([k, label]) => Object.assign({ label, onPick: () => this.setState({ period: k }) }, seg(k, S.period))),
      kpis, bars, cmpRows, mix, alerts, upcoming, alertsEmpty: alerts.length === 0,
      chartTitle: money ? 'Receita prevista por mês' : 'Eventos por mês',
      serieA: String(chYA), serieB: String(chYB),
      cmpTitle: labA + ' vs ' + labB,
      cmpPickers, cats, catsEmpty: cats.length === 0, ticket, perGuest, ticketSub,
      gastoCats: CATS.map(k => ({ k })),
      dragging: !!S.drag,
      ghost: (() => {
        const e = S.events.find(x => x.id === S.drag);
        return { x: S.dragPos.x + 'px', y: S.dragPos.y + 'px', label: e ? (e.nome || 'Sem título') : '', color: e ? this.ty(e.tipo).c : 'var(--gray-900)' };
      })(),
      toast: !!S.toast, toastText: S.toast, toastUndo: !!S.toastUndo, onUndo: () => this.undo()
    });
  }
  fimTour() { lsSet('gestor-eventos-tour', '1'); this.setState({ tour: null, tourRect: null }); }
  navegar(dir) {
    const S = this.state;
    if (S.tab === 'dash') {
      if (S.period === 'ano') { this.setState({ cmpAY: S.cmpAY + dir, cmpBY: S.cmpBY + dir }); return; }
      const mv = c => { const t = c.y * 12 + c.m + dir; return { y: Math.floor(t / 12), m: ((t % 12) + 12) % 12 }; };
      this.setState({ cmpA: mv(S.cmpA), cmpB: mv(S.cmpB) });
      return;
    }
    if (S.mode === 'ano') { this.setState({ y: S.y + dir, editing: null }); return; }
    if (S.mode === 'semana') { const nv = addDias(S.sel, 7 * dir); const d = dt(nv); this.setState({ sel: nv, y: d.getFullYear(), m: d.getMonth(), editing: null }); return; }
    const t = S.y * 12 + S.m + dir;
    this.setState(this.irParaMes(Math.floor(t / 12), ((t % 12) + 12) % 12));
  }
}
