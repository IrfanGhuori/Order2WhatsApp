# Order2WhatsApp

A product order page that opens a prefilled WhatsApp message after the customer confirms the order.
The order flow uses SweetAlert2 for validation and confirmation dialogs; `index.html` loads it from jsDelivr.

## Setup tutorial

[Visit Demo ](https://irfanghuori.github.io/Order2WhatsAppp/)


### 1. Set the store's WhatsApp number

Edit `STORE_WHATSAPP_NUMBER` near the top of `src/script.js`. Use digits only, including the country code, with no `+`, spaces, or punctuation:

```js
const STORE_WHATSAPP_NUMBER = '923123190902';
```

The number is part of the `wa.me` link opened by the browser, so it is not secret in a static site.

### 2. Automatic product detection

You do not need to call `Order2WhatsApp({...})` for the regular product page. The button with `id="order-button"` calls it automatically. Keep these selectors and attributes in `index.html` when changing the page markup:

| Order detail | Selector / source | Value read |
| --- | --- | --- |
| Product name | `#product-name` | Element text |
| Price | `.price` | `data-price` first, then visible text |
| Description | `.product-intro` | Element text |
| Category | `.category` | Text after the final `·` |
| Product image | `.product-image` | Image `src` |
| Size | `.size-option[aria-pressed="true"]` | `data-size` |
| Color | `.color-swatch[aria-pressed="true"]` | `data-color` |
| Quantity | `#quantity` | Input value |
| WhatsApp recipient | `STORE_WHATSAPP_NUMBER` in `src/script.js` | Digits with country code |

The selected size and color buttons must have `aria-pressed="true"`. The order click handler is attached to `#order-button`; quantity controls use `#increase-quantity` and `#decrease-quantity`. The footer chat link uses `#store-whatsapp-link`.

For example, the price markup should provide a numeric `data-price`:

```html
<span class="price" data-price="8900">Rs. 8,900</span>
```

Currency symbols are omitted from the WhatsApp order text. When passing an image array as an optional function override, the first image is used.

The script fills the Open Graph preview tags automatically from the detected product details. WhatsApp can only fetch the preview when the product page and image are publicly accessible online; local or offline pages cannot provide an image preview.

### 3. Test an order

Open the public product page, choose a size and quantity, click **Order on WhatsApp**, and confirm. WhatsApp opens with the product details and page link prefilled. The customer must send the message in WhatsApp; the page does not submit the order automatically.

Optional override: call the function directly only when you want to supply or override values instead of using the page's detected values:

```js
Order2WhatsApp({
    price: '8900',
    size: '41',
    quantity: '2',
    sendTo: '9231390902',
    url: 'auto',
    categories: 'Footwear',
    image: ['https://your-domain.com/images/front.jpg', 'https://your-domain.com/images/side.jpg'],
    success: '/order-success.html'
});
```

All options are optional. `url: 'auto'` uses the current page URL. `image` is used for the preview only; WhatsApp receives a text message and page link, not an image attachment. When `success` is provided, the browser navigates there after opening WhatsApp.

## Author
<a href="https://www.buymeacoffee.com/irfanghuori" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" style="height: 60px !important;width: 217px !important;" ></a>

[Irfan Ghuori](https://github.com/IrfanGhuori/Order2WhatsAppp)
