const params = new URLSearchParams(location.search);
function product(id, name) {
  return { id, name, image: id + '.jpg', rating: { count: 7 }, getStarsUrl: () => 'stars.png',
    getPrice: () => '$5.00', extraInfoHTML: () => id === 'a'
      ? '<button data-product-id="a" class="js-variation-option is-selected">Teal</button><button data-product-id="a" class="js-variation-option">Red</button>' : '' };
}
export const products = params.has('empty') ? [] : [product('a','Red shirt'), product('b','Black socks')];
export const getProduct = id => products.find(p => p.id === id);
export async function loadProductsFetch() {}
const order = (id, items) => ({id, orderTime:'2025-03-01', totalCostCents:2599,
  products:items.map(productId => ({productId, quantity:2, estimatedDeliveryTime:'2025-03-05'}))});
export const orders = params.has('empty') ? [] : [order('O1',['a','b']), order('O2',['a'])];
window.fixture = {products, calls:[], quantityUpdates:0};
export const cart = {addToCart(...args) { window.fixture.calls.push(args); }};
