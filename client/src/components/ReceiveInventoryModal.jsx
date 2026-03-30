import { useState, useEffect } from 'react';
import { X, Search, Package } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const ReceiveInventoryModal = ({ isOpen, onClose, onInventoryUpdated }) => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [receiveQuantity, setReceiveQuantity] = useState('');
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchProducts();
    }
  }, [isOpen]);

  const fetchProducts = async () => {
    try {
      setIsLoadingProducts(true);
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.barcode && p.barcode.includes(searchTerm))
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProduct) {
      toast.error('Please select a product');
      return;
    }
    const amount = parseInt(receiveQuantity);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    try {
      setIsSubmitting(true);
      const newTotal = (selectedProduct.stock || 0) + amount;
      await api.put(`/inventory/${selectedProduct.id}`, {
        quantity: newTotal
      });
      toast.success(`Received ${amount} units of ${selectedProduct.name}`);
      onInventoryUpdated();
      onClose();
      // Reset state
      setSelectedProduct(null);
      setReceiveQuantity('');
      setSearchTerm('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update inventory');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-surface-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-6 border-b border-surface-200">
          <h2 className="text-xl font-bold">Receive Inventory</h2>
          <button onClick={onClose} className="p-2 text-surface-400 hover:text-surface-700 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 overflow-hidden">
          {!selectedProduct ? (
            <div className="flex flex-col gap-3 overflow-hidden">
              <label className="text-sm font-medium text-surface-700">Select Product to Stock</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" size={18} />
                <input
                  type="text"
                  placeholder="Search products..."
                  className="input-field pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="overflow-y-auto max-h-[250px] border border-surface-200 rounded-lg divide-y divide-surface-100">
                {isLoadingProducts ? (
                   <div className="p-4 text-center text-surface-500 text-sm">Loading products...</div>
                ) : filteredProducts.length > 0 ? (
                  filteredProducts.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedProduct(p)}
                      className="w-full p-4 flex justify-between items-center hover:bg-primary-50 transition-colors text-left"
                    >
                      <div>
                        <div className="font-semibold text-surface-900">{p.name}</div>
                        <div className="text-xs text-surface-500">Current Stock: {p.stock || 0}</div>
                      </div>
                      <div className="text-surface-400">
                        <Package size={18} />
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="p-4 text-center text-surface-500 text-sm">No products found</div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-primary-50 p-4 rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-xs text-primary-600 font-bold uppercase tracking-wider mb-1">Target Product</div>
                  <div className="font-bold text-surface-900 text-lg">{selectedProduct.name}</div>
                  <div className="text-sm text-surface-500">Currently in stock: <span className="font-bold text-surface-900">{selectedProduct.stock || 0}</span></div>
                </div>
                <button 
                  type="button" 
                  onClick={() => setSelectedProduct(null)}
                  className="text-xs text-primary-600 font-medium hover:underline"
                >
                  Change
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-surface-700 mb-1">Quantity Received</label>
                <input
                  type="number"
                  min="1"
                  required
                  className="input-field text-xl font-bold py-3"
                  placeholder="0"
                  value={receiveQuantity}
                  onChange={(e) => setReceiveQuantity(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="text-sm text-surface-500 italic">
                The new total stock will be <span className="font-bold text-surface-900">{(selectedProduct.stock || 0) + (parseInt(receiveQuantity) || 0)}</span>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={onClose} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 btn-primary">
                  {isSubmitting ? 'Updating...' : 'Confirm Receipt'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default ReceiveInventoryModal;
