import { fechaCorta, hoy, pesos, siguiente, vigente } from './trm.js';

const $ = (id) => document.getElementById(id);
let trm = null;

function mostrar(filas) {
  const dia = hoy();
  const actual = vigente(filas, dia);
  const prox = actual && siguiente(filas, dia);
  trm = actual ?? filas?.[0] ?? null;
  $('copiar').disabled = !trm;
  $('valor').textContent = trm ? `$${pesos(trm.valor)}` : 'Sin datos';
  $('fecha').textContent = trm ? `1 USD en COP · ${fechaCorta(actual ? dia : trm.hasta)}` : '';
  $('siguiente').textContent = prox ? `Desde ${fechaCorta(prox.desde)}: $${pesos(prox.valor)}` : '';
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
