import { products, getProduct } from '../data/products.js';
import { deliveryOptions, getDeliveryOption } from '../data/deliveryOptions.js';

describe('getProduct – prekės paieška', () => {
  const first = { id: 'A', name: 'Pirma prekė' };
  const last = { id: 'B', name: 'Antra prekė' };
  let savedProducts;

  beforeEach(() => {
    savedProducts = [...products];
    products.splice(0, products.length, first, last);
  });
  afterEach(() => products.splice(0, products.length, ...savedProducts));

  it('randa pirmą prekę ir nerašo įspėjimo', () => {
    const warn = spyOn(console, 'warn');
    expect(getProduct('A')).toBe(first);
    expect(warn).not.toHaveBeenCalled();
  });
  it('randa prekę sąrašo gale', () => {
    expect(getProduct('B')).toBe(last);
  });
  it('pasikartojus ID grąžina paskutinę prekę', () => {
    const duplicate = { id: 'A', name: 'Kita prekė' };
    products.push(duplicate);
    expect(getProduct('A')).toBe(duplicate);
  });
  it('neradus prekės grąžina undefined ir įspėja vieną kartą', () => {
    const warn = spyOn(console, 'warn');
    expect(getProduct('C')).toBeUndefined();
    expect(warn).toHaveBeenCalledOnceWith('This product does not exist');
  });
  it('tuščiame kataloge prekės neranda', () => {
    spyOn(console, 'warn');
    products.length = 0;
    expect(getProduct('A')).toBeUndefined();
  });
});

describe('getDeliveryOption – pristatymo būdo paieška', () => {
  let savedOptions;
  beforeEach(() => { savedOptions = [...deliveryOptions]; });
  afterEach(() => deliveryOptions.splice(0, deliveryOptions.length, ...savedOptions));

  it('randa visus tris pristatymo būdus pagal ID', () => {
    expect(savedOptions.length).toBe(3);
    for (const option of savedOptions) {
      expect(getDeliveryOption(option.id)).toBe(option);
    }
  });
  it('nežinomam ID parenka pirmą būdą', () => {
    expect(getDeliveryOption('X')).toBe(savedOptions[0]);
  });
  it('skaitinis ID nesutampa su tekstiniu', () => {
    expect(getDeliveryOption(2)).toBe(savedOptions[0]);
  });
  it('pasikartojus ID grąžina paskutinį būdą', () => {
    const duplicate = { id: '2', priceCents: 150 };
    deliveryOptions.push(duplicate);
    expect(getDeliveryOption('2')).toBe(duplicate);
  });
  it('tuščiame sąraše grąžina undefined', () => {
    deliveryOptions.length = 0;
    expect(getDeliveryOption('1')).toBeUndefined();
  });
});
