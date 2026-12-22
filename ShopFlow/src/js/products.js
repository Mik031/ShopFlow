
import {
    products as initialProducts,
    LOW_STOCK_THRESHOLD
} from "./data.js";

import {
    formatCurrency,
    generateId,
    escapeHTML
} from "./utils.js";

import {
    STORAGE_KEYS,
    loadData,
    saveProducts
} from "./storage.js";

import {
    validateProduct
} from "./validation.js";


const searchInput = document.querySelector("#product-search");
const categoryFilter = document.querySelector("#category-filter");
const sortSelect = document.querySelector("#sort-price");

const productList = document.querySelector("#product-list");
const mobileProductList = document.querySelector("#mobile-product-list");
const productCount = document.querySelector("#product-count");

const emptyProductRow = document.querySelector("#products-empty");

const productForm = document.querySelector("#product-form");
const productDialog = document.querySelector("#product-dialog");
const productError = document.querySelector("#product-error");

const editForm = document.querySelector("#edit-form");
const editDialog = document.querySelector("#edit-dialog");
const editError = document.querySelector("#edit-error");

const deleteDialog = document.querySelector("#delete-dialog");
const confirmDeleteButton = document.querySelector("#confirm-delete");


const savedProducts = loadData(
    STORAGE_KEYS.PRODUCTS,
    initialProducts
);

let products = Array.isArray(savedProducts)
    ? savedProducts
    : [...initialProducts];

let selectedProductId = null;


function getProductStatus(stock) {

    if (stock === 0) {
        return "Out of stock";
    }

    if (stock <= LOW_STOCK_THRESHOLD) {
        return "Low stock";
    }

    return "In stock";

}


function getStockClasses(stock) {

    if (stock === 0) {
        return "bg-red-100 text-red-700";
    }

    if (stock <= LOW_STOCK_THRESHOLD) {
        return "bg-amber-100 text-amber-700";
    }

    return "bg-sage/10 text-sage";

}


function persistProducts() {

    const saved = saveProducts(products);

    if (!saved) {

        console.error("Failed to save products.");

        return false;

    }

    return true;

}


function renderProductTable(productItems) {

    const productRows = productItems.map(product => {

        const id = escapeHTML(product.id);
        const name = escapeHTML(product.name);
        const category = escapeHTML(product.category);

        const price = Number(product.price);
        const stock = Number(product.stock);

        const formattedPrice = formatCurrency(price);

        const status = getProductStatus(stock);
        const statusClasses = getStockClasses(stock);

        return `

            <tr
                data-id="${id}"
                data-name="${name}"
                data-category="${category}"
                data-price="${price}"
                data-stock="${stock}"
            >

                <td class="px-5 py-4">
                    <span class="block">${name}</span>
                </td>

                <td class="px-3 py-4 text-ink/70">
                    ${category}
                </td>

                <td class="px-3 py-4 tabular-nums">
                    ${formattedPrice}
                </td>

                <td class="px-3 py-4 tabular-nums">
                    ${stock}
                </td>

                <td class="px-3 py-4">
                    <span class="rounded-full px-3 py-1 text-xs ${statusClasses}">
                        ${status}
                    </span>
                </td>

                <td class="whitespace-nowrap px-5 py-4 text-right">

                    <button
                        type="button"
                        class="px-2 text-ink/80 hover:text-sage"
                        data-action="edit"
                        data-id="${id}"
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        class="px-2 text-ink/45 hover:text-red-700"
                        data-action="delete"
                        data-id="${id}"
                    >
                        Delete
                    </button>

                </td>

            </tr>

        `;

    }).join("");

    productList.innerHTML = productRows;

    if (emptyProductRow) {

        emptyProductRow.classList.toggle(
            "hidden",
            productItems.length !== 0
        );

        productList.append(emptyProductRow);

    }

}


function renderMobileProducts(productItems) {

    mobileProductList.innerHTML = productItems.map(product => {

        const id = escapeHTML(product.id);
        const name = escapeHTML(product.name);
        const category = escapeHTML(product.category);

        const price = formatCurrency(
            Number(product.price)
        );

        const stock = Number(product.stock);

        const status = getProductStatus(stock);
        const statusClasses = getStockClasses(stock);

        return `

            <article
                data-id="${id}"
                class="rounded-2xl border border-ink/10 bg-ivory/50 p-4"
            >

                <div class="flex items-start justify-between gap-3">

                    <div class="min-w-0">
                        <h3 class="font-medium">${name}</h3>
                    </div>

                    <span class="shrink-0 rounded-full px-3 py-1 text-xs ${statusClasses}">
                        ${status}
                    </span>

                </div>

                <div class="mt-4 grid grid-cols-2 gap-4">

                    <div>
                        <p class="text-xs text-ink/45">Category</p>
                        <p class="mt-1 text-sm">${category}</p>
                    </div>

                    <div>
                        <p class="text-xs text-ink/45">Price</p>
                        <p class="mt-1 text-sm tabular-nums">${price}</p>
                    </div>

                    <div>
                        <p class="text-xs text-ink/45">Stock</p>
                        <p class="mt-1 text-sm tabular-nums">${stock}</p>
                    </div>

                </div>

                <div class="mt-4 flex justify-end gap-3 border-t border-ink/10 pt-3">

                    <button
                        type="button"
                        class="text-sm text-ink/80 hover:text-sage"
                        data-action="edit"
                        data-id="${id}"
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        class="text-sm text-red-700"
                        data-action="delete"
                        data-id="${id}"
                    >
                        Delete
                    </button>

                </div>

            </article>

        `;

    }).join("");

}


function renderProductCount(productItems) {

    const totalProducts = products.length;
    const visibleProducts = productItems.length;

    productCount.textContent =
        `Showing ${visibleProducts} of ${totalProducts} products`;

}


function renderProducts(productItems = products) {

    renderProductTable(productItems);

    renderMobileProducts(productItems);

    renderProductCount(productItems);

}


function searchProducts(productItems, searchTerm) {

    return productItems.filter(product => {

        return product.name
            .toLowerCase()
            .includes(searchTerm);

    });

}


function filterProductsByCategory(productItems, category) {

    if (!category) {
        return productItems;
    }

    return productItems.filter(product => {

        return product.category === category;

    });

}


function sortProductsByPrice(productItems, sortOrder) {

    const sortedProducts = [...productItems];

    if (sortOrder === "asc") {

        sortedProducts.sort((a, b) => {

            return Number(a.price) - Number(b.price);

        });

    }

    if (sortOrder === "desc") {

        sortedProducts.sort((a, b) => {

            return Number(b.price) - Number(a.price);

        });

    }

    return sortedProducts;

}


function applyProductFilters() {

    const searchTerm = searchInput.value
        .trim()
        .toLowerCase();

    const selectedCategory = categoryFilter.value;
    const selectedSort = sortSelect.value;

    let filteredProducts = [...products];

    filteredProducts = searchProducts(
        filteredProducts,
        searchTerm
    );

    filteredProducts = filterProductsByCategory(
        filteredProducts,
        selectedCategory
    );

    filteredProducts = sortProductsByPrice(
        filteredProducts,
        selectedSort
    );

    renderProducts(filteredProducts);

}


function getProductFormData(form) {

    const formData = new FormData(form);

    return {

        name: String(formData.get("name") ?? "").trim(),

        category: String(formData.get("category") ?? ""),

        price: Number(formData.get("price")),

        stock: Number(formData.get("stock"))

    };

}

function showValidationErrors(errorElement, errors) {

    const messages = Object.values(errors);

    errorElement.textContent = messages.join(" ");

    errorElement.classList.remove("hidden");

}


function clearValidationErrors(errorElement) {

    errorElement.textContent = "";

    errorElement.classList.add("hidden");

}


function addProduct(productData) {

    const validation = validateProduct(productData);

    if (!validation.isValid) {

        showValidationErrors(
            productError,
            validation.errors
        );

        return false;

    }

    const newProduct = {

        id: generateId("product"),

        ...productData

    };

    products.push(newProduct);

    if (!persistProducts()) {

        products.pop();

        productError.textContent =
            "Unable to save the product. Please try again.";

        productError.classList.remove("hidden");

        return false;

    }

    applyProductFilters();

    return true;

}

function updateProduct(productId, updatedData) {

    const validation = validateProduct(updatedData);

    if (!validation.isValid) {

        showValidationErrors(
            editError,
            validation.errors
        );

        return false;

    }

    const productIndex = products.findIndex(product => {

        return product.id === productId;

    });

    if (productIndex === -1) {

        console.error("Product not found.");

        return false;

    }

    const previousProduct = products[productIndex];

    const updatedProduct = {

        ...previousProduct,

        ...updatedData

    };

    products[productIndex] = updatedProduct;

    if (!persistProducts()) {

        products[productIndex] = previousProduct;

        editError.textContent =
            "Unable to update the product. Please try again.";

        editError.classList.remove("hidden");

        return false;

    }

    applyProductFilters();

    return true;

}


function deleteProduct(productId) {

    const productIndex = products.findIndex(product => {

        return product.id === productId;

    });

    if (productIndex === -1) {

        console.error("Product not found.");

        return false;

    }

    const deletedProduct = products[productIndex];

    products.splice(productIndex, 1);

    if (!persistProducts()) {

        products.splice(
            productIndex,
            0,
            deletedProduct
        );

        console.error("Unable to delete product.");

        return false;

    }

    applyProductFilters();

    return true;

}


function openEditDialog(productId) {

    const product = products.find(item => {

        return item.id === productId;

    });

    if (!product) {
        return;
    }

    document.querySelector("#edit-name").value =
        product.name;

    document.querySelector("#edit-category").value =
        product.category;

    document.querySelector("#edit-price").value =
        product.price;

    document.querySelector("#edit-stock").value =
        product.stock;

    editForm.dataset.productId = productId;

    clearValidationErrors(editError);

    editDialog.showPopover();

}


function openDeleteDialog(productId) {

    const product = products.find(item => {

        return item.id === productId;

    });

    if (!product) {
        return;
    }

    selectedProductId = productId;

    deleteDialog.showPopover();

}


function handleProductActions(event) {

    const button = event.target.closest("[data-action]");

    if (!button) {
        return;
    }

    const action = button.dataset.action;
    const productId = button.dataset.id;

    if (action === "edit") {

        openEditDialog(productId);

    }

    if (action === "delete") {

        openDeleteDialog(productId);

    }

}


searchInput.addEventListener("input", () => {

    applyProductFilters();

});


categoryFilter.addEventListener("change", () => {

    applyProductFilters();

});


sortSelect.addEventListener("change", () => {

    applyProductFilters();

});


productForm.addEventListener("submit", event => {

    event.preventDefault();

    clearValidationErrors(productError);

    const productData = getProductFormData(productForm);

    const success = addProduct(productData);

    if (!success) {
        return;
    }

    productForm.reset();

    productDialog.hidePopover();

});


editForm.addEventListener("submit", event => {

    event.preventDefault();

    clearValidationErrors(editError);

    const productId = editForm.dataset.productId;

    const updatedData = getProductFormData(editForm);

    const success = updateProduct(
        productId,
        updatedData
    );

    if (!success) {
        return;
    }

    editDialog.hidePopover();

});


productList.addEventListener(
    "click",
    handleProductActions
);


mobileProductList.addEventListener(
    "click",
    handleProductActions
);


confirmDeleteButton.addEventListener("click", () => {

    if (!selectedProductId) {
        return;
    }

    const success = deleteProduct(selectedProductId);

    if (!success) {
        return;
    }

    selectedProductId = null;

    deleteDialog.hidePopover();

});


function initializeProductsPage() {

    renderProducts();

}


initializeProductsPage();
