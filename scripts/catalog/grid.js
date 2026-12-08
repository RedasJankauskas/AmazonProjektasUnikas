function productCard(product) {
  return `
      <div class="product-container" data-product-id="${product.id}">
        <div class="product-image-container">
          <img class="js-product-image product-image"
            src="${product.image}">
        </div>

        <div class="product-name limit-text-to-2-lines">
          ${product.name}
        </div>

        <div class="product-rating-container">
          <img class="product-rating-stars"
            src="${product.getStarsUrl()}">
          <div class="product-rating-count link-primary">
            ${product.rating.count}
          </div>
        </div>

        <div class="product-price">
          ${product.getPrice()}
        </div>

        <div class="product-quantity-container">
          <select class="js-quantity-selector-${product.id}">
            <option selected value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
            <option value="6">6</option>
            <option value="7">7</option>
            <option value="8">8</option>
            <option value="9">9</option>
            <option value="10">10</option>
          </select>
        </div>

        ${product.extraInfoHTML()}

        <div class="product-spacer"></div>

        <div class="added-to-cart js-added-to-cart-${product.id}">
          <img src="images/icons/checkmark.png">
          Added
        </div>

        <button class="add-to-cart-button button-primary js-add-to-cart"
        data-product-id="${product.id}" data-product-name="${product.name}">
          Add to Cart
        </button>
      </div>
    `;
}

export function catalogHTML(products, search) {
  const query = search?.toLocaleLowerCase();
  const matches = query
    ? products.filter(product => product.name.toLowerCase().includes(query))
    : products;
  return matches.map(productCard).join('') || '<div class="empty-results-message"> No products matched your search. </div>';
}
