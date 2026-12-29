import { fechaCorta, hoy, pesos, siguiente, vigente } from './trm.js';

const $ = (id) => document.getElementById(id);
let trm = null;

// Agranda el valor hasta llenar el ancho; los decimales van más pequeños.
function pintarValor(texto) {
  const el = $('valor');
  const [entero, decimales] = texto.split(',');
  el.textContent = entero;
  if (decimales) {
    const cola = document.createElement('small');
    cola.textContent = `,${decimales}`;
    el.append(cola);
  }
  const css = getComputedStyle(document.body);
  const ancho = document.body.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
  el.style.fontSize = '100px';
  el.style.fontSize = `${Math.floor((100 * ancho) / el.offsetWidth)}px`;
}

function mostrar(filas) {
  const dia = hoy();
  const actual = vigente(filas, dia);
  const prox = actual && siguiente(filas, dia);
  trm = actual ?? filas?.[0] ?? null;
  $('copiar').disabled = !trm;
  document.documentElement.dataset.estado = actual ? 'hoy' : 'aviso';
  pintarValor(trm ? `$${pesos(trm.valor)}` : 'Sin datos');
  $('fecha').textContent = trm ? fechaCorta(actual ? dia : trm.hasta) : '';
  if (prox) {
    const baja = prox.valor < actual.valor;
    $('desde').textContent = `Desde ${fechaCorta(prox.desde)}`;
    $('proximo').textContent = `$${pesos(prox.valor)}`;
    $('flecha').classList.toggle('baja', baja);
    $('flecha').setAttribute('aria-label', baja ? 'Baja a' : 'Sube a');
    // Sin cambio no hay flecha. Un SVG no tiene la propiedad hidden, solo el atributo.
    $('flecha').toggleAttribute('hidden', prox.valor === actual.valor);
  }
  $('siguiente').hidden = !prox;
  $('aviso').textContent = trm
    ? 'Este valor no es de hoy. Revisa la conexión y pulsa Actualizar.'
    : 'No se pudo consultar. Revisa la conexión.';
  $('aviso').hidden = !!actual;
}

async function actualizar() {
  $('actualizar').disabled = true;
  $('actualizar').textContent = 'Consultando…';
  mostrar(await chrome.runtime.sendMessage('actualizar'));
  $('actualizar').disabled = false;
  $('actualizar').textContent = 'Actualizar';
}

$('actualizar').onclick = actualizar;
$('copiar').onclick = async () => {
  await navigator.clipboard.writeText(pesos(trm.valor));
  $('copiar').textContent = 'Copiado';
  setTimeout(() => { $('copiar').textContent = 'Copiar'; }, 1200);
};

const { filas } = await chrome.storage.local.get('filas');
if (vigente(filas, hoy())) mostrar(filas);
else actualizar();
