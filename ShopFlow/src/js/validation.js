
import { LOW_STOCK_THRESHOLD } from "./data.js";



export function validateRequired(value) {

    if (value === null || value === undefined) {
        return false;
    }

    if (typeof value === "string" && value.trim() === "") {
        return false;
    }

    return true;

}




export function validateNumber(value) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return false;
    }

    const number = Number(value);

    return Number.isFinite(number);

}




export function validatePositiveNumber(value) {

    if (!validateNumber(value)) {
        return false;
    }

    return Number(value) >= 0;

}




export function validateInteger(value) {

    if (!validateNumber(value)) {
        return false;
    }

    return Number.isInteger(Number(value)) &&
           Number(value) >= 0;

}



export function validateProduct(product) {

    const errors = {};

    if (
        !product ||
        typeof product !== "object" ||
        Array.isArray(product)
    ) {

        return {
            isValid: false,
            errors: {
                product: "Invalid product data."
            }
        };

    }



    if (!validateRequired(product.name)) {

        errors.name = "Product name is required.";

    }



    const allowedCategories = [
        "Bakery",
        "Beverages",
        "Pantry",
        "Produce"
    ];

    if (!allowedCategories.includes(product.category)) {

        errors.category = "Please select a valid category.";

    }



    if (!validatePositiveNumber(product.price)) {

        errors.price = "Price must be a valid non-negative number.";

    }



    if (!validateInteger(product.stock)) {

        errors.stock = "Stock must be a non-negative whole number.";

    }



    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };

}




export function validateCartItem(cartItem, products) {

    const errors = {};



    if (
        !cartItem ||
        typeof cartItem !== "object" ||
        Array.isArray(cartItem)
    ) {

        return {
            isValid: false,
            errors: {
                cartItem: "Invalid cart item."
            }
        };

    }



    if (!validateRequired(cartItem.productId)) {

        errors.productId = "Product ID is required.";

    }



    if (
        !validateNumber(cartItem.quantity) ||
        !Number.isInteger(Number(cartItem.quantity)) ||
        Number(cartItem.quantity) <= 0
    ) {

        errors.quantity = "Quantity must be a positive whole number.";

    }



    const product = Array.isArray(products)
        ? products.find(item => item.id === cartItem.productId)
        : undefined;


    if (!product) {

        errors.productId = "Product does not exist.";

    } else if (
        validateNumber(cartItem.quantity) &&
        Number.isInteger(Number(cartItem.quantity)) &&
        Number(cartItem.quantity) > product.stock
    ) {

        errors.quantity = "Quantity exceeds available stock.";

    }



    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };

}
