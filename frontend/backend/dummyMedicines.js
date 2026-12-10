const makeTablet = (name, slug, batchNumber, price, quantity, stripsPerBox, tabletsPerStrip, expiryDate) => ({
    name,
    batchNumber,
    type: 'tablet',
    price,
    quantity,
    stripsPerBox,
    tabletsPerStrip,
    expiryDate,
    image: `/images/${slug}.png`
});

const makeSyrup = (name, slug, batchNumber, price, quantity, bottleSizeMl, expiryDate) => ({
    name,
    batchNumber,
    type: 'syrup',
    packagingType: 'Bottle',
    price,
    quantity,
    bottleSizeMl,
    expiryDate,
    image: `/images/${slug}.svg`
});

module.exports = [
    makeTablet('Panadol 500mg', 'panadol-500mg', 'PND-2026-01', 220, 120, 10, 10, '2028-03-31'),
    makeTablet('Brufen 400mg', 'brufen-400mg', 'BRF-2026-02', 260, 90, 10, 10, '2028-01-31'),
    makeTablet('Augmentin 625mg', 'augmentin-625mg', 'AUG-2026-03', 650, 60, 2, 7, '2027-11-30'),
    makeTablet('Flagyl 400mg', 'flagyl-400mg', 'FLG-2026-04', 180, 80, 2, 10, '2028-06-30'),
    makeTablet('Risek 20mg', 'risek-20mg', 'RSK-2026-05', 540, 50, 4, 7, '2027-12-31'),
    makeTablet('Zyrtec 10mg', 'zyrtec-10mg', 'ZYR-2026-06', 340, 70, 3, 10, '2028-02-29'),
    makeTablet('Arinac Forte', 'arinac-forte', 'ARN-2026-07', 120, 100, 5, 4, '2027-09-30'),
    makeTablet('Disprin 300mg', 'disprin', 'DSP-2026-08', 60, 200, 25, 4, '2028-08-31'),
    makeTablet('Ponstan Forte 500mg', 'ponstan-forte-500mg', 'PNS-2026-09', 380, 40, 5, 10, '2027-10-31'),
    makeTablet('Cac-1000 Plus', 'cac-1000-plus', 'CAC-2026-10', 420, 45, 2, 10, '2028-04-30'),
    makeSyrup('Calpol Suspension', 'calpol-120ml', 'CLP-2026-11', 190, 75, 120, '2028-05-31'),
    makeSyrup('Piriton Syrup', 'piriton-100ml', 'PRT-2026-12', 150, 60, 100, '2027-12-31'),
    makeSyrup('Gaviscon Liquid', 'gaviscon-150ml', 'GVS-2026-13', 360, 40, 150, '2028-03-31')
];
