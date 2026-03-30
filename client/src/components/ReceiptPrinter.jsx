import { format } from 'date-fns';

const ReceiptPrinter = ({ saleData, onClose }) => {
  if (!saleData) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-surface-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:bg-white print:p-0">
      <div className="bg-white rounded-xl shadow-2xl overflow-hidden max-w-sm w-full animate-in zoom-in duration-300 print:shadow-none print:w-[80mm] print:max-w-none print:-m-4 print:rounded-none">
        
        {/* Printable Area - styled for typical thermal 80mm receipt printers */}
        <div id="receipt-content" className="p-6 bg-white text-black font-mono text-sm leading-snug">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold uppercase tracking-widest mb-1">MODERN POS</h1>
            <p className="text-xs">123 Retail Lane, Commerce City, TX</p>
            <p className="text-xs">Tel: (555) 123-4567</p>
          </div>

          <div className="border-b-2 border-dashed border-gray-300 pb-2 mb-2">
            <div className="flex justify-between">
              <span>Date:</span>
              <span>{format(new Date(), 'MMM dd, yyyy HH:mm')}</span>
            </div>
            <div className="flex justify-between">
              <span>Receipt:</span>
              <span>#{saleData.sale_id.toString().padStart(6, '0')}</span>
            </div>
          </div>

          <div className="mb-4">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b-2 border-dashed border-gray-300">
                  <th className="py-2 font-normal">Item</th>
                  <th className="py-2 font-normal text-right">Qty</th>
                  <th className="py-2 font-normal text-right">Amt</th>
                </tr>
              </thead>
              <tbody>
                {/* Assuming saleData passed back from server includes these or we pass them from context. For simplicity context is lost, so let's use the UI total */}
                <tr>
                   <td className="py-1">Items Total</td>
                   <td className="py-1 text-right">-</td>
                   <td className="py-1 text-right">${(saleData.total / 1.08).toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="border-t-2 border-dashed border-gray-300 pt-2 mb-6">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${(saleData.total / 1.08).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (8%)</span>
              <span>${(saleData.total - (saleData.total / 1.08)).toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg mt-2 pt-2 border-t-2 border-black">
              <span>TOTAL</span>
              <span>${saleData.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="text-center text-xs mt-8 mb-2">
             <p className="font-bold mb-1">*** THANK YOU ***</p>
             <p>Please come again!</p>
          </div>
          <div className="flex justify-center mt-4">
             {/* A pseudo barcode representation for aesthetic */}
             <div className="h-10 w-48 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iNDAiPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IndoaXRlIi8+PHBhdGggZD0iTTEwLDBWMzBIMTVWMHpNMTcsMFYzMEgxOFYwek0yMSwwVjMwSDI0VjB6TTI4LDBWMzBIMzJWMHoiIGZpbGw9ImJsYWNrIi8+PC9zdmc+')] bg-repeat-x opacity-60"></div>
          </div>
        </div>

        {/* Non-printable screen controls */}
        <div className="bg-surface-100 p-4 shrink-0 flex gap-3 print:hidden border-t border-surface-200">
          <button onClick={onClose} className="flex-1 btn-secondary py-2">
            Close
          </button>
          <button onClick={handlePrint} className="flex-1 btn-primary py-2 text-white bg-green-600 hover:bg-green-700">
            Print
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptPrinter;
