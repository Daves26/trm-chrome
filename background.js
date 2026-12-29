import { consultar, fechaCorta, hoy, pesos, siguiente, vigente } from './trm.js';

function pintar(filas) {
  const dia = hoy();
  const actual = vigente(filas, dia);
  const t = actual ?? filas?.[0];
  const prox = siguiente(filas, dia);
  // Verde: TRM vigente hoy. Naranja: valor de otro día o sin datos.
  chrome.action.setBadgeText({ text: t ? String(Math.round(t.valor)) : '?' });
  chrome.action.setBadgeBackgroundColor({ color: actual ? '#1B5E20' : '#B45309' });
  chrome.action.setBadgeTextColor({ color: '#FFFFFF' });
  let title = 'TRM oficial: sin datos';
  if (t) title = `TRM oficial: $${pesos(t.valor)} · ${fechaCorta(actual ? dia : t.hasta)}`;
  if (actual && prox) title += `\nDesde ${fechaCorta(prox.desde)}: $${pesos(prox.valor)}`;
  chrome.action.setTitle({ title });
}

let enCurso = null;
function actualizar() {
  enCurso ??= (async () => {
    let { filas } = await chrome.storage.local.get('filas');
    try {
      filas = await consultar(hoy());
      await chrome.storage.local.set({ filas });
    } catch {
      // Sin conexión: se sigue con lo último guardado.
    }
    pintar(filas);
    return filas ?? null;
  })().finally(() => { enCurso = null; });
  return enCurso;
}

async function iniciar() {
  await chrome.alarms.create('trm', { periodInMinutes: 30 });
  await actualizar();
}

chrome.runtime.onInstalled.addListener(iniciar);
chrome.runtime.onStartup.addListener(iniciar);
chrome.alarms.onAlarm.addListener(actualizar);

chrome.runtime.onMessage.addListener((msg, _de, responder) => {
  if (msg !== 'actualizar') return;
  actualizar().then(responder, () => responder(null));
  return true;
});
