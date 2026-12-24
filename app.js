// Mi visión: vision board + carta mandala (1 meta, 8 áreas, 64 acciones).
// Todo se guarda en el celular (IndexedDB); no hay servidor ni cuentas.
const $ = id => document.getElementById(id);
const COLORES = ['#1f7a5c', '#b23a48', '#8a5a00', '#2660a4', '#6b4aa0', '#0f7480', '#a8481c', '#4d6b1f'];
const NOMBRES = ['Salud', 'Familia', 'Dinero', 'Trabajo', 'Aprender', 'Viajes', 'Hogar', 'Paz interior'];
const nuevaAccion = () => ({ texto: '', hecha: false });
const inicial = () => ({
  version: 1,
  meta: { texto: '', foto: '' },
  areas: NOMBRES.map(texto => ({ texto, foto: '', acciones: Array.from({ length: 8 }, nuevaAccion) })),
});

let datos = inicial();
let vista = 'tablero';
let area = null; // índice del área abierta

// Acepta solo lo que la app conoce; sirve para lo guardado y para copias importadas.
function normalizar(x) {
  if (!x || typeof x !== 'object' || !x.meta || !Array.isArray(x.areas) || x.areas.length !== 8) return null;
  const texto = t => (typeof t === 'string' ? t.slice(0, 90) : '');
  const foto = f => (typeof f === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(f) ? f : '');
  return {
    version: 1,
    meta: { texto: texto(x.meta.texto), foto: foto(x.meta.foto) },
    areas: x.areas.map(a => ({
      texto: texto(a?.texto), foto: foto(a?.foto),
      acciones: Array.from({ length: 8 }, (_, i) => ({ texto: texto(a?.acciones?.[i]?.texto), hecha: a?.acciones?.[i]?.hecha === true })),
    })),
  };
}

// ---------- Guardado ----------
const base = new Promise((ok, mal) => {
  const r = indexedDB.open('mi-vision', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => mal(r.error);
});
async function leer() {
  const db = await base;
  return new Promise((ok, mal) => {
    const r = db.transaction('kv').objectStore('kv').get('datos');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => mal(r.error);
  });
}
async function escribir(valor) {
  const db = await base;
  return new Promise((ok, mal) => {
    const t = db.transaction('kv', 'readwrite');
    t.objectStore('kv').put(valor, 'datos');
    t.oncomplete = ok;
    t.onerror = t.onabort = () => mal(t.error);
  });
}
// Guarda primero y muestra después, para no enseñar algo que no quedó guardado.
async function cambiar(fn) {
  const copia = structuredClone(datos);
  fn(copia);
  try { await escribir(copia); } catch {
    avisar('No se pudo guardar. Revisa si el celular tiene espacio.');
    return false;
  }
  datos = copia;
  pintar();
  return true;
}

let reloj;
function avisar(t) {
  $('aviso').textContent = t;
  clearTimeout(reloj);
  reloj = setTimeout(() => { $('aviso').textContent = ''; }, 4000);
}

// ---------- Pantallas ----------
function crear(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto != null) e.textContent = texto;
  return e;
}
const nombreArea = i => datos.areas[i].texto || `Área ${i + 1}`;
const cuenta = a => [a.acciones.filter(x => x.texto && x.hecha).length, a.acciones.filter(x => x.texto).length];
// Posición 4 = centro; las demás son las 8 de alrededor.
const alrededor = p => (p < 4 ? p : p - 1);

function celda(clase, texto, foto, alTocar) {
  const c = crear('div', 'celda ' + clase);
  if (foto) {
    c.classList.add('conFoto');
    const img = crear('img'); img.src = foto; img.alt = ''; c.append(img);
  }
  const b = crear('button', 'toda');
  b.append(crear('span', '', texto));
  b.onclick = alTocar;
  c.append(b);
  return c;
}

function pintarTablero() {
  const g = crear('div', 'nueve');
  for (let p = 0; p < 9; p++) {
    if (p === 4) {
      g.append(celda('meta', datos.meta.texto || 'Escribe tu gran meta', datos.meta.foto, () => editar({ tipo: 'meta' })));
      continue;
    }
    const i = alrededor(p), a = datos.areas[i], [h, t] = cuenta(a);
    const c = celda('area', nombreArea(i), a.foto, () => abrir(i));
    c.style.setProperty('--c', COLORES[i]);
    if (t) c.append(crear('span', 'cuenta', `${h}/${t}`));
    g.append(c);
  }
  return g;
}

function pintarArea() {
  const a = datos.areas[area], g = crear('div', 'nueve');
  g.style.setProperty('--c', COLORES[area]);
  for (let p = 0; p < 9; p++) {
    if (p === 4) {
      g.append(celda('area', nombreArea(area), a.foto, () => editar({ tipo: 'area', i: area })));
      continue;
    }
    const j = alrededor(p), x = a.acciones[j], i = area;
    const c = celda('accion' + (x.texto ? (x.hecha ? ' hecha' : '') : ' vacia'), x.texto || 'Agregar acción', '', () => editar({ tipo: 'accion', i, j }));
    if (x.texto) {
      const k = crear('button', 'check');
      k.setAttribute('aria-label', 'Cumplida: ' + x.texto);
      k.setAttribute('aria-pressed', x.hecha);
      k.append(crear('i', '', x.hecha ? '✓' : ''));
      k.onclick = () => cambiar(d => { const y = d.areas[i].acciones[j]; y.hecha = !y.hecha; });
      c.append(k);
    }
    g.append(c);
  }
  return g;
}

function pintarMapa() {
  const g = crear('div', 'mapa');
  for (let b = 0; b < 9; b++) {
    const centro = b === 4, i = alrededor(b);
    const q = crear('button', 'bloque');
    q.setAttribute('aria-label', centro ? 'Editar gran meta' : 'Abrir ' + nombreArea(i));
    q.onclick = () => (centro ? editar({ tipo: 'meta' }) : abrir(i));
    if (!centro) q.style.setProperty('--c', COLORES[i]);
    for (let p = 0; p < 9; p++) {
      const j = alrededor(p);
      let s;
      if (centro) {
        s = p === 4 ? crear('span', 'nucleo meta', datos.meta.texto || 'Gran meta') : crear('span', 'nucleo', nombreArea(j));
        if (p !== 4) s.style.setProperty('--c', COLORES[j]);
      } else if (p === 4) s = crear('span', 'nucleo', nombreArea(i));
      else {
        const x = datos.areas[i].acciones[j];
        s = crear('span', x.texto && x.hecha ? 'hecha' : '', x.texto);
      }
      q.append(s);
    }
    g.append(q);
  }
  return g;
}

function pintar() {
  const dentro = area !== null;
  $('atras').hidden = $('vecinas').hidden = !dentro;
  $('pestanas').hidden = dentro;
  $('titulo').textContent = dentro ? nombreArea(area) : 'Mi visión';
  const suma = (dentro ? [datos.areas[area]] : datos.areas).map(cuenta).reduce((s, x) => [s[0] + x[0], s[1] + x[1]], [0, 0]);
  $('avance').textContent = suma[1] ? `${suma[0]} de ${suma[1]} cumplidas` : '';
  $('vista').replaceChildren(dentro ? pintarArea() : vista === 'mapa' ? pintarMapa() : pintarTablero());
  document.querySelectorAll('#pestanas button').forEach(b => b.toggleAttribute('aria-current', b.dataset.v === vista));
  if (dentro) {
    $('previa').textContent = '← ' + nombreArea((area + 7) % 8);
    $('siguiente').textContent = nombreArea((area + 1) % 8) + ' →';
  }
}

// El botón "atrás" del celular vuelve al tablero en lugar de cerrar la app.
function abrir(i) { history.pushState({ area: i }, ''); area = i; pintar(); }
function mover(n) { area = (area + n) % 8; history.replaceState({ area }, ''); pintar(); }
addEventListener('popstate', e => {
  if ($('editor').open) $('editor').close();
  area = e.state?.area ?? null;
  pintar();
});
$('atras').onclick = () => history.back();
$('previa').onclick = () => mover(7);
$('siguiente').onclick = () => mover(1);
document.querySelectorAll('#pestanas button').forEach(b => { b.onclick = () => { vista = b.dataset.v; pintar(); }; });

// ---------- Editor ----------
let editando = null, fotoNueva = '';
const objetivo = (d, e) => (e.tipo === 'meta' ? d.meta : e.tipo === 'area' ? d.areas[e.i] : d.areas[e.i].acciones[e.j]);

function mostrarFoto() {
  $('edVista').hidden = $('edQuitar').hidden = !fotoNueva;
  if (fotoNueva) $('edVista').src = fotoNueva; else $('edVista').removeAttribute('src');
}
function editar(e) {
  editando = e;
  const x = objetivo(datos, e), esAccion = e.tipo === 'accion';
  $('edTitulo').textContent = { meta: 'Tu gran meta', area: 'Área de tu vida', accion: 'Acción para ' + (esAccion ? nombreArea(e.i) : '') }[e.tipo];
  $('edEtiqueta').textContent = { meta: '¿Qué quieres lograr?', area: 'Nombre del área', accion: '¿Qué vas a hacer?' }[e.tipo];
  $('edTexto').value = x.texto;
  $('edFoto').hidden = esAccion;
  $('edHechaFila').hidden = !esAccion;
  $('edHecha').checked = !!x.hecha;
  fotoNueva = x.foto || '';
  mostrarFoto();
  $('editor').showModal();
}
$('edArchivo').onchange = async ev => {
  const f = ev.target.files[0], para = editando;
  ev.target.value = '';
  if (!f) return;
  $('edGuardar').disabled = true;
  try {
    const lista = await reducir(f);
    if (editando === para) { fotoNueva = lista; mostrarFoto(); }
  } catch { alert('No se pudo abrir esa foto. Prueba con otra.'); }
  $('edGuardar').disabled = false;
};
async function reducir(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k));
    c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.82);
  } finally { URL.revokeObjectURL(url); }
}
$('edQuitar').onclick = () => { fotoNueva = ''; mostrarFoto(); };
$('edCancelar').onclick = () => $('editor').close();
$('editor').onclose = () => { editando = null; };
$('edGuardar').onclick = async () => {
  const e = editando, texto = $('edTexto').value.trim().replace(/\s+/g, ' '), hecha = $('edHecha').checked, foto = fotoNueva;
  const ok = await cambiar(d => {
    const x = objetivo(d, e);
    x.texto = texto;
    if (e.tipo === 'accion') x.hecha = !!texto && hecha; else x.foto = foto;
  });
  $('editor').close();
  if (ok) navigator.storage?.persist?.().catch(() => {});
};

// ---------- Copia de seguridad ----------
$('menu').onclick = () => $('opciones').showModal();
$('cerrarOpciones').onclick = () => $('opciones').close();
$('exportar').onclick = async () => {
  const nombre = `mi-vision-${new Date().toLocaleDateString('sv')}.json`;
  const f = new File([JSON.stringify(datos)], nombre, { type: 'application/json' });
  if (navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = crear('a'); a.href = URL.createObjectURL(f); a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
$('importar').onchange = async ev => {
  const f = ev.target.files[0];
  ev.target.value = '';
  if (!f) return;
  let x = null;
  try { x = normalizar(JSON.parse(await f.text())); } catch { /* se avisa abajo */ }
  if (!x) return alert('Ese archivo no es una copia de Mi visión.');
  if (!confirm('La copia reemplazará todo lo que tienes ahora en la app. ¿Continuar?')) return;
  $('opciones').close();
  if (await cambiar(d => Object.assign(d, x))) avisar('Copia recuperada');
};

// ---------- Inicio ----------
(async () => {
  history.replaceState(null, '');
  try {
    const g = await leer();
    if (g) datos = normalizar(g) || datos;
    pintar();
  } catch {
    $('vista').textContent = 'No se pudo abrir tu información. Cierra la app y vuelve a abrirla; si estás en modo incógnito, usa una ventana normal.';
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
