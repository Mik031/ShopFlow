
import { LOW_STOCK_THRESHOLD } from "./data.js";

import { getStockStatus } from "./utils.js";




export function getTotalStock(products) {

    return products.reduce((total, product) => {

        return total + product.stock;

    }, 0);

}



export function getTotalProducts(products) {

    return products.length;

}




export function getLowStockProducts(products) {

    return products.filter(product => {

        return (
            product.stock > 0 &&
            product.stock <= LOW_STOCK_THRESHOLD
        );

    });

}




export function getOutOfStockProducts(products) {

    return products.filter(product => {

        return product.stock === 0;

    });

}



export function getInStockProducts(products) {

    return products.filter(product => {

        return getStockStatus(product.stock) === "in-stock";

    });

}




export function getTotalInventoryValue(products) {

    return products.reduce((total, product) => {

        return total + (product.price * product.stock);

    }, 0);

}


// 7. GET PRODUCT BY ID

export function getProductById(products, productId) {

    return products.find(product => {

        return product.id === productId;

    }) ?? null;

}


// 8. CHECK AVAILABLE STOCK

export function hasAvailableStock(products, productId, quantity) {

    const product = getProductById(products, productId);

    if (!product || !Number.isInteger(quantity) || quantity <= 0) {

        return false;

    }

    return product.stock >= quantity;

}


// 9. UPDATE PRODUCT STOCK

export function updateProductStock(products, productId, quantity) {

    const product = getProductById(products, productId);

    if (!product) {

        return false;

    }

    if (!Number.isInteger(quantity) || quantity < 0) {

        return false;

    }

    product.stock = quantity;

    return true;

}


// 10. REDUCE PRODUCT STOCK

export function reduceProductStock(products, productId, quantity) {

    const product = getProductById(products, productId);

    if (!product) {

        return false;

    }

    if (!Number.isInteger(quantity) || quantity <= 0) {

        return false;

    }

    if (product.stock < quantity) {

        return false;

    }

    product.stock -= quantity;

    return true;

}


// 11. INCREASE PRODUCT STOCK

export function increaseProductStock(products, productId, quantity) {

    const product = getProductById(products, productId);

    if (!product) {

        return false;

    }

    if (!Number.isInteger(quantity) || quantity <= 0) {

        return false;

    }

    product.stock += quantity;

    return true;

}
