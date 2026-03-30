import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const ProductModal = ({ isOpen, onClose, onProductSaved, initialData = null }) => {
  const [formData, setFormData] = useState({
    name: '',
    barcode: '',
    category: '',
    price: '',
    description: '',
    stock: 0,
    low_stock_threshold: 10
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEdit = !!initialData;

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        barcode: initialData.barcode || '',
        category: initialData.category || '',
        price: initialData.price || '',
        description: initialData.description || '',
        stock: initialData.stock || 0,
        low_stock_threshold: initialData.low_stock_threshold || 10
      });
    } else {
      setFormData({
        name: '',
        barcode: '',
        category: '',
        price: '',
        description: '',
        stock: 0,
        low_stock_threshold: 10
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      toast.error('Name and price are required');
      return;
    }

    try {
      setIsSubmitting(true);
      // Ensure all numeric fields are numbers
      const submissionData = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        low_stock_threshold: parseInt(formData.low_stock_threshold)
      };

      if (isEdit) {
        await api.put(`/products/${initialData.id}`, submissionData);
        toast.success('Product updated successfully!');
      } else {
        await api.post('/products', submissionData);
        toast.success('Product added successfully!');
      }
      onProductSaved();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || `Failed to ${isEdit ? 'update' : 'add'} product`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-surface-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center p-6 border-b border-surface-200">
          <h2 className="text-xl font-bold">{isEdit ? 'Edit Product' : 'Add New Product'}</h2>
          <button onClick={onClose} className="p-2 text-surface-400 hover:text-surface-700 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-left">
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Product Name *</label>
            <input
              type="text"
              required
              className="input-field"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Barcode</label>
              <input
                type="text"
                className="input-field"
                value={formData.barcode}
                onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Category</label>
              <input
                type="text"
                className="input-field"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Price ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                className="input-field"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">{isEdit ? 'Update Stock' : 'Initial Stock'}</label>
              <input
                type="number"
                min="0"
                className="input-field shadow-sm"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                title="Direct stock adjustment"
              />
            </div>
          </div>

          <div>
             <label className="block text-sm font-medium text-surface-700 mb-1">Low Stock Alert Threshold</label>
             <input
                type="number"
                min="0"
                className="input-field"
                value={formData.low_stock_threshold}
                onChange={(e) => setFormData({ ...formData, low_stock_threshold: e.target.value })}
              />
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Description</label>
            <textarea
              className="input-field min-h-[80px]"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-surface-100 mt-6">
            <button type="button" onClick={onClose} className="flex-1 btn-secondary py-3">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="flex-1 btn-primary py-3">
              {isSubmitting ? 'Saving...' : isEdit ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductModal;
