import { Plus, Minus, Trash2, ShoppingCart } from 'lucide-react';
import { useCart } from '../contexts/CartContext';

const CartPanel = ({ onCheckout }) => {
  const { cart, removeFromCart, updateQuantity, subtotal, tax, total, clearCart } = useCart();

  if (cart.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-surface-400 p-8 space-y-4">
        <ShoppingCart size={48} className="opacity-50" />
        <p className="text-lg font-medium">Your cart is empty</p>
        <p className="text-sm text-center">Select items from the grid to add them to the sale.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white border-l border-surface-200">
      <div className="p-4 border-b border-surface-200 flex justify-between items-center bg-surface-50">
        <h2 className="text-xl font-bold text-surface-900 flex items-center gap-2">
          <ShoppingCart size={24} className="text-primary-600" />
          Current Sale
        </h2>
        <span className="bg-primary-100 text-primary-700 font-semibold px-3 py-1 rounded-full text-sm">
          {cart.reduce((sum, item) => sum + item.quantity, 0)} items
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {cart.map((item) => (
          <div key={item.product_id} className="flex gap-3 bg-surface-50 p-3 rounded-xl border border-surface-100 group">
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <h4 className="font-medium text-surface-900 leading-tight">{item.name}</h4>
                <button 
                  onClick={() => removeFromCart(item.product_id)}
                  className="text-surface-400 hover:text-red-500 transition-colors p-1"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="text-primary-600 font-medium mb-2">
                ${item.price.toFixed(2)}
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center bg-white border border-surface-200 rounded-lg overflow-hidden shrink-0">
                  <button 
                    onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                    className="p-1 px-2 hover:bg-surface-100 text-surface-600 transition-colors"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-8 text-center font-medium text-sm">
                    {item.quantity}
                  </span>
                  <button 
                    onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                    className="p-1 px-2 hover:bg-surface-100 text-surface-600 transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <div className="text-sm font-bold text-surface-900 ml-auto">
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-5 border-t border-surface-200 bg-surface-50 space-y-4">
        <div className="space-y-2 text-sm text-surface-600">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-medium text-surface-900">${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax (8%)</span>
            <span className="font-medium text-surface-900">${tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xl font-bold text-surface-900 pt-2 border-t border-surface-200 mt-2">
            <span>Total</span>
            <span className="text-primary-600">${total.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button 
            onClick={clearCart}
            className="px-4 py-3 rounded-xl border border-red-200 text-red-600 font-medium hover:bg-red-50 transition-colors"
          >
            Clear
          </button>
          <button 
            onClick={onCheckout}
            className="flex-1 bg-primary-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-primary-700 transition-colors shadow-sm shadow-primary-200 flex items-center justify-center gap-2 text-lg"
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartPanel;
