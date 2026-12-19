# Order2WhatsApp

A product order page that opens a prefilled WhatsApp message after the customer confirms the order.
The order flow uses SweetAlert2 for validation and confirmation dialogs; `index.html` loads it from jsDelivr.

## Setup tutorial

[Visit Demo ](https://irfanghuori.github.io/Order2WhatsAppp/)

## CDN
```code
<script src="https://cdn.jsdelivr.net/gh/IrfanGhuori/Order2WhatsApp@main/src/style.css"></script>

<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
<script src="https://cdn.jsdelivr.net/gh/IrfanGhuori/Order2WhatsApp@main/src/script.js"></script>
```
## you using CDN
```code
<script>
    (function () {
        var orderButton = document.getElementById('order-button');
        if (!orderButton) {
            return;
        }

        orderButton.addEventListener('click', function (event) {
            event.stopImmediatePropagation();
            window.Order2WhatsApp({ sendTo: '923472698544' });
        }, true);
    })();
</script>
```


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

### Laravel tutorial

The page can also be used in a Laravel Blade view. Order2WhatsApp does not require a Laravel package or server-side API; the browser reads the product markup and opens WhatsApp.

#### 1. Add the assets to Laravel

Copy the project's `src` folder into Laravel's `public` folder:

```text
laravel-project/
├── public/
│   └── src/
│       ├── script.js
│       └── style.css
```

Edit `public/src/script.js` and set the store number:

```js
const STORE_WHATSAPP_NUMBER = '923123190902';
```

#### 2. Create a product route and Blade view

Add a route in `routes/web.php`:

```php
Route::view('/products/everyday-runner', 'products.show');
```

Create `resources/views/products/show.blade.php` and include the required IDs and attributes:

```blade
@extends('layouts.app')

@section('content')
<main>
    <h1 id="product-name">The Everyday Runner</h1>
    <p class="category">Footwear</p>
    <p class="product-intro">Light on your feet and easy on your day.</p>

    <span class="price" data-price="8900" data-currency="Rs.">Rs. 8,900</span>

    <img
        class="product-image"
        src="{{ asset('images/everyday-runner.jpg') }}"
        alt="Everyday Runner"
    >

    <div class="color-options" role="group" aria-label="Choose a color">
        <button class="color-swatch is-selected" type="button"
            data-color="Warm red" aria-pressed="true">Warm red</button>
        <button class="color-swatch" type="button"
            data-color="Midnight black" aria-pressed="false">Midnight black</button>
    </div>

    <div class="size-options" role="group" aria-label="Choose a size">
        <button class="size-option" type="button" data-size="39" aria-pressed="false">39</button>
        <button class="size-option is-selected" type="button" data-size="41" aria-pressed="true">41</button>
        <button class="size-option" type="button" data-size="42" aria-pressed="false">42</button>
    </div>

    <div class="quantity-control">
        <button type="button" id="decrease-quantity">-</button>
        <input id="quantity" type="number" min="1" step="1" value="1" aria-label="Quantity">
        <button type="button" id="increase-quantity">+</button>
    </div>

    <button id="order-button" type="button">Order on WhatsApp</button>
    <a id="store-whatsapp-link" href="#">Chat with us</a>
</main>

<link rel="stylesheet" href="{{ asset('src/style.css') }}">
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
<script src="{{ asset('src/script.js') }}"></script>
@endsection
```

For a dynamic Laravel product, pass the database values into the Blade markup:

```blade
<h1 id="product-name">{{ $product->name }}</h1>
<p class="category">{{ $product->category->name }}</p>
<p class="product-intro">{{ $product->description }}</p>
<span class="price" data-price="{{ (int) $product->price }}">
    Rs. {{ number_format($product->price) }}
</span>
<img class="product-image" src="{{ asset('storage/'.$product->image) }}" alt="{{ $product->name }}">
```

Keep `aria-pressed="true"` on the currently selected size and color. The Blade product page may call the existing script automatically through `#order-button`.

To override detected values from Blade or JavaScript, call the function after the script loads:

```blade
<button type="button"
    onclick="Order2WhatsApp({
        productName: @js($product->name),
        price: @js((string) $product->price),
        sendTo: '923123190902',
        url: 'auto',
        success: @js(route('orders.success'))
    })">
    Order on WhatsApp
</button>
```

Laravel Blade's `@js()` helper safely converts PHP values for JavaScript. `success` is optional and redirects only after the customer confirms the WhatsApp order.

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
