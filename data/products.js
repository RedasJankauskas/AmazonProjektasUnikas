import formatCurrency from "../scripts/utils/money.js";


export function getProduct(productId) {
  const product = products.findLast(product => product.id === productId);

  if (!product) {
    console.warn('This product does not exist');
  }
  return product;
}

export class Product {
  id;
  image;
  name;
  rating;
  priceCents;

  constructor(productDetails) {
    this.id = productDetails.id;
    this.image = productDetails.image;
    this.name = productDetails.name;
    this.rating = productDetails.rating;
    this.priceCents = productDetails.priceCents;
  }

  getStarsUrl() {
    return `images/ratings/rating-${this.rating.stars * 10}.png`;
  }

  getPrice() {
    return `$${formatCurrency(this.priceCents)}`
  }

  extraInfoHTML() {
    return '';
  }
}

//inheritance
export class Clothing extends Product{
  sizeChartLink;

  constructor(productDetails) {
    super(productDetails); //calls the constructor of the parent class
    this.sizeChartLink = productDetails.sizeChartLink;
  }

  extraInfoHTML() {

    if (this.id === "83d4ca15-0f35-48f5-b7a3-1ea210004f2e") {
      return `
      <div class="variation-name">Color</div>
      <div class="js-variation-options-container variation-options-container">
        <button class="js-variation-option variation-option is-selected" data-product-id="83d4ca15-0f35-48f5-b7a3-1ea210004f2e">Teal</button>
        <button class="js-variation-option variation-option" data-product-id="83d4ca15-0f35-48f5-b7a3-1ea210004f2e">Black</button>
        <button class="js-variation-option variation-option" data-product-id="83d4ca15-0f35-48f5-b7a3-1ea210004f2e">Red</button>
      </div>
    `;
    } else {

      return `
      <a href="${this.sizeChartLink}" target="_blank">
        Size chart
      </a>
    `;
    }

  }
}

export class Appliance extends Product {
  instructionsLink;
  warrantyLink;

  constructor(productDetails) {
    super(productDetails);
    this.instructionsLink = productDetails.instructionsLink;
    this.warrantyLink = productDetails.warrantyLink
  }

  extraInfoHTML() {
    return `
      <a href="${this.instructionsLink}" target="_blank">
        Instructions
      </a>
      <a href="${this.warrantyLink}" target="_blank">
        Warranty
      </a>
    `;
  }
}

export let products = [];

export function loadProductsFetch() {
  //fetch uses promise and returns a promise
  const promise = fetch(
    'https://supersimplebackend.dev/products'
  ).then((response) => {
    return response.json()
  }).then((producstData) => {
    products = producstData.map((productDetails) => {
      if(productDetails.type === 'clothing') {
        return new Clothing(productDetails);
      } else if (productDetails.type === 'appliance') {
        return new Appliance(productDetails);
      } 
      return new Product(productDetails);
    });
    console.log('load products'); 
  }).catch((error) => { //catching errors
    console.log(error);
    console.log('unexpected error. Please try again later.');
  });
  return promise;
}