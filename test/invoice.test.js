const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function order(id, items, coupon = '') {
  return { id, items, coupon };
}

const orders = {
  1001: order(1001, [
    { id: 1, name: 'Rice', sku: 'GRN-001', hsn: '1006', gstRate: 5, price: 140, qty: 2 },
    { id: 4, name: 'Ghee', sku: 'DAI-001', hsn: '0405', gstRate: 12, price: 165, qty: 2 }
  ]),
  1002: order(1002, [
    { id: 1, name: 'Rice', sku: 'GRN-001', hsn: '1006', gstRate: 5, price: 640, qty: 1 },
    { id: 4, name: 'Sunflower Oil', sku: 'OIL-001', hsn: '1512', gstRate: 5, price: 190, qty: 2 }
  ], 'SAVE10'),
  1004: order(1004, [
    { id: 5, name: 'Groundnut Oil', sku: 'OIL-002', hsn: '1508', gstRate: 5, price: 1120, qty: 2 }
  ], 'SAVE10'),
  1008: order(1008, [
    { id: 8, name: 'Tea', sku: 'BEV-001', hsn: '0902', gstRate: 18, price: 140, qty: 1 },
    { id: 12, name: 'Sherbet', sku: 'BEV-003', hsn: '2106', gstRate: 18, price: 180, qty: 2 }
  ])
};

test('CURRENT BEHAVIOUR: #1001 invoice uses each line GST slab', () => {
  const result = invoice.computeInvoiceFigures(orders[1001]);
  const checkout = pricing.computeTotals(orders[1001].items, orders[1001].coupon);

  assert.deepStrictEqual(result, {
    subtotal: 610,
    discount: 0,
    tax: 53.6,
    cgst: 26.8,
    sgst: 26.8,
    total: 663.6,
    rows: [
      { name: 'Rice', sku: 'GRN-001', hsn: '1006', qty: 2, price: 140, gstPercent: 5, line: 280, lineTax: 14 },
      { name: 'Ghee', sku: 'DAI-001', hsn: '0405', qty: 2, price: 165, gstPercent: 12, line: 330, lineTax: 39.6 }
    ]
  });
  assert.equal(checkout.total, 663.6);
});

test('CURRENT BEHAVIOUR: #1002 invoice applies capped SAVE10 before tax', () => {
  const result = invoice.computeInvoiceFigures(orders[1002]);
  const checkout = pricing.computeTotals(orders[1002].items, orders[1002].coupon);

  assert.equal(result.discount, 102);
  assert.equal(result.tax, 45.9);
  assert.equal(result.total, 963.9);
  assert.equal(checkout.total, 963.9);
});

test('CURRENT BEHAVIOUR: #1004 applies the SAVE10 maximum discount cap before tax', () => {
  const result = invoice.computeInvoiceFigures(orders[1004]);
  const checkout = pricing.computeTotals(orders[1004].items, orders[1004].coupon);

  assert.equal(result.discount, 150);
  assert.equal(result.tax, 104.5);
  assert.equal(result.total, 2194.5);
  assert.equal(checkout.discount, 150);
  assert.equal(checkout.total, 2194.5);
});

test('CURRENT BEHAVIOUR: #1008 matches checkout when all lines use 18% GST', () => {
  const result = invoice.computeInvoiceFigures(orders[1008]);
  const checkout = pricing.computeTotals(orders[1008].items, orders[1008].coupon);

  assert.equal(result.subtotal, 500);
  assert.equal(result.tax, 90);
  assert.equal(result.total, 590);
  assert.equal(checkout.total, 590);
});

test('CORRECT BEHAVIOUR: invoice figures match checkout pricing for every modeled order', () => {
  for (const current of Object.values(orders)) {
    const result = invoice.computeInvoiceFigures(current);
    const checkout = pricing.computeTotals(current.items, current.coupon);

    assert.deepStrictEqual({
      subtotal: result.subtotal,
      discount: result.discount,
      tax: result.tax,
      cgst: result.cgst,
      sgst: result.sgst,
      total: result.total
    }, {
      subtotal: checkout.subtotal,
      discount: checkout.discount,
      tax: checkout.tax,
      cgst: checkout.cgst,
      sgst: checkout.sgst,
      total: checkout.total
    }, `order #${current.id}`);

    assert.deepStrictEqual(result.rows.map(row => ({
      gstPercent: row.gstPercent,
      lineTax: row.lineTax
    })), checkout.lines.map(line => ({
      gstPercent: line.gstPercent,
      lineTax: line.tax
    })), `line GST for order #${current.id}`);
  }
});
