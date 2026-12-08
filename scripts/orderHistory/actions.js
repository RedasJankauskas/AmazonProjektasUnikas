import { cart } from '../../data/cart.js';
import renderCartQuantity from '../amazon/cartQuantity.js';

function showConfirmation(button, timers) {
  const { orderId, productId } = button.dataset;
  const previous = timers[orderId]?.[productId];
  if (previous) clearTimeout(previous);
  button.classList.add('is-buying-again');
  timers[orderId] = {
    [productId]: setTimeout(() => {
      button.classList.remove('is-buying-again');
      delete timers[orderId][productId];
    }, 2000)
  };
}

export function bindRepeatPurchases() {
  const timers = {};
  function buyAgain(event) {
    const button = event.currentTarget;
    showConfirmation(button, timers);
    cart.addToCart(button.dataset.productId);
    renderCartQuantity();
  }
  document.querySelectorAll('.js-buy-again').forEach(button => button.addEventListener('click', buyAgain));
}
