describe('Redo katalogo ir užsakymų moduliai', () => {
  let frame, doc, win;
  async function openPage(params) {
    frame = document.createElement('iframe');
    frame.hidden = true;
    const loaded = new Promise(resolve => frame.addEventListener('load', resolve, {once:true}));
    frame.src = new URL('./fixture.html?' + params, import.meta.url);
    document.body.append(frame);
    await loaded;
    win = frame.contentWindow;
    await win.ready;
    doc = frame.contentDocument;
  }
  afterEach(() => {
    if (frame?.contentWindow.__coverage__) {
      (window.redoCoverage ||= []).push(frame.contentWindow.__coverage__);
    }
    frame?.remove();
  });
  const all = selector => [...doc.querySelectorAll(selector)];
  const first = selector => doc.querySelector(selector);
  it('rodo visas katalogo korteles katalogo tvarka', async () => {
    await openPage('page=catalog');
    expect(all('.product-name').map(el => el.textContent.trim())).toEqual(['Red shirt','Black socks']);
    expect(win.fixture.quantityUpdates).toBe(1);
  });
  it('kortelėje rodo kainą, įvertinimą ir kiekio pasirinkimus', async () => {
    await openPage('page=catalog');
    expect(first('.product-price').textContent.trim()).toBe('$5.00');
    expect(first('.product-rating-count').textContent.trim()).toBe('7');
    expect(first('.product-rating-stars').getAttribute('src')).toBe('stars.png');
    expect(all('.js-quantity-selector-a option').map(el => Number(el.value))).toEqual([1,2,3,4,5,6,7,8,9,10]);
  });
  it('paieška randa pavadinimo dalį nepaisant raidžių dydžio', async () => {
    await openPage('page=catalog&search=OCK');
    expect(all('.product-container').map(el => el.dataset.productId)).toEqual(['b']);
  });
  it('kai atitikmenų nėra, rodo tuščios paieškos pranešimą', async () => {
    await openPage('page=catalog&search=absent');
    expect(first('.empty-results-message').textContent.trim()).toBe('No products matched your search.');
  });
  it('tuščias katalogas neturi pirkimo mygtukų', async () => {
    await openPage('page=catalog&empty=1');
    expect(first('.empty-results-message')).not.toBeNull();
    expect(all('.js-add-to-cart').length).toBe(0);
  });
  it('perduoda pasirinktą kiekį kaip skaičių ir atnaujina krepšelio žymą', async () => {
    await openPage('page=catalog');
    first('.js-quantity-selector-b').value='4';
    first('.js-add-to-cart[data-product-id="b"]').click();
    expect(win.fixture.calls).toEqual([['b',4]]);
    expect(win.fixture.quantityUpdates).toBe(2);
  });
  it('pakeitus spalvą perkelia žymą ir atnaujina prekės duomenis', async () => {
    await openPage('page=catalog');
    const [teal,red] = all('.js-variation-option');
    red.click();
    expect(red.classList.contains('is-selected')).toBeTrue();
    expect(teal.classList.contains('is-selected')).toBeFalse();
    expect(win.fixture.products[0].image).toContain('-red.jpg');
  });
  it('paspaudus jau pasirinktą spalvą išlieka vienas pasirinkimas', async () => {
    await openPage('page=catalog');
    first('.is-selected').click();
    expect(all('.is-selected').length).toBe(1);
    expect(win.fixture.products[0].image).toContain('-teal.jpg');
  });
  it('tuščiai užsakymų istorijai rodo tuščią tinklelį', async () => {
    await openPage('page=orders&empty=1');
    expect(first('.js-orders-grid').innerHTML).toBe('');
    expect(win.fixture.quantityUpdates).toBe(1);
  });
  it('išsaugo užsakymų tvarką ir produktus suskirsto pagal užsakymą', async () => {
    await openPage('page=orders');
    expect(all('.order-container').map(el => el.querySelectorAll('.buy-again-button').length)).toEqual([2,1]);
    expect(all('.js-buy-again').map(el => el.dataset.orderId)).toEqual(['O1','O1','O2']);
  });
  it('pateikia užsakymo sumą, datą, prekės kiekį ir pristatymą', async () => {
    await openPage('page=orders');
    expect(first('.order-total').textContent).toContain('$25.99');
    expect(first('.order-date').textContent).toContain('2025-03-01 / MMMM D');
    expect(first('.product-delivery-date').textContent).toContain('2025-03-05 / MMMM D');
    expect(first('.product-quantity').textContent).toContain('Quantity: 2');
  });
  it('sekimo nuoroda turi konkretaus užsakymo ir prekės ID', async () => {
    await openPage('page=orders');
    expect(all('.product-actions a')[2].getAttribute('href')).toBe('tracking.html?orderId=O2&productId=a');
  });
  it('pakartotinis pirkimas perduoda prekės ID ir atnaujina žymą', async () => {
    await openPage('page=orders');
    const button = all('.js-buy-again')[1];
    button.click();
    expect(win.fixture.calls).toEqual([['b']]);
    expect(win.fixture.quantityUpdates).toBe(2);
    expect(button.classList.contains('is-buying-again')).toBeTrue();
  });
  it('antras to paties mygtuko paspaudimas pradeda naują 2 s laikmatį', async () => {
    await openPage('page=orders');
    const timers = [];
    spyOn(win,'setTimeout').and.callFake((fn,ms) => {timers.push({fn,ms}); return timers.length;});
    const clear = spyOn(win,'clearTimeout');
    const button = first('.js-buy-again');
    button.click(); button.click();
    expect(clear).toHaveBeenCalledWith(1);
    expect(timers.map(timer => timer.ms)).toEqual([2000,2000]);
    timers[1].fn();
    expect(button.classList.contains('is-buying-again')).toBeFalse();
    expect(win.fixture.calls.length).toBe(2);
  });
});
