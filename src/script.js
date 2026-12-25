/*!
 * Order2WhatsApp v1.0.0
 * Author: Irfan Ghuori (https://github.com/IrfanGhuori/Order2WhatsAppp)
 * Copyright (c) 2026 Irfan Ghuori
 * Licensed under GPL-3.0-only. See LICENSE.
 */
const STORE_WHATSAPP_NUMBER = '9231xxxxxxxx';

function getWhatsAppNumber(value) {
    return String(value || '').replace(/\D/g, '');
}

function getElementText(selector) {
    const element = document.querySelector(selector);
    return element ? element.textContent.replace(/\s+/g, ' ').trim() : '';
}

function getImageUrl(image) {
    const selectedImage = Array.isArray(image) ? image[0] : image;
    if (typeof selectedImage === 'string') {
        return selectedImage.trim();
    }
    if (selectedImage && typeof selectedImage === 'object') {
        return selectedImage.url || selectedImage.src || '';
    }
    return '';
}

function getOrderDetails(options) {
    const settings = Object.assign({}, options || {});
    const productNameElement = document.querySelector('#product-name');
    const priceElement = document.querySelector('.price');
    const quantityInput = document.getElementById('quantity');
    const selectedSize = document.querySelector('.size-option[aria-pressed="true"]');
    const selectedColor = document.querySelector('.color-swatch[aria-pressed="true"]');
    const productImage = document.querySelector('.product-image');
    const priceSource = settings.price || (priceElement && (priceElement.dataset.price || priceElement.textContent));
    const size = settings.size || (selectedSize && selectedSize.dataset.size) || '';
    const quantity = settings.quantity || (quantityInput && quantityInput.value) || '1';
    const url = settings.url && settings.url !== 'auto' ? settings.url : window.location.href;
    const categories = settings.categories || getElementText('.category').split('·').pop().trim();

    return {
        productName: settings.productName || (productNameElement ? (productNameElement.innerText || productNameElement.textContent).replace(/\s+/g, ' ').trim() : '') || document.title,
        description: settings.description || getElementText('.product-intro'),
        price: String(priceSource || '').replace(/[^\d.,]/g, '').trim(),
        size: String(size),
        quantity: Number(quantity),
        image: getImageUrl(settings.image) || getImageUrl(productImage && (productImage.currentSrc || productImage.src)),
        sendTo: settings.sendTo || STORE_WHATSAPP_NUMBER,
        url: String(url),
        categories,
        success: settings.success || '',
        color: selectedColor ? selectedColor.dataset.color : ''
    };
}

function setOpenGraphMeta(property, content) {
    let meta = document.head.querySelector(`meta[property="${property}"]`);
    if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('property', property);
        document.head.appendChild(meta);
    }
    meta.setAttribute('content', content || '');
}

function updateOpenGraphMetadata(details) {
    const title = details.price ? `${details.productName} - ${details.price}` : details.productName;
    setOpenGraphMeta('og:title', title);
    setOpenGraphMeta('og:description', details.description);
    if (details.image) {
        setOpenGraphMeta('og:image', details.image);
    }
    setOpenGraphMeta('og:url', details.url);
    setOpenGraphMeta('og:type', 'product');
    setOpenGraphMeta('product:category', details.categories);
}

function Order2WhatsApp(options) {
    const details = getOrderDetails(options);
    const phoneNumber = getWhatsAppNumber(details.sendTo);

    if (!/^\d{7,15}$/.test(phoneNumber)) {
        return Swal.fire({
            title: 'Invalid WhatsApp number',
            text: 'Enter a valid WhatsApp number with country code (7–15 digits).',
            icon: 'warning'
        });
    }
    if (!details.price || !Number.isSafeInteger(details.quantity) || details.quantity < 1) {
        return Swal.fire({
            title: 'Unable to place order',
            text: 'A product price and a quantity of 1 or more are required to place an order.',
            icon: 'warning'
        });
    }

    updateOpenGraphMetadata(details);
    const numericPrice = Number(details.price.replace(/,/g, ''));
    const total = Number.isFinite(numericPrice) ? (numericPrice * details.quantity).toLocaleString('en-PK') : '';
    const message = [
        'Hello! I would like to place an order:',
        `Product: ${details.productName}`,
        details.categories ? `Category: ${details.categories}` : '',
        `Price: ${details.price} each`,
        details.color ? `Color: ${details.color}` : '',
        details.size ? `Size: ${details.size}` : '',
        `Quantity: ${details.quantity}`,
        total ? `Total: ${total}` : '',
        `Product page: ${details.url}`
    ].filter(Boolean).join('\n');
    const orderSummary = document.createElement('p');
    orderSummary.style.whiteSpace = 'pre-line';
    orderSummary.textContent = message;

    return Swal.fire({
        title: 'Confirm your order?',
        html: orderSummary,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Continue to WhatsApp',
        cancelButtonText: 'Review order'
    }).then((result) => {
        if (!result.isConfirmed) {
            return;
        }

        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        if (details.success) {
            window.location.assign(details.success);
        }
    });
}

window.Order2WhatsApp = Order2WhatsApp;

const quantityInput = document.getElementById('quantity');
const footerWhatsAppLink = document.getElementById('store-whatsapp-link');

function updateFooterWhatsAppLink() {
    if (!footerWhatsAppLink) {
        return;
    }
    const phoneNumber = getWhatsAppNumber(STORE_WHATSAPP_NUMBER);
    footerWhatsAppLink.href = /^\d{7,15}$/.test(phoneNumber) ? `https://wa.me/${phoneNumber}` : '#';
}

document.querySelectorAll('.color-swatch').forEach((button) => {
    button.addEventListener('click', () => {
        document.querySelectorAll('.color-swatch').forEach((option) => {
            option.classList.remove('is-selected');
            option.setAttribute('aria-pressed', 'false');
        });
        button.classList.add('is-selected');
        button.setAttribute('aria-pressed', 'true');
        const selectedColor = document.getElementById('selected-color');
        if (selectedColor) {
            selectedColor.textContent = button.dataset.color;
        }
    });
});

document.querySelectorAll('.size-option').forEach((button) => {
    button.addEventListener('click', () => {
        document.querySelectorAll('.size-option').forEach((option) => {
            option.classList.remove('is-selected');
            option.setAttribute('aria-pressed', 'false');
        });
        button.classList.add('is-selected');
        button.setAttribute('aria-pressed', 'true');
    });
});

const decreaseQuantity = document.getElementById('decrease-quantity');
if (quantityInput && decreaseQuantity) {
    decreaseQuantity.addEventListener('click', () => {
        quantityInput.value = String(Math.max(1, (Number(quantityInput.value) || 1) - 1));
    });
}

const increaseQuantity = document.getElementById('increase-quantity');
if (quantityInput && increaseQuantity) {
    increaseQuantity.addEventListener('click', () => {
        quantityInput.value = String((Number(quantityInput.value) || 0) + 1);
    });
}

if (quantityInput) {
    quantityInput.addEventListener('input', () => {
        quantityInput.setCustomValidity('');
    });
    quantityInput.addEventListener('change', () => {
        const quantity = Number(quantityInput.value);
        if (!Number.isSafeInteger(quantity) || quantity < 1) {
            quantityInput.value = '1';
        }
    });
}

const orderButton = document.getElementById('order-button');
if (orderButton) {
    orderButton.addEventListener('click', () => Order2WhatsApp());
}

updateFooterWhatsAppLink();
updateOpenGraphMetadata(getOrderDetails());
