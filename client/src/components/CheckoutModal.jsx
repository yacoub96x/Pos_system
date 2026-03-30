import { useState, useEffect } from 'react';
import { useCart } from '../contexts/CartContext';
import { X, CreditCard, Banknote, Smartphone, CheckCircle2, Unlock } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const CheckoutModal = ({ isOpen, onClose, onSaleComplete }) => {
  const { cart, clearCart, subtotal, tax, total } = useCart();
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [isProcessing, setIsProcessing] = useState(false);
  const [amountPaid, setAmountPaid] = useState('');
  
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [discount, setDiscount] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchCustomers();
      // Reset form on open
      setPaymentMethod('cash');
      setAmountPaid('');
      setSelectedCustomer('');
      setDiscount('');
    }
  }, [isOpen]);

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/customers');
      setCustomers(res.data);
    } catch (error) {
      console.error('Failed to fetch customers', error);
    }
  };

  const discountAmount = parseFloat(discount) || 0;
  const totalDue = Math.max(0, total - discountAmount);
  
  if (!isOpen) return null;

  const openDrawer = async () => {
    try {
      await api.post('/hardware/open-drawer');
      toast.success('Cash drawer opened successfully');
    } catch (error) {
      toast.error('Failed to communicate with cash drawer');
      console.error(error);
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    const paid = amountPaid ? parseFloat(amountPaid) : totalDue;
    if (paid < totalDue) {
      toast.error('Amount paid must be at least the total amount');
      return;
    }

    try {
      setIsProcessing(true);
      
      const saleData = {
        customer_id: selectedCustomer || null,
        items: cart.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity
        })),
        payment_method: paymentMethod,
        amount_paid: paid,
        discount: discountAmount
      };

      const response = await api.post('/sales', saleData);
      
      // Auto-open cash drawer for cash payments
      if (paymentMethod === 'cash') {
        openDrawer();
      }

      toast.success('Sale processed successfully!');
      
      onSaleComplete(response.data); // Pass data for receipt printing
      clearCart();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to process sale');
    } finally {
      setIsProcessing(false);
    }
  };

  const change = amountPaid ? Math.max(0, parseFloat(amountPaid) - totalDue) : 0;

  return (
    <div className="fixed inset-0 bg-surface-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center p-6 border-b border-surface-200">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <CheckCircle2 className="text-primary-600" />
            Complete Sale
          </h2>
          <button onClick={onClose} className="p-2 text-surface-400 hover:text-surface-700 hover:bg-surface-100 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          <div className="bg-primary-50 p-4 rounded-xl border border-primary-100 flex justify-between items-center">
             <div>
               <p className="text-sm text-primary-600 font-medium">Total Amount Due</p>
               <h3 className="text-4xl font-bold text-primary-900">${totalDue.toFixed(2)}</h3>
             </div>
             <div className="text-right text-sm text-primary-700">
                <p>Subtotal: ${subtotal.toFixed(2)}</p>
                <p>Tax: ${tax.toFixed(2)}</p>
                {discountAmount > 0 && <p className="text-green-600 font-bold">Discount: -${discountAmount.toFixed(2)}</p>}
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Customer</label>
              <select
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
                className="input-field w-full"
              >
                <option value="">Guest (No Customer)</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name} {c.phone ? `(${c.phone})` : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Discount ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                placeholder="0.00"
                className="input-field w-full"
              />
            </div>
          </div>

          <div>
             <h4 className="text-sm font-semibold text-surface-700 mb-3 uppercase tracking-wider">Payment Method</h4>
             <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
               {[
                 { id: 'cash', icon: Banknote, label: 'Cash' },
                 { id: 'credit', icon: CreditCard, label: 'Credit' },
                 { id: 'debit', icon: CreditCard, label: 'Debit' },
                 { id: 'mobile', icon: Smartphone, label: 'Mobile' }
               ].map((method) => {
                 const Icon = method.icon;
                 const isActive = paymentMethod === method.id;
                 return (
                   <button
                     key={method.id}
                     onClick={() => setPaymentMethod(method.id)}
                     className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                       isActive 
                         ? 'border-primary-600 bg-primary-50 text-primary-700' 
                         : 'border-surface-200 hover:border-surface-300 text-surface-600'
                     }`}
                   >
                     <Icon size={24} className="mb-2" />
                     <span className="font-medium">{method.label}</span>
                   </button>
                 );
               })}
             </div>
          </div>

          {(paymentMethod === 'cash') && (
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">Amount Tendered</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-surface-500 font-medium">$</span>
                <input
                  type="number"
                  min={totalDue}
                  step="0.01"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  placeholder={totalDue.toFixed(2)}
                  className="input-field pl-8 text-lg font-medium"
                />
              </div>
              {amountPaid && parseFloat(amountPaid) >= totalDue && (
                 <p className="mt-2 text-right font-medium text-green-600">
                   Change Due: ${change.toFixed(2)}
                 </p>
              )}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-surface-200 bg-surface-50 flex gap-4">
           <button 
             onClick={openDrawer}
             title="Open Cash Drawer (No Sale)"
             className="px-4 text-surface-600 hover:text-surface-900 hover:bg-surface-200 rounded-xl transition-colors border-2 border-surface-200 flex items-center justify-center"
           >
             <Unlock size={24} />
           </button>
           <button 
             onClick={onClose}
             className="flex-1 btn-secondary text-lg"
           >
             Cancel
           </button>
           <button 
             onClick={handleCheckout}
             disabled={isProcessing}
             className="flex-[2] btn-primary text-lg flex items-center justify-center gap-2"
           >
             {isProcessing ? 'Processing...' : `Pay $${totalDue.toFixed(2)}`}
           </button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;
