


export const STORAGE_KEYS = {

    PRODUCTS: "shopflow_products",

    CART: "shopflow_cart",

    ORDERS: "shopflow_orders"

};



export function saveData(key, data) {

    try {

        const jsonData = JSON.stringify(data);

        localStorage.setItem(key, jsonData);

        return true;

    } catch (error) {

        console.error(
            `Failed to save data for "${key}":`,
            error
        );

        return false;

    }

}


export function loadData(key, fallback = []) {

    try {

        const savedData = localStorage.getItem(key);

        if (savedData === null) {

            return fallback;

        }

        return JSON.parse(savedData);

    } catch (error) {

        console.error(
            `Failed to load data for "${key}":`,
            error
        );

        return fallback;

    }

}




export function removeData(key) {

    try {

        localStorage.removeItem(key);

        return true;

    } catch (error) {

        console.error(
            `Failed to remove data for "${key}":`,
            error
        );

        return false;

    }

}



export function saveProducts(products) {

    return saveData(
        STORAGE_KEYS.PRODUCTS,
        products
    );

}




export function loadProducts(initialProducts) {

    return loadData(
        STORAGE_KEYS.PRODUCTS,
        initialProducts
    );

}




export function saveCart(cart) {

    return saveData(
        STORAGE_KEYS.CART,
        cart
    );

}




export function loadCart(initialCart = []) {

    return loadData(
        STORAGE_KEYS.CART,
        initialCart
    );

}




export function saveOrders(orders) {

    return saveData(
        STORAGE_KEYS.ORDERS,
        orders
    );

}



export function loadOrders(initialOrders = []) {

    return loadData(
        STORAGE_KEYS.ORDERS,
        initialOrders
    );

}


export function resetStorage() {

    const productsRemoved = removeData(
        STORAGE_KEYS.PRODUCTS
    );

    const cartRemoved = removeData(
        STORAGE_KEYS.CART
    );

    const ordersRemoved = removeData(
        STORAGE_KEYS.ORDERS
    );

    return (
        productsRemoved &&
        cartRemoved &&
        ordersRemoved
    );

}
