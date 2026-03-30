import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';
import { Package, Search, Plus, Trash2, Pencil } from 'lucide-react';
import toast from 'react-hot-toast';
import ProductModal from '../components/ProductModal';
import ReceiveInventoryModal from '../components/ReceiveInventoryModal';
import ConfirmModal from '../components/ConfirmModal';

const AdminInventory = () => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    fetchInventory();
    if (location.state?.openAddModal) {
      setIsModalOpen(true);
    }
    if (location.state?.openReceiveModal) {
      setIsReceiveModalOpen(true);
    }
  }, [location.state]);

  const fetchInventory = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (error) {
      toast.error('Failed to fetch inventory');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setIsDeleteModalOpen(true);
  };

  const executeDelete = async () => {
    if (!productToDelete) return;
    
    try {
      await api.delete(`/products/${productToDelete.id}`);
      toast.success('Product deleted successfully');
      fetchInventory();
    } catch (error) {
      toast.error('Failed to delete product');
    } finally {
      setProductToDelete(null);
      setIsDeleteModalOpen(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.barcode && p.barcode.includes(searchTerm))
  );

  if (isLoading) return <div className="p-8">Loading inventory...</div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-surface-900">Inventory & Products</h1>
          <p className="text-surface-500 mt-1">Manage your catalog and stock levels</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsReceiveModalOpen(true)}
            className="btn-secondary flex items-center gap-2"
          >
            <Package size={20} />
            Receive Inventory
          </button>
          <button 
            onClick={() => {
              setEditingProduct(null);
              setIsModalOpen(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Add New Product
          </button>
        </div>
      </div>

      <ProductModal 
        isOpen={isModalOpen} 
        initialData={editingProduct}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(null);
        }} 
        onProductSaved={fetchInventory} 
      />

      <ReceiveInventoryModal 
        isOpen={isReceiveModalOpen} 
        onClose={() => setIsReceiveModalOpen(false)} 
        onInventoryUpdated={fetchInventory} 
      />

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setProductToDelete(null);
        }}
        onConfirm={executeDelete}
        title="Delete Product"
        message={`Are you sure you want to delete "${productToDelete?.name}"? This action cannot be undone and will remove all associated inventory data.`}
        confirmText="Delete Product"
        type="danger"
      />

      <div className="card mb-8">
        <div className="p-4 border-b border-surface-200 bg-surface-50">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" size={18} />
            <input
              type="text"
              placeholder="Search by name or barcode..."
              className="input-field pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-100 text-surface-600 font-medium uppercase tracking-wider text-xs">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-200">
              {filteredProducts.map(product => (
                <tr key={product.id} className="hover:bg-surface-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-surface-100 rounded-lg flex items-center justify-center text-surface-400">
                        <Package size={20} />
                      </div>
                      <div>
                        <div className="font-semibold text-surface-900">{product.name}</div>
                        <div className="text-xs text-surface-500 font-mono">{product.barcode || 'NO BARCODE'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-surface-100 text-surface-600 rounded text-xs font-medium uppercase">
                      {product.category || 'General'}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-surface-900">
                    ${parseFloat(product.price).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {/* Simplified stock indicator based on presence (real app would use inventory table) */}
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                      In Stock
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                       <button 
                          onClick={() => handleEdit(product)}
                          className="p-2 text-surface-400 hover:text-primary-600 transition-colors"
                          title="Edit Product"
                       >
                          <Pencil size={18} />
                       </button>
                       {user?.role === 'admin' && (
                         <button 
                            onClick={() => handleDeleteClick(product)}
                            className="p-2 text-surface-400 hover:text-red-600 transition-colors"
                            title="Delete Product"
                         >
                            <Trash2 size={18} />
                         </button>
                       )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminInventory;
