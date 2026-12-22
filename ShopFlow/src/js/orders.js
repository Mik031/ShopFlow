
import { products as initialProducts } from "./data.js";

import {
    loadProducts,
    loadOrders,
    loadCart,
    saveProducts,
    saveOrders,
    saveCart
} from "./storage.js";


// ============================================
// DOM ELEMENTS
// ============================================

const orderList = document.getElementById("order-list");
const ordersEmpty = document.getElementById("orders-empty");

const mobileOrderList = document.getElementById("mobile-order-list");
const mobileOrdersEmpty = document.getElementById("mobile-orders-empty");

const completedRevenue = document.getElementById("completed-revenue");

const cartList = document.getElementById("cart-list");
const cartEmpty = document.getElementById("cart-empty");
const cartError = document.getElementById("cart-error");

const cartSubtotal = document.getElementById("cart-subtotal");
const cartTotal = document.getElementById("cart-total");

const productSelect = document.getElementById("product-select");
const addProductButton = document.getElementById("add-product");

const orderForm = document.getElementById("order-form");
const orderChannel = document.getElementById("order-channel");

const cancelDialog = document.getElementById("cancel-dialog");
const confirmCancelButton = document.getElementById("confirm-cancel");
const keepOrderButton = document.getElementById("keep-order");


// ============================================
// APPLICATION DATA
// ============================================

// Load products.

const savedProducts = loadProducts(initialProducts);

let products = Array.isArray(savedProducts)
    ? savedProducts
    : structuredClone(initialProducts);


// Load orders.

const savedOrders = loadOrders([]);

let orders = Array.isArray(savedOrders)
    ? savedOrders
    : [];

let selectedOrderId = null;


// ============================================
// CART INITIALIZATION
// ============================================

// The cart starts empty when there is no saved cart.

const savedCart = loadCart([]);

const cart = new Map();

let removedInvalidCartItems = false;


// Validate and restore saved cart items.

if (Array.isArray(savedCart)) {

    savedCart.forEach(item => {

        if (
            !item ||
            typeof item.productId !== "string" ||
            !Number.isInteger(item.quantity) ||
            item.quantity <= 0
        ) {

            removedInvalidCartItems = true;

            return;

        }

        const product = products.find(product => {

            return product.id === item.productId;

        });

        if (!product) {

            removedInvalidCartItems = true;

            return;

        }

        const currentQuantity = cart.get(item.productId) ?? 0;

        const newQuantity = currentQuantity + item.quantity;

        if (newQuantity > product.stock) {

            cart.set(item.productId, product.stock);

            removedInvalidCartItems = true;

            return;

        }

        cart.set(item.productId, newQuantity);

    });

} else {

    removedInvalidCartItems = true;

}


// ============================================
// HELPER FUNCTIONS
// ============================================

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-US", {

        style: "currency",
        currency: "USD"

    }).format(Number(amount) || 0);

}


function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"

        };

        return entities[character];

    });

}


function findProduct(productId) {

    return products.find(product => {

        return product.id === productId;

    }) ?? null;

}


function isValidProduct(product) {

    return (
        product &&
        typeof product.id === "string" &&
        typeof product.name === "string" &&
        Number.isFinite(Number(product.price)) &&
        Number(product.price) >= 0 &&
        Number.isInteger(product.stock) &&
        product.stock >= 0
    );

}


function getOrderStatus(order) {

    return ["pending", "completed", "cancelled"].includes(order.status)
        ? order.status
        : "pending";

}


// ============================================
// STORAGE FUNCTIONS
// ============================================

function persistProducts() {

    return saveProducts(products);

}


function persistOrders() {

    return saveOrders(orders);

}


function persistCart() {

    const cartItems = [...cart].map(([productId, quantity]) => {

        return {
            productId,
            quantity
        };

    });

    return saveCart(cartItems);

}


// ============================================
// CART ERROR FUNCTIONS
// ============================================

function showCartError(message) {

    cartError.textContent = message;

    cartError.classList.remove("hidden");

}


function hideCartError() {

    cartError.textContent = "";

    cartError.classList.add("hidden");

}


// ============================================
// PRODUCT SELECTOR
// ============================================

function renderProductOptions() {

    productSelect.innerHTML = `
        <option value="">Select a product</option>
    `;

    products.forEach(product => {

        if (!isValidProduct(product)) {
            return;
        }

        const option = document.createElement("option");

        option.value = product.id;

        option.textContent =
            `${product.name} — ${formatCurrency(product.price)} (${product.stock} available)`;

        option.disabled = product.stock === 0;

        productSelect.appendChild(option);

    });

}


// ============================================
// CART CALCULATIONS
// ============================================

function getCartSubtotal() {

    let subtotal = 0;

    cart.forEach((quantity, productId) => {

        const product = findProduct(productId);

        if (!product) {
            return;
        }

        subtotal += Number(product.price) * quantity;

    });

    return subtotal;

}


function getCartQuantity() {

    let totalQuantity = 0;

    cart.forEach(quantity => {

        totalQuantity += quantity;

    });

    return totalQuantity;

}


// ============================================
// ADD PRODUCT TO CART
// ============================================

function addProductToCart() {

    hideCartError();

    const productId = productSelect.value;

    if (!productId) {

        showCartError("Please select a product.");

        return;

    }

    const product = findProduct(productId);

    if (!product || !isValidProduct(product)) {

        showCartError("Product could not be found.");

        return;

    }

    if (product.stock <= 0) {

        showCartError("This product is out of stock.");

        return;

    }

    updateCartQuantity(productId, 1);

}


// ============================================
// CART QUANTITY UPDATE
// ============================================

function updateCartQuantity(productId, change) {

    const product = findProduct(productId);

    if (!product) {

        showCartError("Product could not be found.");

        return;

    }

    const currentQuantity = cart.get(productId) ?? 0;

    const newQuantity = currentQuantity + change;

    if (newQuantity < 0) {
        return;
    }

    if (newQuantity > product.stock) {

        showCartError(
            `Only ${product.stock} units of ${product.name} are available.`
        );

        return;

    }

    const previousQuantity = currentQuantity;

    if (newQuantity === 0) {

        cart.delete(productId);

    } else {

        cart.set(productId, newQuantity);

    }

    if (!persistCart()) {

        if (previousQuantity === 0) {

            cart.delete(productId);

        } else {

            cart.set(productId, previousQuantity);

        }

        showCartError(
            "Unable to save your cart. Please try again."
        );

        return;

    }

    hideCartError();

    renderCart();

}


// ============================================
// CART RENDERING
// ============================================

function renderCart() {

    // Remove old product elements.

    cartList.querySelectorAll("[data-product-id]").forEach(item => {

        item.remove();

    });


    // Display empty state.

    cartEmpty.classList.toggle(
        "hidden",
        cart.size !== 0
    );


    // Render cart products.

    cart.forEach((quantity, productId) => {

        const product = findProduct(productId);

        if (!product) {
            return;
        }

        const item = document.createElement("li");

        item.className =
            "flex items-center justify-between gap-3 py-3";

        item.dataset.productId = productId;

        item.dataset.price = product.price;

        item.innerHTML = `

            <span class="min-w-0">

                <span class="block">
                    ${escapeHTML(product.name)}
                </span>

                <span class="text-ink/45">
                    ${formatCurrency(product.price)}
                </span>

            </span>

            <span class="flex shrink-0 items-center gap-2">

                <button
                    type="button"
                    data-action="qty-down"
                    data-id="${escapeHTML(productId)}"
                    class="grid size-7 place-items-center rounded-full border border-ink/15 transition hover:bg-ivory"
                    aria-label="Decrease quantity">

                    −

                </button>

                <span
                    class="w-4 text-center tabular-nums"
                    data-qty="${quantity}">

                    ${quantity}

                </span>

                <button
                    type="button"
                    data-action="qty-up"
                    data-id="${escapeHTML(productId)}"
                    class="grid size-7 place-items-center rounded-full border border-ink/15 transition hover:bg-ivory"
                    aria-label="Increase quantity">

                    +

                </button>

            </span>

        `;

        cartList.appendChild(item);

    });


    // Calculate totals.

    const subtotal = getCartSubtotal();

    cartSubtotal.textContent = formatCurrency(subtotal);

    cartTotal.textContent = formatCurrency(subtotal);

}


// ============================================
// ORDER ID GENERATION
// ============================================

function generateOrderId() {

    const highestNumber = orders.reduce((highest, order) => {

        const match = String(order.id).match(/^SF-(\d+)$/);

        const number = match ? Number(match[1]) : 0;

        return Math.max(highest, number);

    }, 1048);

    return `SF-${highestNumber + 1}`;

}


// ============================================
// CART VALIDATION
// ============================================

function validateCart() {

    if (cart.size === 0) {

        showCartError("Your cart is empty.");

        return false;

    }

    for (const [productId, quantity] of cart) {

        const product = findProduct(productId);

        if (!product || !isValidProduct(product)) {

            showCartError(
                "One or more products are unavailable. Please check your cart."
            );

            return false;

        }

        if (
            !Number.isInteger(quantity) ||
            quantity <= 0 ||
            quantity > product.stock
        ) {

            showCartError(
                `Insufficient stock for ${product.name}. Available stock: ${product.stock}.`
            );

            return false;

        }

    }

    return true;

}


// ============================================
// CREATE ORDER
// ============================================

function createOrder() {

    hideCartError();

    if (!validateCart()) {
        return false;
    }


    // Prepare order items.

    const orderItems = [];

    let total = 0;

    for (const [productId, quantity] of cart) {

        const product = findProduct(productId);

        const itemTotal = Number(product.price) * quantity;

        orderItems.push({

            productId: product.id,

            name: product.name,

            price: Number(product.price),

            quantity,

            subtotal: itemTotal

        });

        total += itemTotal;

    }


    // Save previous application data.

    const previousProducts = structuredClone(products);

    const previousOrders = structuredClone(orders);


    // Deduct inventory.

    for (const item of orderItems) {

        const product = findProduct(item.productId);

        product.stock -= item.quantity;

    }


    // Create new order.

    const newOrder = {

        id: generateOrderId(),

        channel: orderChannel.value,

        items: orderItems,

        total,

        status: "pending",

        date: new Date().toISOString(),

        stockDeducted: true

    };


    // Add new order.

    orders.unshift(newOrder);


    // Save products first.

    if (!persistProducts()) {

        products = previousProducts;

        orders = previousOrders;

        showCartError(
            "Unable to update inventory. Order was not placed."
        );

        return false;

    }


    // Save orders.

    if (!persistOrders()) {

        products = previousProducts;

        orders = previousOrders;

        saveProducts(previousProducts);

        showCartError(
            "Unable to save the order. Please try again."
        );

        return false;

    }


    // Clear saved cart.

    if (!saveCart([])) {

        products = previousProducts;

        orders = previousOrders;

        saveProducts(previousProducts);

        saveOrders(previousOrders);

        showCartError(
            "Unable to clear the cart. The order was rolled back."
        );

        return false;

    }


    // Clear in-memory cart after successful saving.

    cart.clear();


    // Update interface.

    renderProductOptions();

    renderCart();

    renderOrders();

    hideCartError();

    return true;

}


// ============================================
// ORDER CANCELLATION
// ============================================

function selectOrder(orderId) {

    const order = orders.find(item => {

        return item.id === orderId;

    });

    if (!order || getOrderStatus(order) !== "pending") {

        return false;

    }

    selectedOrderId = orderId;

    return true;

}


function cancelOrder() {

    if (!selectedOrderId) {
        return false;
    }

    const order = orders.find(item => {

        return item.id === selectedOrderId;

    });

    if (!order || getOrderStatus(order) !== "pending") {

        return false;

    }


    // Save previous data.

    const previousProducts = structuredClone(products);

    const previousOrders = structuredClone(orders);


    // Restore inventory only once.

    if (order.stockDeducted === true) {

        for (const item of order.items) {

            const product = findProduct(item.productId);

            if (product && Number.isInteger(item.quantity)) {

                product.stock += item.quantity;

            }

        }

    }


    // Update order status.

    order.status = "cancelled";

    order.stockDeducted = false;


    // Save inventory.

    if (!persistProducts()) {

        products = previousProducts;

        orders = previousOrders;

        showCartError(
            "Unable to restore inventory. Please try again."
        );

        return false;

    }


    // Save order status.

    if (!persistOrders()) {

        products = previousProducts;

        orders = previousOrders;

        saveProducts(previousProducts);

        showCartError(
            "Unable to cancel the order. Please try again."
        );

        return false;

    }


    // Clear selected order.

    selectedOrderId = null;


    // Update interface.

    renderProductOptions();

    renderOrders();

    return true;

}


// ============================================
// ORDER DISPLAY
// ============================================

function getCompletedRevenue() {

    return orders.reduce((total, order) => {

        if (getOrderStatus(order) === "completed") {

            return total + Number(order.total || 0);

        }

        return total;

    }, 0);

}


function getStatusClasses(status) {

    if (status === "completed") {

        return "bg-green-100 text-green-800";

    }

    if (status === "cancelled") {

        return "bg-red-100 text-red-700";

    }

    return "bg-amber-100 text-amber-800";

}


function getStatusLabel(status) {

    return status.charAt(0).toUpperCase() + status.slice(1);

}


function getOrderItemNames(order) {

    if (!Array.isArray(order.items)) {

        return "No items";

    }

    return order.items.map(item => {

        return `${item.name} ×${item.quantity}`;

    }).join(", ");

}


// ============================================
// DESKTOP ORDER RENDERING
// ============================================

function renderDesktopOrders() {

    orderList.querySelectorAll("tr[data-id]").forEach(row => {

        row.remove();

    });


    ordersEmpty.classList.toggle(
        "hidden",
        orders.length !== 0
    );


    orders.forEach(order => {

        const status = getOrderStatus(order);

        const row = document.createElement("tr");

        row.dataset.id = order.id;

        row.dataset.status = status;

        row.dataset.total = order.total;


        const textClass = status === "cancelled"
            ? "text-ink/40"
            : "text-ink";


        const itemNames = getOrderItemNames(order);


        const actionButton = status === "pending"

            ? `

                <button
                    type="button"
                    class="text-ink/70 transition-colors hover:text-red-700"
                    data-action="cancel"
                    data-id="${escapeHTML(order.id)}">

                    Cancel

                </button>

            `

            : `<span class="text-ink/30">—</span>`;


        row.innerHTML = `

            <td class="px-5 py-4 sm:px-6 ${textClass}">

                <span class="block">
                    ${escapeHTML(order.id)}
                </span>

                <span class="text-xs text-ink/45">
                    ${escapeHTML(order.channel)}
                </span>

            </td>

            <td class="px-3 py-4 ${textClass}">
                ${escapeHTML(itemNames)}
            </td>

            <td class="px-3 py-4 tabular-nums ${textClass}">
                ${formatCurrency(order.total)}
            </td>

            <td class="px-3 py-4">

                <span class="rounded-full px-2.5 py-1 text-xs ${getStatusClasses(status)}">

                    ${escapeHTML(getStatusLabel(status))}

                </span>

            </td>

            <td class="px-5 py-4 text-right sm:px-6">
                ${actionButton}
            </td>

        `;

        orderList.appendChild(row);

    });

}


// ============================================
// MOBILE ORDER RENDERING
// ============================================

function renderMobileOrders() {

    mobileOrderList.querySelectorAll("article[data-id]").forEach(card => {

        card.remove();

    });


    mobileOrdersEmpty.classList.toggle(
        "hidden",
        orders.length !== 0
    );


    orders.forEach(order => {

        const status = getOrderStatus(order);

        const card = document.createElement("article");

        card.dataset.id = order.id;

        card.dataset.status = status;

        card.dataset.total = order.total;

        card.className =
            "rounded-2xl border border-ink/10 bg-ivory/50 p-4";


        const itemNames = getOrderItemNames(order);

        const textClass = status === "cancelled"
            ? "text-ink/40"
            : "text-ink";


        const actionContent = status === "pending"

            ? `

                <button
                    type="button"
                    data-action="cancel"
                    data-id="${escapeHTML(order.id)}"
                    class="text-sm text-red-600 transition hover:text-red-800">

                    Cancel order

                </button>

            `

            : `

                <span class="text-xs text-ink/40">

                    ${status === "cancelled"
                        ? "Order cancelled"
                        : "No action required"}

                </span>

            `;


        card.innerHTML = `

            <div class="flex items-start justify-between gap-3">

                <div>

                    <h3 class="font-medium ${textClass}">
                        ${escapeHTML(order.id)}
                    </h3>

                    <p class="mt-1 text-xs text-ink/45">
                        ${escapeHTML(order.channel)}
                    </p>

                </div>

                <span class="shrink-0 rounded-full px-2.5 py-1 text-xs ${getStatusClasses(status)}">

                    ${escapeHTML(getStatusLabel(status))}

                </span>

            </div>


            <div class="mt-4 grid grid-cols-2 gap-4">

                <div>

                    <p class="text-xs text-ink/45">
                        Items
                    </p>

                    <p class="mt-1 text-sm ${textClass}">
                        ${escapeHTML(itemNames)}
                    </p>

                </div>


                <div>

                    <p class="text-xs text-ink/45">
                        Total
                    </p>

                    <p class="mt-1 text-sm font-medium tabular-nums ${textClass}">
                        ${formatCurrency(order.total)}
                    </p>

                </div>

            </div>


            <div class="mt-4 flex justify-end border-t border-ink/10 pt-3">

                ${actionContent}

            </div>

        `;

        mobileOrderList.appendChild(card);

    });

}


// ============================================
// RENDER ALL ORDERS
// ============================================

function renderOrders() {

    renderDesktopOrders();

    renderMobileOrders();

    completedRevenue.textContent = formatCurrency(
        getCompletedRevenue()
    );

}


// ============================================
// EVENT LISTENERS
// ============================================


// Add product button.

addProductButton.addEventListener("click", addProductToCart);


// Cart quantity controls.

cartList.addEventListener("click", event => {

    const button = event.target.closest("[data-action]");

    if (!button) {
        return;
    }

    const productId = button.dataset.id;

    const action = button.dataset.action;

    if (action === "qty-up") {

        updateCartQuantity(productId, 1);

    }

    if (action === "qty-down") {

        updateCartQuantity(productId, -1);

    }

});


// Submit order form.

orderForm.addEventListener("submit", event => {

    event.preventDefault();

    createOrder();

});


// Handle cancellation clicks.

function handleCancelClick(event) {

    const button = event.target.closest('[data-action="cancel"]');

    if (!button) {
        return;
    }

    const orderId = button.dataset.id;

    const isSelected = selectOrder(orderId);

    if (isSelected) {

        cancelDialog.showModal();

    }

}


// Desktop cancellation.

orderList.addEventListener("click", handleCancelClick);


// Mobile cancellation.

mobileOrderList.addEventListener("click", handleCancelClick);


// Confirm cancellation.

confirmCancelButton.addEventListener("click", () => {

    const cancelled = cancelOrder();

    if (cancelled) {

        cancelDialog.close();

        hideCartError();

    }

});


// Keep order.

keepOrderButton.addEventListener("click", () => {

    selectedOrderId = null;

    cancelDialog.close();

});


// Clear selection when dialog closes.

cancelDialog.addEventListener("close", () => {

    selectedOrderId = null;

});


// ============================================
// INITIALIZATION
// ============================================

function initializeOrders() {

    // Remove invalid saved cart items.

    if (removedInvalidCartItems) {

        persistCart();

    }

    // Ensure an empty cart is saved on first visit.

    if (savedCart.length === 0) {

        persistCart();

    }

    renderProductOptions();

    renderCart();

    renderOrders();


    if (removedInvalidCartItems) {

        showCartError(
            "Some unavailable products were removed from your cart."
        );

    }

    console.log("ShopFlow Orders initialized.");

}


initializeOrders();
