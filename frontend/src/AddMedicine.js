import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api, { errorText } from './api';

const ACCEPTED_IMAGES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

function AddMedicine({ setActiveTab }) {
    const [name, setName] = useState('');
    const [batchNumber, setBatchNumber] = useState('');
    const [type, setType] = useState('tablet');
    const [price, setPrice] = useState('');
    const [quantity, setQuantity] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [stripsPerBox, setStripsPerBox] = useState(10);
    const [tabletsPerStrip, setTabletsPerStrip] = useState(10);
    const [bottleSizeMl, setBottleSizeMl] = useState('');
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');
    const [fileInputKey, setFileInputKey] = useState(0);
    const [saving, setSaving] = useState(false);

    const isSyrup = type === 'syrup';

    useEffect(() => {
        if (!imageFile) {
            setImagePreview('');
            return;
        }
        const url = URL.createObjectURL(imageFile);
        setImagePreview(url);
        return () => URL.revokeObjectURL(url);
    }, [imageFile]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) {
            setImageFile(null);
            return;
        }
        if (!ACCEPTED_IMAGES.includes(file.type)) {
            toast.error('Please choose a PNG, JPG, WEBP or GIF image');
            e.target.value = '';
            return;
        }
        if (file.size > MAX_IMAGE_SIZE) {
            toast.error('Image must be smaller than 2MB');
            e.target.value = '';
            return;
        }
        setImageFile(file);
    };

    const removeImage = () => {
        setImageFile(null);
        setFileInputKey(fileInputKey + 1);
    };

    const handleAddMedicine = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            let imagePath = '';
            if (imageFile) {
                const uploaded = await api.post('/upload_image', imageFile, {
                    headers: { 'Content-Type': imageFile.type }
                });
                imagePath = uploaded.data.path;
            }

            const details = isSyrup ? { bottleSizeMl } : { stripsPerBox, tabletsPerStrip };

            await api.post('/add_medicine', {
                name,
                batchNumber,
                type,
                price,
                quantity,
                expiryDate,
                ...details,
                image: imagePath
            });
            toast.success('Batch Stock Added Successfully');
            setActiveTab('Inventory');
        } catch (error) {
            toast.error(errorText(error, 'Error adding medicine stock'));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="card">
            <h3>Add New Medicine Batch</h3>
            <form onSubmit={handleAddMedicine}>
                <div className="form-grid" style={{marginBottom: '15px'}}>
                    <div className="form-group">
                        <label>Medicine Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={isSyrup ? 'e.g. Calpol Suspension' : 'e.g. Panadol 500mg'}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Batch Number / Lot No.</label>
                        <input
                            type="text"
                            value={batchNumber}
                            onChange={(e) => setBatchNumber(e.target.value)}
                            placeholder="e.g. BATCH-2026-01"
                            required
                        />
                    </div>
                </div>

                <div className="form-group" style={{marginBottom: '15px'}}>
                    <label>Medicine Type</label>
                    <select value={type} onChange={(e) => setType(e.target.value)}>
                        <option value="tablet">Tablets / Capsules (sold by box or strip)</option>
                        <option value="syrup">Syrup / Liquid (sold by bottle)</option>
                    </select>
                </div>

                <div className="form-grid" style={{marginBottom: '15px'}}>
                    <div className="form-group">
                        <label>{isSyrup ? 'Bottle Price (Rs.)' : 'Box Price (Rs.)'}</label>
                        <input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>{isSyrup ? 'Total Bottles In Stock' : 'Total Boxes In Stock'}</label>
                        <input type="number" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
                    </div>
                </div>

                {isSyrup ? (
                    <div className="form-group" style={{marginBottom: '15px'}}>
                        <label>Bottle Size (ml)</label>
                        <input
                            type="number"
                            min="1"
                            value={bottleSizeMl}
                            onChange={(e) => setBottleSizeMl(e.target.value)}
                            placeholder="e.g. 120"
                            required
                        />
                    </div>
                ) : (
                    <div className="form-grid" style={{marginBottom: '15px'}}>
                        <div className="form-group">
                            <label>Strips (Patay) Per Box</label>
                            <input type="number" min="1" value={stripsPerBox} onChange={(e) => setStripsPerBox(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label>Tablets Per Strip (Pata)</label>
                            <input type="number" min="1" value={tabletsPerStrip} onChange={(e) => setTabletsPerStrip(e.target.value)} required />
                        </div>
                    </div>
                )}

                <div className="form-group" style={{marginTop: '15px'}}>
                    <label>Batch Expiry Date</label>
                    <input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} required />
                </div>

                <div className="form-group" style={{marginTop: '15px'}}>
                    <label>Medicine Image (optional, max 2MB)</label>
                    <input
                        key={fileInputKey}
                        type="file"
                        accept="image/png, image/jpeg, image/webp, image/gif"
                        onChange={handleImageChange}
                    />
                    {imagePreview && (
                        <div style={{marginTop: '10px', display: 'flex', alignItems: 'center', gap: '12px'}}>
                            <img
                                src={imagePreview}
                                alt="Preview"
                                style={{width: '90px', height: '90px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #e2e8f0'}}
                            />
                            <button type="button" className="action-btn btn-remove" onClick={removeImage}>Remove</button>
                        </div>
                    )}
                </div>

                <button className="btn-primary" type="submit" disabled={saving}>
                    {saving ? 'Saving...' : 'Add Batch Stock'}
                </button>
            </form>
        </div>
    );
}

export default AddMedicine;