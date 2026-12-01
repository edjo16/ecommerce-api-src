const { priceCheckout } = require('../../services/pricing');

// Pruebas de propiedad sobre priceCheckout (services/pricing.js).
// Generador: mulberry32 con semilla fija; cada corrida produce las mismas entradas.
// Oráculo: invariantes de la especificación de cobro del README (sección "Cobro"),
// recalculadas aquí sin reutilizar el código de pricing.js.

const SEMILLA = 20261129;
const N_ENTRADAS = 2000;
const TASAS = [0, 0.05, 0.07, 0.1, 0.19, 0.21];

function crearGenerador(semilla) {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function entero(rnd, min, max) {
  return min + Math.floor(rnd() * (max - min + 1));
}

// G1: montos amplios. Hasta 6 líneas, precios de 0.00 a 300.00.
function generarAmplia(rnd) {
  const n = entero(rnd, 1, 6);
  const items = Array.from({ length: n }, (_, i) => ({
    productId: i + 1,
    quantity: entero(rnd, 1, 20),
    unitPrice: entero(rnd, 0, 30000) / 100,
    taxRate: rnd() < 0.5 ? TASAS[entero(rnd, 0, TASAS.length - 1)] : entero(rnd, 0, 100) / 100,
  }));
  return { items, coupon: generarCupon(rnd, items) };
}

// G2: montos de pocos centavos. Dirigido a la asignación de descuento por línea.
function generarMontosPequenos(rnd) {
  const n = entero(rnd, 2, 4);
  const items = Array.from({ length: n }, (_, i) => ({
    productId: i + 1,
    quantity: 1,
    unitPrice: entero(rnd, 1, 8) / 100,
    taxRate: TASAS[entero(rnd, 0, TASAS.length - 1)],
  }));
  const subtotalCents = items.reduce((s, it) => s + Math.round(it.unitPrice * 100), 0);
  return { items, coupon: { type: 'fixed', value: entero(rnd, 1, subtotalCents) / 100 } };
}

function generarCupon(rnd, items) {
  const subtotalCents = items.reduce((s, it) => s + Math.round(it.unitPrice * 100) * it.quantity, 0);
  const azar = rnd();
  if (subtotalCents === 0) return null;
  if (azar < 0.4) {
    return { type: 'percent', value: entero(rnd, 1, 100) / 100, minSubtotal: entero(rnd, 0, subtotalCents) / 100 };
  }
  if (azar < 0.7) {
    return { type: 'fixed', value: entero(rnd, 1, subtotalCents) / 100 };
  }
  return null;
}

function redondear(valor) {
  return Math.round(Number(valor.toFixed(8)));
}

function violacionesDeConservacion(resultado) {
  const fallos = [];
  const sumar = (campo) => resultado.lines.reduce((s, l) => s + l[campo], 0);
  if (sumar('lineSubtotalCents') !== resultado.subtotalCents) fallos.push('subtotal ≠ suma de líneas');
  if (sumar('lineDiscountCents') !== resultado.discountCents) fallos.push('descuento ≠ suma de descuentos de línea');
  if (sumar('lineTaxCents') !== resultado.taxCents) fallos.push('impuesto ≠ suma de impuestos de línea');
  return fallos;
}

function violacionesDeBaseYTotal(resultado) {
  const fallos = [];
  const base = resultado.subtotalCents - resultado.discountCents;
  if (resultado.taxableCents !== base) fallos.push('base ≠ subtotal − descuento');
  const envio = base >= 5000 ? 0 : 500;
  if (resultado.shippingCents !== envio) fallos.push('envío distinto del umbral de 50 y tarifa de 5');
  if (resultado.totalCents !== resultado.taxableCents + resultado.taxCents + resultado.shippingCents) {
    fallos.push('total ≠ base + impuesto + envío');
  }
  return fallos;
}

function violacionesDeImpuestoPorLinea(resultado) {
  return resultado.lines
    .filter((l) => l.lineTaxCents !== redondear((l.lineSubtotalCents - l.lineDiscountCents) * l.taxRate))
    .map(() => 'impuesto de línea ≠ (subtotal − descuento) × tasa');
}

function violacionesDeCupon(resultado, coupon) {
  if (!coupon) return resultado.discountCents === 0 ? [] : ['descuento sin cupón'];
  const esperado = coupon.type === 'percent'
    ? redondear(resultado.subtotalCents * coupon.value)
    : redondear(coupon.value * 100);
  return resultado.discountCents === esperado ? [] : ['descuento de cupón distinto del cálculo de la especificación'];
}

function violacionesDeRangoPorLinea(resultado) {
  return resultado.lines
    .filter((l) => l.lineDiscountCents < 0 || l.lineDiscountCents > l.lineSubtotalCents)
    .map((l) => `descuento de línea ${l.lineDiscountCents} fuera de [0, ${l.lineSubtotalCents}]`);
}

function evaluar(entradas, oraculos) {
  const hallazgos = [];
  for (const entrada of entradas) {
    const resultado = priceCheckout(entrada.items, entrada.coupon);
    for (const oraculo of oraculos) {
      const fallos = oraculo(resultado, entrada);
      if (fallos.length > 0) hallazgos.push({ entrada, fallos });
    }
  }
  return hallazgos;
}

const oraculosVerificados = [
  (r) => violacionesDeConservacion(r),
  (r) => violacionesDeBaseYTotal(r),
  (r) => violacionesDeImpuestoPorLinea(r),
  (r, e) => violacionesDeCupon(r, e.coupon),
];

describe('priceCheckout | propiedades de la especificación de cobro', () => {
  test('conservación, base, envío, impuesto de línea y cupón se cumplen en 2000 entradas amplias | clase valida', () => {
    const rnd = crearGenerador(SEMILLA);
    const entradas = Array.from({ length: N_ENTRADAS }, () => generarAmplia(rnd));

    const hallazgos = evaluar(entradas, oraculosVerificados);

    expect(hallazgos).toEqual([]);
  });

  test('las mismas propiedades se cumplen en 2000 entradas de montos pequeños | clase limite', () => {
    const rnd = crearGenerador(SEMILLA + 1);
    const entradas = Array.from({ length: N_ENTRADAS }, () => generarMontosPequenos(rnd));

    const hallazgos = evaluar(entradas, oraculosVerificados);

    expect(hallazgos).toEqual([]);
  });

  // H-05: el descuento de una línea puede superar su propio subtotal. La especificación (paso 4)
  // exige que cada descuento de línea quede entre 0 y el subtotal de esa línea. Se marca
  // test.failing para documentar el defecto sin cambiar la regla ni el código.
  test.failing('H-05 | el descuento de cada línea queda entre 0 y su subtotal en 2000 entradas de montos pequeños | clase limite', () => {
    const rnd = crearGenerador(SEMILLA + 1);
    const entradas = Array.from({ length: N_ENTRADAS }, () => generarMontosPequenos(rnd));

    const hallazgos = evaluar(entradas, [(r) => violacionesDeRangoPorLinea(r)]);
    console.info(`[fuzz H-05] entradas=${N_ENTRADAS} hallazgos=${hallazgos.length} primero=${JSON.stringify(hallazgos[0] && hallazgos[0].entrada)} fallos=${JSON.stringify(hallazgos[0] && hallazgos[0].fallos)}`);

    expect(hallazgos).toEqual([]);
  });

  test.failing('H-05 | caso concreto: líneas de 0.02, 0.02, 0.02 y 0.01 con cupón fijo de 0.05 | clase limite', () => {
    const items = [
      { productId: 1, quantity: 1, unitPrice: 0.02, taxRate: 0 },
      { productId: 2, quantity: 1, unitPrice: 0.02, taxRate: 0 },
      { productId: 3, quantity: 1, unitPrice: 0.02, taxRate: 0 },
      { productId: 4, quantity: 1, unitPrice: 0.01, taxRate: 0 },
    ];

    const resultado = priceCheckout(items, { type: 'fixed', value: 0.05 });

    expect(violacionesDeRangoPorLinea(resultado)).toEqual([]);
  });
});
