'use strict';
/* Mi tesoro de moneditas. Todo se guarda en este navegador (localStorage); la página no envía nada. */
const META = 10, CLAVE = 'moneditas.v1', CLAVE_ANTES = 'moneditas.v1.anterior', MAX_HIST = 500; // la clave no cambia entre versiones, para no perder el saldo
const MAX_VISIBLES = 8, MAX_ACTS = 14, LARGO = 24, COLORES = 6;
const FRASES = {
  bano: ['¡Muy bien!', '¡Buen intento!', '¡Qué gran esfuerzo!'],
  otra: ['¡Gracias por ayudar!', '¡Qué buen equipo!', '¡Muy bien!']
};
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const plural = n => `${n} ${n === 1 ? 'moneda' : 'monedas'}`;
const calma = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Datos ---------- */
// Actividades de partida. «bono» es la que da monedas extra.
const actsIniciales = () => [
  ['bano', 'Fui al baño', 'bano'], ['juguetes', 'Recogí los juguetes', 'juguetes'], ['limpiar', 'Ayudé a limpiar', 'limpiar'],
  ['mesa', 'Ayudé con la mesa', 'mesa'], ['ropa', 'Guardé mi ropa', 'ropa'], ['bono', 'Ayudé a alguien', 'ayudar']
].map(([id, nombre, icono], i) => ({ id, nombre, icono, color: i % COLORES, visible: true, valor: id === 'bono' ? 2 : 1 }));
const inicial = () => ({
  v: 2, saldo: 0, sonido: true, pin: null, hist: [], acts: actsIniciales(),
  premios: [['Paseo al parque', 'parque'], ['Juego en familia', 'juego'], ['Helado', 'helado'], ['Elegir el cuento', 'cuento']]
    .map(([nombre, icono]) => ({ id: nuevoId(), nombre, icono, disponible: true }))
});
// Devuelve un estado limpio, o null si lo recibido no es una copia válida. Acepta los datos de la versión 1 y los convierte.
function revisar(d) {
  if (!d || typeof d !== 'object' || (d.v !== 1 && d.v !== 2)) return null;
  if (!Number.isInteger(d.saldo) || d.saldo < 0 || d.saldo > 99999) return null;
  if (!Array.isArray(d.premios) || !Array.isArray(d.hist)) return null;
  const texto = (t, si) => typeof t === 'string' && t.trim() ? t.trim().slice(0, 30) : si;
  const vistos = new Set();
  const id = x => { let k = typeof x === 'string' && /^[a-z0-9]{1,30}$/.test(x) && !vistos.has(x) ? x : nuevoId(); vistos.add(k); return k; };
  const icoA = (x, si) => Object.hasOwn(DIBUJOS_ACT, x) ? x : si, entero = (n, a, b, si) => Number.isInteger(n) && n >= a && n <= b ? n : si;
  // Actividades: siempre existen «bano» y «bono», y no se muestran más de 8.
  let acts = actsIniciales();
  if (d.v === 2) {
    if (!Array.isArray(d.acts)) return null;
    const usados = new Set();
    const leidas = d.acts.filter(a => a && typeof a === 'object').map(a => {
      let k = typeof a.id === 'string' && /^[a-z0-9]{1,30}$/.test(a.id) && !usados.has(a.id) ? a.id : nuevoId(); usados.add(k);
      return { id: k, nombre: texto(a.nombre, 'Actividad').slice(0, LARGO), icono: icoA(a.icono, 'ayudar'), color: entero(a.color, 0, COLORES - 1, 1), visible: a.visible !== false, valor: k === 'bono' ? entero(a.valor, 2, 3, 2) : 1 };
    });
    const fija = k => leidas.find(a => a.id === k) || acts.find(a => a.id === k);
    acts = [fija('bano'), ...leidas.filter(a => a.id !== 'bano' && a.id !== 'bono').slice(0, MAX_ACTS - 2), fija('bono')];
    let n = 0; for (const a of acts) if (a.visible && ++n > MAX_VISIBLES) a.visible = false;
  }
  const moneda = h => {
    const base = { id: id(h.id), t: 'moneda', ts: h.ts, ok: !!h.ok, des: !!h.des };
    if (d.v === 1) return { ...base, n: 1, nombre: h.a === 'casa' ? 'Ayudé en casa' : 'Fui al baño', icono: h.a === 'casa' ? 'casa' : 'bano', color: h.a === 'casa' ? 1 : 0, bono: false };
    return { ...base, n: entero(h.n, 1, 3, 1), nombre: texto(h.nombre, 'Actividad'), icono: icoA(h.icono, 'ayudar'), color: entero(h.color, 0, COLORES - 1, 1), bono: !!h.bono };
  };
  return {
    v: 2, saldo: d.saldo, sonido: d.sonido !== false, acts,
    pin: typeof d.pin === 'string' && /^\d{4}$/.test(d.pin) ? d.pin : null,
    premios: d.premios.filter(p => p && typeof p === 'object').slice(0, 60).map(p => ({
      id: id(p.id), nombre: texto(p.nombre, 'Premio'), icono: Object.hasOwn(ICONOS, p.icono) ? p.icono : 'estrella', disponible: p.disponible !== false })),
    hist: d.hist.filter(h => h && Number.isFinite(h.ts) && Math.abs(h.ts) < 8e15 && (h.t === 'canje' || h.t === 'moneda')).slice(-MAX_HIST).map(h =>
      h.t === 'canje'
        ? { id: id(h.id), t: 'canje', ts: h.ts, nombre: texto(h.nombre, 'Premio'), icono: Object.hasOwn(ICONOS, h.icono) ? h.icono : 'estrella', des: !!h.des }
        : moneda(h))
  };
}
let guarda = true;
const leer = k => { try { return revisar(JSON.parse(localStorage.getItem(k))); } catch { return null; } };
let E = leer(CLAVE) || leer(CLAVE_ANTES) || inicial();
function guardar() {
  try {
    const antes = localStorage.getItem(CLAVE);
    if (antes && leer(CLAVE)) localStorage.setItem(CLAVE_ANTES, antes);
    localStorage.setItem(CLAVE, JSON.stringify(E)); guarda = true;
  } catch { guarda = false; }
}
guardar();
try { navigator.storage?.persist?.().catch(() => {}); } catch {}
// Si el juego está abierto en otra pestaña, ambas muestran lo mismo.
addEventListener('storage', e => { if (e.key === CLAVE) { const n = leer(CLAVE); if (n) { E = n; pintar(); } } });

/* ---------- Reglas ---------- */
function sumar(a) {
  E.saldo += a.valor;
  // El historial guarda nombre y dibujo: cambiar o eliminar la actividad no altera lo ya registrado.
  E.hist.push({ id: nuevoId(), t: 'moneda', ts: Date.now(), n: a.valor, nombre: a.nombre, icono: a.icono, color: a.color, bono: a.id === 'bono', ok: false, des: false });
  E.hist = E.hist.slice(-MAX_HIST); guardar();
}
function canjear(p) {
  if (E.saldo < META) return false;
  E.saldo -= META; E.hist.push({ id: nuevoId(), t: 'canje', ts: Date.now(), nombre: p.nombre, icono: p.icono, des: false });
  E.hist = E.hist.slice(-MAX_HIST); guardar(); return true;
}
// Deshacer corrige un toque accidental o un canje por error. Devuelve un aviso si no se puede.
function deshacer(id) {
  const h = E.hist.find(x => x.id === id);
  if (!h || h.des) return '';
  if (h.t === 'moneda') {
    if (E.saldo < h.n) return 'Esas monedas ya se usaron en un premio. Primero deshaz el canje.';
    E.saldo -= h.n;
  } else E.saldo += META;
  h.des = true; guardar(); return '';
}

/* ---------- Sonido (corto y suave) ---------- */
let audio;
function sonar(notas) {
  if (!E.sonido) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume?.();
    notas.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .11;
      o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(.13, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .28);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .3);
    });
  } catch {}
}

/* ---------- Pantallas ---------- */
let vista = 'inicio', pestana = 'monedas', ocupado = false, relojMsg, relojAdulto;
function decir(t, ms = 1700) {
  const m = $('mensaje'); m.textContent = t; m.classList.add('ver');
  clearTimeout(relojMsg); relojMsg = setTimeout(() => m.classList.remove('ver'), ms);
}
function ir(v) {
  if (v !== vista) $('mensaje').classList.remove('ver');
  document.body.classList.toggle('jugando', v === 'inicio');
  vista = v; for (const k of ['inicio', 'premios', 'adulto']) $(k).hidden = k !== v;
  if (v === 'adulto') contarAdulto(); else clearTimeout(relojAdulto);
  pintar();
}
// El modo adulto se cierra solo tras 3 minutos sin tocar.
function contarAdulto() { clearTimeout(relojAdulto); relojAdulto = setTimeout(() => { if (vista === 'adulto') { cerrar(); ir('inicio'); } }, 180000); }
for (const e of ['pointerdown', 'keydown', 'input']) addEventListener(e, () => { if (vista === 'adulto') contarAdulto(); }, true);

function pintar() {
  if (vista === 'inicio') {
    $('cofre').innerHTML = cofre(E.saldo); pintarAcciones();
    $('ver-premios').classList.toggle('listo', E.saldo >= META);
    $('sonido').innerHTML = E.sonido ? DIBUJO.sonidoSi : DIBUJO.sonidoNo;
    $('sonido').setAttribute('aria-pressed', E.sonido); $('sonido').setAttribute('aria-label', 'Sonido');
  } else if (vista === 'premios') pintarPremios();
  else pintarAdulto();
}
const tarjeta = a => a.id === 'bono' ? 'bono' : 'c' + a.color;
let accionesHtml = '';
function pintarAcciones() {
  const l = E.acts.filter(a => a.visible), n = l.length, c = $('acciones');
  c.style.setProperty('--h', n <= 2 ? 1 : 2); c.style.setProperty('--v', n <= 2 || n === 4 ? Math.max(n / (n === 4 ? 2 : 1), 1) : n > 6 ? 4 : 3);
  const h = l.map(a => `<button class="accion ${tarjeta(a)}" data-accion="${a.id}" aria-label="${esc(a.nombre)}, ${plural(a.valor)}"><span class="dib">${dibujoAct(a.icono)}</span><span class="txt">${esc(a.nombre)}</span>${a.valor > 1 ? `<span class="mas">+${a.valor}</span>` : ''}</button>`).join('') || '<p class="vacio">Pide a un adulto que muestre actividades</p>';
  if (h !== accionesHtml) { c.innerHTML = h; accionesHtml = h; }
}
function pintarPremios() {
  const hay = E.premios.filter(p => p.disponible), listo = E.saldo >= META;
  $('saldo-premios').innerHTML = monedaSvg() + `<span>${E.saldo}</span>`;
  $('aviso-premios').textContent = !hay.length ? 'Pide a un adulto que agregue premios' : listo ? '¡Elige tu premio!' : `Tu cofre tiene ${E.saldo} de ${META}`;
  const l = $('lista-premios'); l.className = listo ? '' : 'espera';
  l.innerHTML = hay.map(p => `<button class="premio" data-premio="${p.id}">${icono(p.icono)}<span>${esc(p.nombre)}</span><span class="costo">${monedaSvg()}${META}</span></button>`).join('');
}

/* ---------- Tocar un botón ---------- */
async function tocar(btn) {
  const act = E.acts.find(x => x.id === btn.dataset.accion);
  if (ocupado || !act) return; ocupado = true;
  const antes = E.saldo, de = btn.getBoundingClientRect(), bono = act.valor > 1;
  const huecos = Array.from({ length: act.valor }, (_, i) => Math.min(antes + i, META - 1));
  sumar(act); sonar(bono ? [988, 1175, 1319, 1568] : [988, 1319]);
  const f = FRASES[act.id === 'bano' ? 'bano' : 'otra']; decir(bono ? `¡Bono! ${plural(act.valor)}` : f[Math.random() * f.length | 0]);
  const celebra = Math.floor(E.saldo / META) > Math.floor(antes / META);
  if (!calma()) await Promise.all(huecos.map(async (h, i) => {
    const a = document.querySelector(`.hueco[data-i="${h}"]`)?.getBoundingClientRect(); if (!a) return;
    const v = document.createElement('div'); v.className = 'vuela'; v.innerHTML = monedaSvg(''); v.style.opacity = 0; document.body.append(v);
    const p = (r, s) => `translate(${r.x + r.width / 2 - 40}px,${r.y + r.height / 2 - 40}px) scale(${s})`;
    const x = v.animate([{ opacity: 1, transform: p(de, .6) }, { opacity: 1, transform: p({ x: (de.x + a.x) / 2, y: Math.min(de.y, a.y), width: a.width, height: 0 }, 1.5), offset: .5 }, { opacity: 1, transform: p(a, 1) }], { duration: 650, delay: i * 140, easing: 'ease-in-out', fill: 'forwards' });
    await Promise.race([x.finished.catch(() => {}), new Promise(r => setTimeout(r, 1200))]); v.remove();
  }));
  pintar(); huecos.forEach(h => document.querySelector(`.hueco[data-i="${h}"]`)?.classList.add('cae'));
  // Pausa corta: varios toques seguidos cuentan como uno.
  await new Promise(r => setTimeout(r, celebra ? 500 : 600));
  ocupado = false; if (celebra && vista === 'inicio') celebrar();
}
function celebrar() {
  sonar([784, 988, 1175, 1568]);
  abrir(`<div class="grande">${monedaSvg('')}</div><h2>¡Llenaste el cofre!</h2><div class="botones"><button class="b si" data-d="elegir">Elegir premio</button><button class="b" data-d="cerrar">Después</button></div>`,
    { elegir: () => { cerrar(); ir('premios'); } }, 'fiesta');
}

/* ---------- Ventanas ---------- */
const dlg = $('dialogo'); let ordenes = {};
function abrir(html, ord = {}, clase = '') {
  ordenes = { cerrar, ...ord }; dlg.className = clase; dlg.innerHTML = html; if (!dlg.open) dlg.showModal();
}
function cerrar() { ordenes = {}; if (dlg.open) dlg.close(); dlg.innerHTML = ''; }
// El aviso de cierre llega tarde: si ya se abrió otra ventana, no se tocan sus órdenes.
dlg.addEventListener('close', () => { if (!dlg.open) ordenes = {}; });
dlg.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) ordenes[b.dataset.d]?.(b); });
const preguntar = (titulo, texto, boton, si) => abrir(`<h2>${esc(titulo)}</h2><p>${esc(texto)}</p><div class="botones"><button class="b si" data-d="si">${esc(boton)}</button><button class="b" data-d="cerrar">Cancelar</button></div>`, { si: () => { cerrar(); si(); } });

// Barrera para adultos: PIN si existe; si no, una multiplicación.
function barrera(seguir) {
  let v = '', modo = E.pin ? 'pin' : 'cuenta', x, y;
  const azar = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const reto = () => { x = modo === 'olvido' ? azar(12, 19) : azar(6, 9); y = azar(6, 9); v = ''; };
  const largo = () => modo === 'pin' ? 4 : String(x * y).length;
  const ver = nota => abrir(`<h2>Solo para adultos</h2><p>${esc(nota || (modo === 'pin' ? 'Escribe tu PIN' : `¿Cuánto es ${x} × ${y}?`))}</p>
    <div class="visor" aria-live="polite">${modo === 'pin' ? '●'.repeat(v.length) + '○'.repeat(4 - v.length) : v || '&nbsp;'}</div>
    <div class="teclas">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="b" data-d="n" data-n="${n}">${n}</button>`).join('')}<button class="b" data-d="cerrar" aria-label="Cancelar">✕</button><button class="b" data-d="n" data-n="0">0</button><button class="b" data-d="borra" aria-label="Borrar">⌫</button></div>
    ${modo === 'pin' ? '<button class="enlace" data-d="olvido">Olvidé el PIN</button>' : ''}`, {
    n: b => {
      v += b.dataset.n; if (v.length < largo()) return ver();
      const bien = modo === 'pin' ? v === E.pin : +v === x * y;
      if (bien) { if (modo === 'olvido') { E.pin = null; guardar(); decir('PIN borrado'); } cerrar(); return seguir(); }
      if (modo === 'pin') { v = ''; return ver('Ese no es. Intenta otra vez'); }
      reto(); ver(`Intenta otra vez: ¿cuánto es ${x} × ${y}?`);
    },
    borra: () => { v = v.slice(0, -1); ver(); },
    olvido: () => { modo = 'olvido'; reto(); ver(`Para borrar el PIN: ¿cuánto es ${x} × ${y}?`); }
  });
  reto(); ver();
}

/* ---------- Elegir premio ---------- */
function elegir(p) {
  if (E.saldo < META) { sonar([660]); return decir(`Vas en ${E.saldo} de ${META}`); }
  abrir(`<div class="grande">${icono(p.icono, '')}</div><h2>${esc(p.nombre)}</h2>${DIBUJO.adulto.replace('class=""', 'class="adultos"')}<p>Llama a un adulto</p><div class="botones"><button class="b oro" data-d="adulto">Soy un adulto</button><button class="b" data-d="cerrar">Volver</button></div>`, {
    adulto: () => barrera(() => abrir(`<div class="grande">${icono(p.icono, '')}</div><h2>¿Entregar «${esc(p.nombre)}»?</h2><p>Se usan ${META} monedas y ${E.saldo - META === 1 ? 'queda' : 'quedan'} ${E.saldo - META}.</p><div class="botones"><button class="b si" data-d="si">Confirmar</button><button class="b" data-d="cerrar">Todavía no</button></div>`, {
      si: () => {
        if (!canjear(p)) return cerrar();
        ir('inicio'); sonar([784, 988, 1175, 1568]);
        abrir(`<div class="grande">${icono(p.icono, '')}</div><h2>¡A disfrutar!</h2><p>${esc(p.nombre)}</p><div class="botones"><button class="b si" data-d="cerrar">Listo</button></div>`, {}, 'fiesta');
      }
    }))
  });
}

/* ---------- Modo adulto ---------- */
const hora = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' }), dia = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' });
const cuando = ts => { const d = new Date(ts), hoy = new Date(); return (d.toDateString() === hoy.toDateString() ? 'Hoy' : dia.format(d)) + ', ' + hora.format(d); };
let cuantos = 40;
function pintarAdulto() {
  $('saldo-adulto').innerHTML = monedaSvg() + `<span>${E.saldo}</span>`;
  document.querySelectorAll('[data-pestana]').forEach(b => b.setAttribute('aria-selected', b.dataset.pestana === pestana));
  $('panel').setAttribute('aria-labelledby', 'p-' + pestana);
  const falla = guarda ? '' : '<p class="aviso">Este navegador no está guardando los datos. Si cierras la página, el saldo se pierde. Revisa que Safari no esté en navegación privada.</p>';
  $('panel').innerHTML = falla + { monedas: panelMonedas, actividades: panelActividades, premios: panelPremios, ajustes: panelAjustes }[pestana]();
}
function panelMonedas() {
  const pend = E.hist.filter(h => h.t === 'moneda' && !h.ok && !h.des).length, filas = E.hist.slice().reverse();
  return `<h2>Historial</h2><p class="nota">Avisar, intentar o sentarse también cuenta, si así lo acordaron. «Deshacer» es solo para toques accidentales: un accidente nunca quita monedas.</p>
  ${pend ? `<div class="grupo"><button class="b si" data-a="okTodo">Confirmar ${pend === 1 ? 'el toque nuevo' : `los ${pend} toques nuevos`}</button></div>` : ''}
  ${filas.length ? filas.slice(0, cuantos).map(h => {
    const m = h.t === 'moneda', nom = m ? h.nombre : `Premio: ${h.nombre}`;
    return `<div class="fila${h.des ? ' deshecha' : ''}">${m ? mini(h.icono, h.bono ? 'bono' : 'c' + h.color) : icono(h.icono)}<span class="que"><b>${esc(nom)}</b><small>${esc(cuando(h.ts))} · ${h.des ? 'Deshecho' : m ? (h.bono ? 'Bono · ' : '') + '+' + h.n + (h.ok ? ' · Confirmado' : '') : '−' + META}</small></span>
    ${h.des ? '' : `${m && !h.ok ? `<button class="b" data-a="ok" data-id="${h.id}" aria-label="Confirmar ${esc(nom)}">Confirmar</button>` : ''}<button class="b" data-a="deshacer" data-id="${h.id}" aria-label="Deshacer ${esc(nom)}">Deshacer</button>`}</div>`;
  }).join('') + (filas.length > cuantos ? '<div class="grupo"><button class="b" data-a="mas">Ver más</button></div>' : '') : '<p>Todavía no hay monedas.</p>'}`;
}
const mini = (id, clase) => `<span class="mini" style="--c:var(--${clase})">${dibujoAct(id)}</span>`;
function panelActividades() {
  const fila = a => `<div class="fila"><button class="cambia" data-a="dibujo" data-id="${a.id}" aria-label="Cambiar dibujo de ${esc(a.nombre)}">${mini(a.icono, tarjeta(a))}</button>
  <input type="text" id="n-${a.id}" data-actnombre="${a.id}" maxlength="${LARGO}" value="${esc(a.nombre)}" aria-label="Nombre de la actividad" autocomplete="off">
  <label class="llave"><input type="checkbox" role="switch" data-visible="${a.id}" ${a.visible ? 'checked' : ''}>Mostrar</label>
  ${a.id === 'bono' ? `<span class="elige" role="group" aria-label="Monedas del bono">${[2, 3].map(n => `<button class="b" data-a="valor" data-id="${n}" aria-pressed="${a.valor === n}">+${n}</button>`).join('')}</span>` : a.id === 'bano' ? '' : `<button class="b" data-a="quitarAct" data-id="${a.id}" aria-label="Eliminar ${esc(a.nombre)}">Eliminar</button>`}</div>`;
  const bono = E.acts.find(a => a.id === 'bono');
  return `<h2>Actividades</h2><p class="nota">Cada una suma 1 moneda. Se muestran hasta ${MAX_VISIBLES} a la vez, contando el bono.</p>${E.acts.filter(a => a !== bono).map(fila).join('')}
  <div class="grupo"><button class="b si" data-a="nuevaAct">Agregar actividad</button></div>
  <h2>Bono</h2><p class="nota">Algo especial que ustedes escogen. Da monedas extra y es opcional: no hacerlo no quita nada.</p>${fila(bono)}`;
}
function panelPremios() {
  return `<h2>Premios de la familia</h2><p class="nota">Cada premio cuesta ${META} monedas. Los que apagues no se muestran, pero no se borran.</p>
  ${E.premios.map(p => `<div class="fila"><button class="cambia" data-a="icono" data-id="${p.id}" aria-label="Cambiar dibujo de ${esc(p.nombre)}">${icono(p.icono)}</button>
  <input type="text" id="n-${p.id}" data-nombre="${p.id}" maxlength="30" value="${esc(p.nombre)}" aria-label="Nombre del premio" autocomplete="off">
  <label class="llave"><input type="checkbox" role="switch" data-disp="${p.id}" ${p.disponible ? 'checked' : ''}>Disponible</label>
  <button class="b" data-a="quitar" data-id="${p.id}" aria-label="Eliminar ${esc(p.nombre)}">Eliminar</button></div>`).join('')}
  <div class="grupo"><button class="b si" data-a="nuevo">Agregar premio</button></div>`;
}
function panelAjustes() {
  return `<h2>Sonido</h2><label class="llave"><input type="checkbox" role="switch" id="aj-sonido" ${E.sonido ? 'checked' : ''}>Sonido al ganar monedas</label>
  <h2>PIN</h2><p class="nota">${E.pin ? 'El modo adulto pide tu PIN de 4 números.' : 'Sin PIN, el modo adulto pide una multiplicación.'}</p><div class="grupo"><button class="b" data-a="pin">${E.pin ? 'Cambiar PIN' : 'Crear PIN'}</button>${E.pin ? '<button class="b" data-a="sinpin">Quitar PIN</button>' : ''}</div>
  <h2>Copia de seguridad</h2><p class="nota">El saldo vive solo en este navegador. Safari puede borrarlo si pasan 7 días de uso sin abrir el juego, o si borras los datos de sitios web. Guarda una copia de vez en cuando.</p>
  <div class="grupo"><button class="b si" data-a="exportar">Guardar copia</button><button class="b" data-a="copiar">Copiar como texto</button></div>
  <h2>Recuperar una copia</h2><p class="nota">Reemplaza el saldo, las actividades, los premios y el historial de este navegador. El PIN no cambia.</p>
  <div class="grupo"><label class="b archivo"><input type="file" id="archivo" accept=".json,.txt,application/json,text/plain">Elegir archivo</label></div>
  <textarea id="pegar" aria-label="Pegar la copia como texto" placeholder="O pega aquí el texto de la copia"></textarea><div class="grupo"><button class="b" data-a="importar">Recuperar desde el texto</button></div>`;
}
function copia() { const { pin, ...d } = E; return JSON.stringify({ app: 'moneditas', fecha: new Date().toISOString(), ...d }, null, 1); }
const guardador = {
  async archivo(nombre, texto) {
    const u = URL.createObjectURL(new Blob([texto], { type: 'application/json' })), a = document.createElement('a');
    a.href = u; a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
  }
};
function recuperar(texto) {
  let d = null; try { const j = JSON.parse(texto); if (j.app === 'moneditas') d = revisar(j); } catch {}
  if (!d) return decir('Ese texto no es una copia del juego', 3000);
  preguntar('¿Recuperar esta copia?', `El saldo pasa de ${E.saldo} a ${plural(d.saldo)}, con ${d.premios.length} premios, ${d.acts.length} actividades y ${d.hist.length} registros.`, 'Recuperar', () => {
    d.pin = E.pin; E = d; guardar(); pintar(); decir('Copia recuperada');
  });
}
function crearPin() {
  let v = '', primero = null;
  const ver = nota => abrir(`<h2>${primero ? 'Repite el PIN' : 'PIN nuevo'}</h2><p>${esc(nota || '4 números')}</p><div class="visor">${'●'.repeat(v.length) + '○'.repeat(4 - v.length)}</div><div class="teclas">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="b" data-d="n" data-n="${n}">${n}</button>`).join('')}<button class="b" data-d="cerrar" aria-label="Cancelar">✕</button><button class="b" data-d="n" data-n="0">0</button><button class="b" data-d="borra" aria-label="Borrar">⌫</button></div>`, {
    n: b => {
      v += b.dataset.n; if (v.length < 4) return ver();
      if (!primero) { primero = v; v = ''; return ver(); }
      if (v !== primero) { primero = null; v = ''; return ver('No coinciden. Empieza de nuevo'); }
      E.pin = v; guardar(); cerrar(); pintar(); decir('PIN guardado');
    }, borra: () => { v = v.slice(0, -1); ver(); }
  }); ver();
}
const ADULTO = {
  ok: id => { const h = E.hist.find(x => x.id === id); if (h) h.ok = true; guardar(); pintar(); },
  okTodo: () => { E.hist.forEach(h => { if (h.t === 'moneda' && !h.des) h.ok = true; }); guardar(); pintar(); },
  deshacer: id => { const m = deshacer(id); pintar(); decir(m || 'Deshecho', m ? 3500 : 1500); },
  mas: () => { cuantos += 60; pintar(); },
  nuevo: () => { const p = { id: nuevoId(), nombre: 'Premio nuevo', icono: 'estrella', disponible: true }; if (E.premios.length >= 60) return decir('Ya hay 60 premios'); E.premios.push(p); guardar(); pintar(); const i = $('n-' + p.id); i.focus(); i.select(); },
  quitar: id => { const p = E.premios.find(x => x.id === id); preguntar(`¿Eliminar «${p.nombre}»?`, 'Los canjes anteriores siguen en el historial.', 'Eliminar', () => { E.premios = E.premios.filter(x => x.id !== id); guardar(); pintar(); }); },
  nuevaAct: () => {
    if (E.acts.length >= MAX_ACTS) return decir('Ya hay muchas. Elimina alguna primero', 3000);
    const cabe = E.acts.filter(a => a.visible).length < MAX_VISIBLES, a = { id: nuevoId(), nombre: 'Actividad nueva', icono: 'casa', color: 1 + E.acts.length % (COLORES - 1), visible: cabe, valor: 1 };
    E.acts.splice(-1, 0, a); guardar(); pintar(); const i = $('n-' + a.id); i.focus(); i.select(); if (!cabe) decir('Quedó oculta: ya se muestran 8', 3000);
  },
  quitarAct: id => { const a = E.acts.find(x => x.id === id); preguntar(`¿Eliminar «${a.nombre}»?`, 'Las monedas ya ganadas no cambian.', 'Eliminar', () => { E.acts = E.acts.filter(x => x.id !== id); guardar(); pintar(); }); },
  valor: n => { E.acts.find(a => a.id === 'bono').valor = +n; guardar(); pintar(); },
  dibujo: id => { const a = E.acts.find(x => x.id === id); abrir(`<h2>Elige un dibujo</h2><div class="iconos">${Object.entries(DIBUJOS_ACT).map(([k, [n]]) => `<button data-d="pon" data-k="${k}" aria-pressed="${k === a.icono}">${mini(k, tarjeta(a))}${n}</button>`).join('')}</div><div class="botones"><button class="b" data-d="cerrar">Cancelar</button></div>`, { pon: b => { a.icono = b.dataset.k; guardar(); cerrar(); pintar(); } }); },
  icono: id => { const p = E.premios.find(x => x.id === id); abrir(`<h2>Elige un dibujo</h2><div class="iconos">${Object.entries(ICONOS).map(([k, [n]]) => `<button data-d="pon" data-k="${k}" aria-pressed="${k === p.icono}">${icono(k)}${n}</button>`).join('')}</div><div class="botones"><button class="b" data-d="cerrar">Cancelar</button></div>`, { pon: b => { p.icono = b.dataset.k; guardar(); cerrar(); pintar(); } }); },
  pin: crearPin,
  sinpin: () => preguntar('¿Quitar el PIN?', 'El modo adulto pedirá una multiplicación.', 'Quitar', () => { E.pin = null; guardar(); pintar(); }),
  exportar: async () => { const d = new Date(), z = n => String(n).padStart(2, '0'); try { await guardador.archivo(`moneditas-copia-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.json`, copia()); } catch { decir('No se pudo guardar. Usa «Copiar como texto»', 3500); } },
  copiar: async () => { const t = copia(); try { await navigator.clipboard.writeText(t); decir('Copia lista para pegar'); } catch { const p = $('pegar'); p.value = t; p.focus(); p.select(); decir('Copia el texto seleccionado', 3500); } },
  importar: () => recuperar($('pegar').value)
};

/* ---------- Eventos ---------- */
$('acciones').onclick = e => { const b = e.target.closest('[data-accion]'); if (b) tocar(b); };
document.querySelector('.d-regalo').innerHTML = DIBUJO.regalo; document.querySelector('.d-volver').innerHTML = DIBUJO.volver;
$('ir-adulto').innerHTML = DIBUJO.candado;
$('ver-premios').onclick = () => { if (!ocupado) ir('premios'); };
$('ir-adulto').onclick = () => { if (!ocupado) barrera(() => { pestana = 'monedas'; cuantos = 40; ir('adulto'); }); };
$('sonido').onclick = () => { E.sonido = !E.sonido; guardar(); sonar([988]); if (!ocupado) pintar(); };
document.querySelectorAll('[data-ir]').forEach(b => { b.onclick = () => ir(b.dataset.ir); });
$('lista-premios').onclick = e => { const b = e.target.closest('[data-premio]'), p = b && E.premios.find(x => x.id === b.dataset.premio); if (p) elegir(p); };
document.querySelectorAll('[data-pestana]').forEach(b => { b.onclick = () => { pestana = b.dataset.pestana; pintar(); $('panel').scrollTop = 0; }; });
$('panel').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ADULTO[b.dataset.a](b.dataset.id); });
// El nombre se guarda mientras se escribe, por si salen sin cerrar el teclado.
$('panel').addEventListener('input', e => { const p = E.premios.find(x => x.id === e.target.dataset.nombre); if (p) { p.nombre = e.target.value.trim().slice(0, 30) || 'Premio'; guardar(); }
  const a = E.acts.find(x => x.id === e.target.dataset.actnombre); if (a) { a.nombre = e.target.value.trim().slice(0, LARGO) || 'Actividad'; guardar(); } });
$('panel').addEventListener('change', async e => {
  const t = e.target, p = E.premios.find(x => x.id === (t.dataset.nombre || t.dataset.disp));
  if (t.id === 'aj-sonido') { E.sonido = t.checked; guardar(); }
  else if (t.id === 'archivo') { const f = t.files[0]; t.value = ''; if (f) recuperar(f.size < 2e6 ? await f.text() : ''); }
  else if (t.dataset.visible) {
    if (t.checked && E.acts.filter(a => a.visible).length >= MAX_VISIBLES) { t.checked = false; return decir('Ya se muestran 8. Oculta una primero', 3000); }
    E.acts.find(a => a.id === t.dataset.visible).visible = t.checked; guardar();
  } else if (t.dataset.actnombre) t.value = E.acts.find(a => a.id === t.dataset.actnombre).nombre;
  else if (p && t.dataset.disp) { p.disponible = t.checked; guardar(); }
  else if (p) { p.nombre = t.value.trim().slice(0, 30) || 'Premio'; t.value = p.nombre; guardar(); }
});
ir('inicio');
