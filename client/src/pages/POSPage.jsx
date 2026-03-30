import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import CartPanel from '../components/CartPanel';
import CheckoutModal from '../components/CheckoutModal';
import ReceiptPrinter from '../components/ReceiptPrinter';
import SalesHistoryModal from '../components/SalesHistoryModal';
import { Search, LogOut, LayoutGrid, BarChart3, Users, Settings, Activity } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useBarcodeScanner from '../hooks/useBarcodeScanner';

const POSPage = () => {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [categories, setCategories] = useState(['All']);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [completedSale, setCompletedSale] = useState(null);
  
  const { user, logout } = useAuth();
  const { addToCart, total } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  useBarcodeScanner((barcode) => {
    if (!products.length) return;
    const scannedProduct = products.find(p => p.barcode === barcode);
    if (scannedProduct) {
      addToCart(scannedProduct);
      toast.success(`Scanned: ${scannedProduct.name}`);
      setSearchQuery(''); // clear search just in case
    } else {
      toast.error(`No product found with barcode ${barcode}`);
    }
  });

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
      
      const uniqueCategories = ['All', ...new Set(response.data.map(p => p.category).filter(Boolean))];
      setCategories(uniqueCategories);
    } catch (error) {
      toast.error('Failed to load products');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleCheckout = () => {
    setIsCheckoutOpen(true);
  };

  const handleSaleComplete = (saleData) => {
    setIsCheckoutOpen(false);
    setCompletedSale({ ...saleData, total }); // Use total from scope
    fetchProducts(); // Refresh inventory
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (product.barcode && product.barcode.includes(searchQuery));
    const matchesCategory = categoryFilter === 'All' || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading POS...</div>;
  }

  return (
    <div className="flex h-screen bg-surface-100 overflow-hidden">
      {/* Sidebar Navigation */}
      <div className="w-20 bg-primary-900 flex flex-col items-center py-6 text-white shrink-0">
        <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-8 font-bold text-xl">
          POS
        </div>
        
        <nav className="flex-1 space-y-4 w-full flex flex-col items-center">
          <Link to="/" className="p-3 bg-white/20 rounded-xl text-white transition-colors" title="POS Screen">
            <LayoutGrid size={24} />
          </Link>
          
          <button 
            onClick={() => setIsHistoryOpen(true)}
            className="p-3 hover:bg-white/10 rounded-xl text-primary-200 hover:text-white transition-colors"
            title="My Sales History"
          >
            <BarChart3 size={24} />
          </button>
          
          {(user?.role === 'admin' || user?.role === 'manager') && (
            <>
              <Link to="/admin" className="p-3 hover:bg-white/10 rounded-xl text-primary-200 hover:text-white transition-colors" title="Admin Dashboard">
                <Activity size={24} />
              </Link>
              <Link to="/admin/customers" className="p-3 hover:bg-white/10 rounded-xl text-primary-200 hover:text-white transition-colors">
                <Users size={24} />
              </Link>
              <Link to="/admin/settings" className="p-3 hover:bg-white/10 rounded-xl text-primary-200 hover:text-white transition-colors">
                <Settings size={24} />
              </Link>
            </>
          )}
        </nav>
        
        <button 
          onClick={handleLogout}
          className="p-3 hover:bg-white/10 rounded-xl text-primary-200 hover:text-white transition-colors mt-auto"
          title="Logout"
        >
          <LogOut size={24} />
        </button>
      </div>

      {/* Main Content Area (Products) */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header */}
        <header className="bg-white p-4 border-b border-surface-200 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-2xl font-bold text-surface-900">Point of Sale</h1>
            <p className="text-sm text-surface-500">Cashier: {user?.username}</p>
          </div>
          
          <div className="relative max-w-md w-full ml-8">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={20} className="text-surface-400" />
            </div>
            <input
              type="text"
              placeholder="Search products by name or barcode..."
              className="input-field pl-10 py-3 bg-surface-50 border-transparent focus:bg-white focus:border-primary-500 w-full rounded-xl"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </header>

        {/* Categories Bar */}
        <div className="bg-white px-4 py-3 border-b border-surface-200 flex gap-2 overflow-x-auto shrink-0 hide-scrollbar">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-2 rounded-full whitespace-nowrap font-medium text-sm transition-colors ${
                categoryFilter === cat 
                  ? 'bg-primary-600 text-white shadow-sm shadow-primary-200' 
                  : 'bg-surface-100 text-surface-600 hover:bg-surface-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-6 bg-surface-100">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-surface-500">
              <Search size={48} className="mb-4 opacity-20" />
              <p className="text-lg">No products found matching your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 pb-20">
              {filteredProducts.map(product => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onAdd={addToCart} 
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cart Panel Sidebar */}
      <div className="w-[400px] shrink-0 h-full shadow-xl z-10 relative">
        <CartPanel onCheckout={handleCheckout} />
      </div>

      {/* Modals */}
      <CheckoutModal 
        isOpen={isCheckoutOpen} 
        onClose={() => setIsCheckoutOpen(false)} 
        onSaleComplete={handleSaleComplete} 
      />

      <SalesHistoryModal 
        isOpen={isHistoryOpen} 
        onClose={() => setIsHistoryOpen(false)} 
      />
      
      {completedSale && (
        <ReceiptPrinter 
          saleData={completedSale} 
          onClose={() => setCompletedSale(null)} 
        />
      )}
    </div>
  );
};

export default POSPage;
