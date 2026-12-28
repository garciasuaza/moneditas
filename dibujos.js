// Dibujos del juego, en SVG propio. No se carga ninguna imagen de fuera.
const ICONOS = {
  parque: ['Parque', '<rect x="28" y="36" width="8" height="22" rx="2" fill="#8a4a24"/><circle cx="32" cy="22" r="17" fill="#2f9e44"/><circle cx="19" cy="31" r="11" fill="#37b24d"/><circle cx="45" cy="31" r="11" fill="#2b8a3e"/><path d="M8 58h48" stroke="#2b8a3e" stroke-width="5" stroke-linecap="round"/>'],
  juego: ['Juego de mesa', '<rect x="6" y="24" width="32" height="32" rx="8" fill="#e8365d"/><g fill="#fff"><circle cx="15" cy="33" r="3.4"/><circle cx="29" cy="33" r="3.4"/><circle cx="22" cy="40" r="3.4"/><circle cx="15" cy="47" r="3.4"/><circle cx="29" cy="47" r="3.4"/></g><g transform="rotate(16 45 22)"><rect x="31" y="8" width="27" height="27" rx="7" fill="#2456c9"/><g fill="#fff"><circle cx="39" cy="16" r="3"/><circle cx="50" cy="27" r="3"/></g></g>'],
  helado: ['Helado', '<path d="M19 34h26L32 61z" fill="#d98a3d"/><path d="M24 34l12 18M40 34L28 52" stroke="#a85f1c" stroke-width="2"/><circle cx="23" cy="27" r="11" fill="#ff8fb0"/><circle cx="41" cy="27" r="11" fill="#fff3d6"/><circle cx="32" cy="16" r="12" fill="#7a4a2b"/><circle cx="35" cy="5" r="4" fill="#d91e3f"/>'],
  cuento: ['Cuento', '<path d="M32 16C24 9 14 9 5 12v40c9-3 19-3 27 4 8-7 18-7 27-4V12c-9-3-19-3-27 4z" fill="#2456c9"/><path d="M32 19c-6-5-14-6-22-4v32c8-2 16-1 22 4 6-5 14-6 22-4V15c-8-2-16-1-22 4z" fill="#fff"/><path d="M32 19v32" stroke="#2456c9" stroke-width="3"/><path d="M44 23l2.200 4.500 5 .7-3.600 3.500.9 5L44 34.300l-4.500 2.400.9-5-3.600-3.500 5-.7z" fill="#ffc329"/><path d="M15 25h11M15 32h11M15 39h8" stroke="#8a93b5" stroke-width="2.600" stroke-linecap="round"/>'],
  balon: ['Balón', '<circle cx="32" cy="32" r="26" fill="#fff" stroke="#2a1a4a" stroke-width="3"/><path d="M32 21l10.500 7.600-4 12.300h-13l-4-12.300z" fill="#2a1a4a"/><path d="M32 21V7M42.500 28.600L56 24M38.500 40.900L47 52M25.500 40.900L17 52M21.500 28.600L8 24" stroke="#2a1a4a" stroke-width="3"/>'],
  pelicula: ['Película', '<path d="M14 26h36l-5 34H19z" fill="#fff"/><path d="M14 26h8l2 34h-5zM29 26h7l-1 34h-5zM43 26h7l-5 34h-5z" fill="#d91e3f"/><g fill="#ffd45e" stroke="#d99a16" stroke-width="1.500"><circle cx="19" cy="21" r="7"/><circle cx="32" cy="22" r="7"/><circle cx="45" cy="21" r="7"/><circle cx="26" cy="12" r="7"/><circle cx="39" cy="12" r="7"/></g>'],
  bici: ['Bicicleta', '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="42" r="12" stroke="#2a1a4a" stroke-width="4"/><circle cx="49" cy="42" r="12" stroke="#2a1a4a" stroke-width="4"/><path d="M15 42l10-19h16l8 19M25 23l7 19h-17M32 42l10-19" stroke="#e8365d" stroke-width="4"/><path d="M39 14h6l-3 9M20 21h9" stroke="#2a1a4a" stroke-width="4"/></g>'],
  pintura: ['Pintar', '<path d="M32 7C16 7 5 18 5 32s11 25 25 25c5 0 6-4 4-7-3-5 0-9 6-9h8c7 0 11-5 11-12C59 16 47 7 32 7z" fill="#e3b06d"/><circle cx="19" cy="25" r="5" fill="#e8365d"/><circle cx="32" cy="17" r="5" fill="#ffc329"/><circle cx="46" cy="24" r="5" fill="#2456c9"/><circle cx="17" cy="39" r="5" fill="#2f9e44"/>'],
  musica: ['Música', '<path d="M22 46V14l30-7v32" fill="none" stroke="#7b2cbf" stroke-width="6" stroke-linejoin="round"/><ellipse cx="15" cy="47" rx="10" ry="8" fill="#7b2cbf"/><ellipse cx="45" cy="40" rx="10" ry="8" fill="#7b2cbf"/>'],
  cocina: ['Cocinar', '<path d="M17 34C6 33 5 17 17 17c3-11 27-11 30 0 12 0 11 16 0 17v14H17z" fill="#fff" stroke="#2a1a4a" stroke-width="3" stroke-linejoin="round"/><rect x="17" y="46" width="30" height="11" rx="3" fill="#e8365d"/><path d="M26 28v10M38 28v10" stroke="#a9a3bd" stroke-width="3" stroke-linecap="round"/>'],
  piscina: ['Piscina', '<circle cx="32" cy="27" r="16" fill="none" stroke="#fff" stroke-width="13"/><circle cx="32" cy="27" r="16" fill="none" stroke="#e8365d" stroke-width="13" stroke-dasharray="12.570 12.570"/><path d="M3 48c5-5 9-5 14.500 0s9.500 5 14.500 0 9.500-5 14.500 0 9.500 5 14.500 0v14H3z" fill="#1c8fb0"/>'],
  bloques: ['Bloques', '<rect x="5" y="34" width="26" height="24" rx="4" fill="#2456c9"/><rect x="33" y="34" width="26" height="24" rx="4" fill="#2f9e44"/><path d="M18 32L32 8l14 24z" fill="#ffc329" stroke="#ffc329" stroke-width="4" stroke-linejoin="round"/><circle cx="18" cy="46" r="6" fill="#fff"/><rect x="40" y="40" width="12" height="12" rx="2" fill="#fff"/>'],
  campamento: ['Acampar', '<path d="M32 9L4 56h56z" fill="#e8622c"/><path d="M32 9L20 56h24z" fill="#ffc329"/><path d="M32 26l-8 30h16z" fill="#2a1a4a"/><path d="M27 5l5 6 5-6" fill="none" stroke="#8a4a24" stroke-width="4" stroke-linecap="round"/>'],
  estrella: ['Sorpresa', '<path d="M32 4l8.500 17.600 19.300 2.700-14 13.500 3.400 19.200L32 47.900 14.800 57l3.400-19.200-14-13.500 19.300-2.700z" fill="#ffc329" stroke="#c77f00" stroke-width="3" stroke-linejoin="round"/>']
};
const svg = (caja, dentro, clase = '') => `<svg class="${clase}" viewBox="${caja}" aria-hidden="true" focusable="false">${dentro}</svg>`;
const icono = (id, clase = 'ico') => svg('0 0 64 64', (ICONOS[id] || ICONOS.estrella)[1], clase);

const ESTRELLA = 'M0-20l6 12.400 13.600 1.900-9.900 9.500 2.400 13.500L0 10.900l-12.100 6.400 2.400-13.500-9.900-9.500L-6-7.600z';
const MONEDA = `<circle r="40" fill="#b86e00"/><circle r="40" cy="-3" fill="#ffc329"/><circle r="31" cy="-3" fill="#ffd75e" stroke="#e09a00" stroke-width="3"/><path d="${ESTRELLA}" transform="translate(0 -3)" fill="#d98a00"/><path d="M-27-19a33 33 0 0 1 15-13" fill="none" stroke="#fff6d0" stroke-width="6" stroke-linecap="round"/>`;
const monedaSvg = (clase = 'ico') => svg('-43 -45 86 88', MONEDA, clase);

// Dibujos de las actividades: claros, para verse bien sobre las tarjetas de color.
const DIBUJOS_ACT = {
  bano: ['Baño', `<ellipse cx="102" cy="180" rx="72" ry="11" fill="#000" opacity=".14"/>
    <rect x="52" y="22" width="96" height="66" rx="12" fill="#e4ecfb"/><rect x="46" y="14" width="108" height="20" rx="9" fill="#fff"/><rect x="118" y="46" width="20" height="9" rx="4.500" fill="#ffc329"/>
    <path d="M76 128h48l8 50H68z" fill="#d3def5"/><path d="M36 100h128c0 32-26 50-64 50s-64-18-64-50z" fill="#fff"/><ellipse cx="100" cy="100" rx="68" ry="20" fill="#fff" stroke="#b9c9ec" stroke-width="4"/><ellipse cx="100" cy="101" rx="45" ry="11" fill="#7fd0ea"/>
    <g transform="translate(172 60)"><rect x="-14" y="-22" width="34" height="38" rx="6" fill="#fff"/><path d="M-14-10v48l8-5 8 5V-10z" fill="#e4ecfb"/><ellipse cx="3" cy="-22" rx="17" ry="7" fill="#fff" stroke="#b9c9ec" stroke-width="3"/><ellipse cx="3" cy="-22" rx="5" ry="2.500" fill="#8a4a24"/></g>
    <path d="${ESTRELLA}" transform="translate(30 50) scale(.85)" fill="#ffc329"/>`],
  juguetes: ['Juguetes', `<circle cx="66" cy="66" r="30" fill="#ff8fb0"/><path d="M40 52c18 8 36 8 52 0M66 36c-10 18-10 42 0 60" stroke="#fff" stroke-width="6" fill="none"/><g transform="rotate(12 130 62)"><rect x="104" y="34" width="52" height="56" rx="8" fill="#9fe0f2"/><path d="${ESTRELLA}" transform="translate(130 62)" fill="#fff"/></g><path d="M24 90h152l-13 82a10 10 0 0 1-10 8H47a10 10 0 0 1-10-8z" fill="#ffc329"/><rect x="16" y="82" width="168" height="24" rx="10" fill="#ffd75e"/><rect x="76" y="124" width="48" height="16" rx="8" fill="#b86e00"/>`],
  limpiar: ['Limpiar', `<g transform="rotate(20 100 100)"><rect x="94" y="8" width="13" height="104" rx="6" fill="#e3b06d"/><rect x="66" y="106" width="68" height="22" rx="8" fill="#fff"/><path d="M66 126h68l14 60H52z" fill="#ffc329"/><path d="M80 134l-8 46M100 134v46M120 134l8 46" stroke="#b86e00" stroke-width="5" stroke-linecap="round"/></g><g fill="#9fe0f2" stroke="#fff" stroke-width="4"><circle cx="152" cy="150" r="17"/><circle cx="176" cy="118" r="10"/><circle cx="40" cy="66" r="13"/></g>`],
  mesa: ['Poner la mesa', `<circle cx="100" cy="102" r="56" fill="#fff"/><circle cx="100" cy="102" r="36" fill="#dbe9fb"/><path d="M18 40v28a13 13 0 0 0 26 0V40M31 40v124" stroke="#ffd75e" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="172" cy="62" rx="15" ry="23" fill="#ffd75e"/><path d="M172 84v80" stroke="#ffd75e" stroke-width="10" stroke-linecap="round"/><path d="${ESTRELLA}" transform="translate(100 102)" fill="#ffc329"/>`],
  ropa: ['Ropa', `<path d="M70 28c10 18 50 18 60 0l52 30-20 42-22-10v82H60V90l-22 10-20-42z" fill="#9fe0f2" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="${ESTRELLA}" transform="translate(100 112) scale(1.500)" fill="#ffc329"/>`],
  cama: ['Tender la cama', `<rect x="14" y="44" width="16" height="130" rx="7" fill="#e3b06d"/><rect x="170" y="92" width="16" height="82" rx="7" fill="#e3b06d"/><rect x="22" y="118" width="156" height="38" rx="8" fill="#fff"/><rect x="34" y="88" width="50" height="34" rx="13" fill="#dbe9fb"/><path d="M80 100h76a18 18 0 0 1 18 18v30H80z" fill="#ff8fb0"/><path d="${ESTRELLA}" transform="translate(128 124) scale(.900)" fill="#fff"/>`],
  plantas: ['Plantas', `<path d="M100 122V62" stroke="#7ed87f" stroke-width="10"/><path d="M100 84C62 88 44 66 42 40c34-2 56 14 58 44zM100 70c2-34 22-50 58-50 0 32-20 52-58 50z" fill="#7ed87f"/><path d="M54 124h92l-12 56H66z" fill="#ffc329"/><rect x="46" y="112" width="108" height="22" rx="8" fill="#ffd75e"/><path d="M166 84c12 16 16 22 16 30a16 16 0 0 1-32 0c0-8 4-14 16-30z" fill="#9fe0f2"/>`],
  mascota: ['Mascota', `<g fill="#fff3d6"><ellipse cx="54" cy="66" rx="17" ry="23" transform="rotate(-20 54 66)"/><ellipse cx="84" cy="42" rx="17" ry="24"/><ellipse cx="118" cy="42" rx="17" ry="24"/><ellipse cx="148" cy="66" rx="17" ry="23" transform="rotate(20 148 66)"/><path d="M101 78c30 0 48 32 42 48-6 18-26 8-42 8s-36 10-42-8c-6-16 12-48 42-48z"/></g><path d="M44 148h112l14 34H30z" fill="#ffc329"/>`],
  dientes: ['Dientes', `<g transform="rotate(-28 100 100)"><rect x="12" y="98" width="176" height="20" rx="10" fill="#9fe0f2"/><path d="M130 98V70h8v28M144 98V70h8v28M158 98V70h8v28M172 98V74h8v24" fill="#fff" stroke="#fff" stroke-width="5"/><path d="M126 68c4-20 26-8 32-18 8-10 28 0 26 18z" fill="#ff8fb0"/></g><path d="${ESTRELLA}" transform="translate(54 58)" fill="#ffc329"/>`],
  manos: ['Lavar manos', `<rect x="62" y="76" width="76" height="104" rx="18" fill="#fff"/><rect x="62" y="108" width="76" height="40" fill="#9fe0f2"/><path d="M88 76V54h24v22M100 54V34H66v12" stroke="#ffd75e" stroke-width="13" fill="none" stroke-linejoin="round"/><g fill="#dbe9fb" stroke="#fff" stroke-width="4"><circle cx="160" cy="62" r="17"/><circle cx="40" cy="96" r="13"/><circle cx="172" cy="104" r="10"/><circle cx="34" cy="60" r="8"/></g>`],
  mochila: ['Mochila', `<path d="M74 46c0-34 52-34 52 0" stroke="#ffd75e" stroke-width="12" fill="none"/><rect x="42" y="42" width="116" height="138" rx="36" fill="#ff8fb0"/><rect x="60" y="108" width="80" height="56" rx="14" fill="#fff"/><path d="M60 126h80" stroke="#ffc329" stroke-width="8"/><path d="${ESTRELLA}" transform="translate(100 78)" fill="#ffd75e"/>`],
  ayudar: ['Ayudar a alguien', `<path d="M100 172C18 120 22 48 64 48c20 0 30 14 36 28 6-14 16-28 36-28 42 0 46 72-36 124z" fill="#ff8fb0" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="${ESTRELLA}" transform="translate(100 104) scale(1.700)" fill="#ffd75e"/>`],
  casa: ['Casa', `<ellipse cx="98" cy="182" rx="84" ry="10" fill="#000" opacity=".14"/>
    <rect x="34" y="84" width="104" height="94" rx="8" fill="#fff3d6"/><rect x="110" y="36" width="18" height="34" fill="#8a4a24"/><path d="M20 94L86 30l66 64z" fill="#ffc329" stroke="#ffc329" stroke-width="12" stroke-linejoin="round"/>
    <path d="M86 160c-38-24-32-50-16-50 9 0 14 6 16 12 2-6 7-12 16-12 16 0 22 26-16 50z" fill="#e8365d"/>
    <g transform="rotate(14 160 110)"><rect x="156" y="42" width="9" height="88" rx="4" fill="#8a4a24"/><rect x="143" y="122" width="35" height="14" rx="5" fill="#2456c9"/><path d="M143 134h35l8 42h-51z" fill="#f2b33d"/><path d="M152 140l-4 34M161 140v34M170 140l4 34" stroke="#b8791a" stroke-width="3" stroke-linecap="round"/></g>`]
};
const dibujoAct = (id, clase = '') => svg('0 0 200 200', (DIBUJOS_ACT[id] || DIBUJOS_ACT.ayudar)[1], clase);

const DIBUJO = {
  candado: svg('0 0 64 64', '<path d="M20 30V20a12 12 0 0 1 24 0v10" fill="none" stroke="currentColor" stroke-width="6"/><rect x="11" y="28" width="42" height="30" rx="8" fill="currentColor"/><circle cx="32" cy="42" r="5" fill="var(--hueco)"/>', 'ico'),
  sonidoSi: svg('0 0 64 64', '<path d="M8 25h11l15-13v40L19 39H8z" fill="currentColor"/><path d="M42 23c5 5 5 13 0 18M49 15c10 9 10 25 0 34" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>', 'ico'),
  sonidoNo: svg('0 0 64 64', '<path d="M8 25h11l15-13v40L19 39H8z" fill="currentColor"/><path d="M43 24l15 16M58 24L43 40" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>', 'ico'),
  volver: svg('0 0 64 64', '<path d="M38 12L18 32l20 20" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>', 'ico'),
  regalo: svg('0 0 64 64', '<rect x="9" y="28" width="46" height="30" rx="4" fill="#e8365d"/><rect x="5" y="19" width="54" height="13" rx="4" fill="#ff5f82"/><rect x="27" y="19" width="10" height="39" fill="#ffc329"/><path d="M32 19C20 18 16 5 25 5c6 0 7 9 7 14 0-5 1-14 7-14 9 0 5 13-7 14z" fill="none" stroke="#ffc329" stroke-width="5"/>', 'ico'),
  adulto: svg('0 0 200 120', '<circle cx="78" cy="34" r="24" fill="#f0b98d"/><path d="M52 34c-2-34 54-34 52 0-8-12-40-14-52 0z" fill="#5c2212"/><path d="M36 118c0-38 16-56 42-56s42 18 42 56z" fill="#2456c9"/><circle cx="140" cy="66" r="17" fill="#f0b98d"/><path d="M122 64c0-24 36-24 36 0-8-8-26-8-36 0z" fill="#8a4a24"/><path d="M112 118c0-22 10-34 28-34s28 12 28 34z" fill="#ffc329"/>')
};

// Cofre con diez espacios. Lo que pase de 10 se ve asomado arriba.
function cofre(saldo) {
  const xs = [124, 222, 320, 418, 516], ys = [337, 440];
  let huecos = '';
  for (let i = 0; i < 10; i++) {
    huecos += `<g transform="translate(${xs[i % 5]} ${ys[i / 5 | 0]})" class="hueco${i < saldo ? ' lleno' : ''}" data-i="${i}"><circle r="43" fill="#4a1a10" stroke="#d9925f" stroke-width="3" stroke-dasharray="${i < saldo ? 'none' : '9 8'}"/>${i < saldo ? `<g class="moneda">${MONEDA}</g>` : ''}</g>`;
  }
  const extra = Math.max(0, saldo - 10), asoma = Math.min(extra, 5);
  const px = [130, 510, 192, 448, 161];
  let arriba = '';
  for (let i = 0; i < asoma; i++) arriba += `<g transform="translate(${px[i]} ${i === 4 ? 172 : 226})"><g class="moneda">${MONEDA}</g></g>`;
  return `<svg class="cofre" viewBox="0 0 640 545" role="img" aria-label="Cofre con ${saldo} ${saldo === 1 ? 'moneda' : 'monedas'}. ${Math.min(saldo, 10)} de 10 espacios llenos.">
    <ellipse cx="320" cy="522" rx="300" ry="20" fill="#7a4b12" opacity=".28"/>
    <path d="M52 260V150Q52 26 176 26H464Q588 26 588 150V260Z" fill="#a8462a"/><path d="M88 260V154Q88 60 180 60H460Q552 60 552 154V260Z" fill="#3b1420"/>
    <path d="M52 178h36M552 178h36" stroke="#ffc329" stroke-width="16"/><path d="M176 26v34M464 26v34" stroke="#ffc329" stroke-width="26"/>
    <text x="320" y="176" text-anchor="middle" class="num">${saldo}</text><text x="320" y="216" text-anchor="middle" class="numt">${saldo === 1 ? 'moneda' : 'monedas'}</text>
    ${arriba}
    <rect x="36" y="250" width="568" height="268" rx="26" fill="#a8462a"/><path d="M36 389h568" stroke="#7d2f1a" stroke-width="5"/><path d="M36 492h568" stroke="#7d2f1a" stroke-width="0"/>
    <path d="M36 276a26 26 0 0 1 26-26h2v268h-2a26 26 0 0 1-26-26zM604 276a26 26 0 0 0-26-26h-2v268h2a26 26 0 0 0 26-26z" fill="#ffc329"/>
    <rect x="22" y="240" width="596" height="34" rx="14" fill="#ffc329"/><rect x="22" y="262" width="596" height="12" rx="6" fill="#dd9a10"/>
    <rect x="294" y="232" width="52" height="50" rx="12" fill="#ffd75e" stroke="#c77f00" stroke-width="4"/><circle cx="320" cy="252" r="7" fill="#5c2212"/><path d="M317 254h6l3 16h-12z" fill="#5c2212"/>
    ${huecos}</svg>`;
}
