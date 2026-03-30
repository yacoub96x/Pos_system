import { useState, useEffect } from 'react';
import { X, Calendar, User, CreditCard } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const SalesHistoryModal = ({ isOpen, onClose }) => {
  const [sales, setSales] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchSales();
    }
  }, [isOpen]);

  const fetchSales = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/sales');
      setSales(response.data);
    } catch (error) {
      toast.error('Failed to load sales history');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-surface-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 text-left">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div className="flex justify-between items-center p-6 border-b border-surface-200">
          <div>
            <h2 className="text-xl font-bold">Sales History</h2>
            <p className="text-sm text-surface-500">View your recent transactions</p>
          </div>
          <button onClick={onClose} className="p-2 text-surface-400 hover:text-surface-700 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-surface-50">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : sales.length === 0 ? (
            <div className="text-center py-12 text-surface-500">
               <Calendar size={48} className="mx-auto mb-4 opacity-20" />
               <p>No sales records found.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sales.map(sale => (
                <div key={sale.id} className="bg-white p-4 rounded-xl border border-surface-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="text-xs text-surface-400 font-bold uppercase tracking-wider mb-1">Receipt #{sale.id}</div>
                      <div className="font-bold text-surface-900 text-lg">${sale.total.toFixed(2)}</div>
                    </div>
                    <div className="bg-primary-50 text-primary-600 px-3 py-1 rounded-full text-xs font-bold">
                      {new Date(sale.sale_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2 text-surface-600">
                      <Calendar size={16} />
                      {new Date(sale.sale_date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2 text-surface-600">
                      <User size={16} />
                      {sale.customer_name || 'Walk-in Customer'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="p-6 border-t border-surface-200 bg-white">
           <button onClick={onClose} className="w-full btn-primary py-3">Close History</button>
        </div>
      </div>
    </div>
  );
};

export default SalesHistoryModal;
