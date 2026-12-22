
import {
    products as initialProducts,
    orders as initialOrders,
    LOW_STOCK_THRESHOLD
} from "./data.js";

import {
    STORAGE_KEYS,
    loadData,
    saveData
} from "./storage.js";

import {
    getTotalStock
} from "./inventory.js";


// =====================================
// APPLICATION INITIALIZATION
// =====================================

function initializeApp() {

    loadApplicationData();

    initializeDashboard();

}


// =====================================
// LOAD APPLICATION DATA
// =====================================

function loadApplicationData() {

    try {

        const savedProducts = loadData(
            STORAGE_KEYS.PRODUCTS,
            initialProducts
        );

        const savedOrders = loadData(
            STORAGE_KEYS.ORDERS,
            initialOrders
        );


        // Validate product data.

        if (!Array.isArray(savedProducts)) {

            console.warn("Invalid product data. Restoring initial products.");

            saveData(
                STORAGE_KEYS.PRODUCTS,
                initialProducts
            );

        } else if (
            localStorage.getItem(STORAGE_KEYS.PRODUCTS) === null
        ) {

            saveData(
                STORAGE_KEYS.PRODUCTS,
                initialProducts
            );

        }


        // Validate order data.

        if (!Array.isArray(savedOrders)) {

            console.warn("Invalid order data. Restoring initial orders.");

            saveData(
                STORAGE_KEYS.ORDERS,
                initialOrders
            );

        } else if (
            localStorage.getItem(STORAGE_KEYS.ORDERS) === null
        ) {

            saveData(
                STORAGE_KEYS.ORDERS,
                initialOrders
            );

        }

    } catch (error) {

        console.error(
            "Unable to initialize application data:",
            error
        );

    }

}


// =====================================
// DASHBOARD INITIALIZATION
// =====================================

function initializeDashboard() {

    const productElement = document.getElementById(
        "stat-products"
    );

    const inventoryElement = document.getElementById(
        "stat-inventory"
    );

    const orderElement = document.getElementById(
        "stat-orders"
    );

    const revenueElement = document.getElementById(
        "stat-revenue"
    );

    const lowStockElement = document.getElementById(
        "stat-low"
    );


    // Stop if dashboard elements do not exist.

    if (!productElement) {
        return;
    }


    // Load current data safely.

    const currentProducts = loadData(
        STORAGE_KEYS.PRODUCTS,
        initialProducts
    );

    const currentOrders = loadData(
        STORAGE_KEYS.ORDERS,
        initialOrders
    );


    // Validate loaded data.

    const validProducts = Array.isArray(currentProducts)
        ? currentProducts
        : [];

    const validOrders = Array.isArray(currentOrders)
        ? currentOrders
        : [];


    // Calculate dashboard statistics.

    const totalProducts = validProducts.length;

    const totalStock = getTotalStock(validProducts);

    const inventoryValue = validProducts.reduce(
        (total, product) => {

            return total + (
                Number(product.price) * Number(product.stock)
            );

        },
        0
    );


    const lowStockCount = validProducts.filter(
        product => {

            return (
                product.stock > 0 &&
                product.stock <= LOW_STOCK_THRESHOLD
            );

        }
    ).length;


    // Update dashboard.

    productElement.textContent = totalProducts;


    if (inventoryElement) {

        inventoryElement.textContent =
            `$${inventoryValue.toFixed(2)}`;

    }


    if (orderElement) {

        orderElement.textContent = validOrders.length;

    }


    if (revenueElement) {

        const revenue = validOrders
            .filter(order => order.status === "completed")
            .reduce((total, order) => {

                return total + Number(order.total || 0);

            }, 0);

        revenueElement.textContent =
            `$${revenue.toFixed(2)}`;

    }


    if (lowStockElement) {

        lowStockElement.textContent = lowStockCount;

    }


    console.log("ShopFlow initialized successfully.");

}


// =====================================
// START APPLICATION
// =====================================

initializeApp();
