
import {
    LOW_STOCK_THRESHOLD,
    shopInfo
} from "./data.js";



//currency formatting
export function formatCurrency(amount, currency = shopInfo.currency) {

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount)) {
        throw new TypeError("Amount must be a valid number.");
    }

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(numericAmount);

}

//date formating
export function formatDate(dateValue, options = {}) {

    const date = new Date(dateValue);

    if (
        dateValue === null ||
        dateValue === undefined ||
        dateValue === "" ||
        Number.isNaN(date.getTime())
    ) {
        return "Invalid date";
    }

    const defaultOptions = {
        year: "numeric",
        month: "short",
        day: "numeric"
    };

    return new Intl.DateTimeFormat(
        "en-US",
        {
            ...defaultOptions,
            ...options
        }
    ).format(date);

}


export function generateId(prefix = "id") {

    let uniqueId;

    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {

        uniqueId = crypto.randomUUID();

    } else {

        uniqueId =
            Date.now() +
            "-" +
            Math.random().toString(16).slice(2);

    }

    return `${prefix}-${uniqueId}`;

}




export function getStockStatus(
    stock,
    threshold = LOW_STOCK_THRESHOLD
) {

    const quantity = Number(stock);

    if (!Number.isFinite(quantity) || quantity < 0) {
        return "Invalid stock";
    }

    if (quantity === 0) {

        return "Out of stock";

    } else if (quantity <= threshold) {

        return "Low stock";

    } else {

        return "In stock";

    }

}




export function escapeHTML(value) {

    const htmlCharacters = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    };

    return String(value).replace(
        /[&<>"']/g,
        character => htmlCharacters[character]
    );

}
