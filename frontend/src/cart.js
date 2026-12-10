import { boxesFor } from './pricing';

function getCartKey() {
    let email = localStorage.getItem('email');
    if (!email) {
        email = 'guest';
    }
    return 'cart_' + email;
}

export function loadCart() {
    try {
        let data = localStorage.getItem(getCartKey());
        if (data) {
            return JSON.parse(data);
        } else {
            return [];
        }
    } catch (error) {
        console.log("Error loading cart", error);
        return [];
    }
}

export function saveCart(items) {
    localStorage.setItem(getCartKey(), JSON.stringify(items));
}

export function boxesInCart(items, med, skipItem) {
    let totalBoxes = 0;
    
    for (let i = 0; i < items.length; i++) {
        if (items[i].medId === med._id && items[i] !== skipItem) {
            let boxes = boxesFor(med, items[i].unit, items[i].qty);
            totalBoxes = totalBoxes + boxes;
        }
    }
    
    return totalBoxes;
}

export function cartTotal(items) {
    let total = 0;
    
    for (let i = 0; i < items.length; i++) {
        let itemTotal = items[i].price * items[i].qty;
        total = total + itemTotal;
    }
    
    return Math.round(total * 100) / 100;
}