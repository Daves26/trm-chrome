// Las dos fuentes son de la Superintendencia Financiera, que certifica la TRM.
// Principal: su conjunto de datos oficial en datos.gov.co. Respaldo: su propio servicio web.
const DATOS = 'https://www.datos.gov.co/resource/32sa-8pi3.json?$order=vigenciadesde%20DESC&$limit=5';
const SUPER = 'https://www.superfinanciera.gov.co/SuperfinancieraWebServiceTRM/TCRMServicesWebService/TCRMServicesWebService';

// Fecha de hoy en Colombia, AAAA-MM-DD
export const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());

export const pesos = (v) =>
  new Intl.NumberFormat('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }).format(v);

export const fechaCorta = (f) => f.split('-').reverse().join('/');

// Cada TRM es { valor, desde, hasta }; en fines de semana y festivos cubre varios días.
export const vigente = (filas, dia) => filas?.find((x) => x.desde <= dia && dia <= x.hasta);

// La TRM del día siguiente se publica desde la tarde.
export const siguiente = (filas, dia) => filas?.find((x) => x.desde > dia);

async function pedir(url, opciones) {
  const r = await fetch(url, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(15000), ...opciones });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r;
}

async function deDatos(dia) {
  const filas = (await (await pedir(DATOS)).json()).map((x) => ({
    valor: Number(x.valor),
    desde: x.vigenciadesde.slice(0, 10),
    hasta: x.vigenciahasta.slice(0, 10),
  }));
  if (!vigente(filas, dia)) throw new Error('datos.gov.co no tiene la TRM de hoy');
  return filas;
}

async function deSuper(dia) {
  const body =
    '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:act="http://action.trm.services.generic.action.superfinanciera.nexura.sc.com.co/">' +
    `<soapenv:Body><act:queryTCRM><tcrmQueryAssociatedDate>${dia}</tcrmQueryAssociatedDate></act:queryTCRM></soapenv:Body></soapenv:Envelope>`;
  const xml = await (await pedir(SUPER, { method: 'POST', headers: { 'Content-Type': 'text/xml' }, body })).text();
  const campo = (n) => xml.match(new RegExp(`<${n}>([^<]+)</${n}>`))?.[1] ?? '';
  const fila = {
    valor: Number(campo('value')),
    desde: campo('validityFrom').slice(0, 10),
    hasta: campo('validityTo').slice(0, 10),
  };
  if (!fila.valor || !vigente([fila], dia)) throw new Error('Superfinanciera no devolvió la TRM de hoy');
  return [fila];
}

export const consultar = (dia) => deDatos(dia).catch(() => deSuper(dia));
