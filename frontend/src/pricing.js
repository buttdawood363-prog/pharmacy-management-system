import { API_URL } from './api';

export const BOX = 'Box';
export const STRIP = 'Strip (Pata)';
export const BOTTLE = 'Bottle';

export const isSyrup = (med) => med.type === 'syrup';

export const defaultUnit = (med) => (isSyrup(med) ? BOTTLE : BOX);

export const stockUnit = (med) => (isSyrup(med) ? 'bottles' : 'boxes');

export const stripsIn = (med) => Number(med.stripsPerBox) || 10;

export const unitPrice = (med, unit) =>
    unit === STRIP ? Math.round((med.price / stripsIn(med)) * 100) / 100 : med.price;

export const boxesFor = (med, unit, qty) => (unit === STRIP ? qty / stripsIn(med) : qty);

export const money = (amount) =>
    `Rs. ${Number(amount).toLocaleString('en-PK', { maximumFractionDigits: 2 })}`;

export const isExpired = (date) => date < new Date().toISOString().split('T')[0];

export const boxCount = (quantity) => Number(Number(quantity).toFixed(2));

export const imageSrc = (path) => {
    if (!path) {
        return '/images/default.svg';
    }
    return path.startsWith('/uploads/') ? `${API_URL}${path}` : path;
};

export const fallbackImage = (e) => {
    e.target.onerror = null;
    e.target.src = '/images/default.svg';
};
