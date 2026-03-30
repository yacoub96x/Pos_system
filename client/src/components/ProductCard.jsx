const ProductCard = ({ product, onAdd }) => {
  const isLowStock = product.stock <= product.low_stock_threshold;
  const isOutOfStock = product.stock === 0;

  return (
    <div 
      className={`card p-4 flex flex-col h-full cursor-pointer transition-transform hover:scale-[1.02] ${isOutOfStock ? 'opacity-50 pointer-events-none' : ''}`}
      onClick={() => onAdd(product)}
    >
      <div className="flex-1">
        <div className="flex justify-between items-start mb-2">
          <span className="text-xs font-semibold px-2 py-1 bg-surface-100 text-surface-600 rounded-full">
            {product.category}
          </span>
          <span className="text-sm font-medium text-surface-500">
            #{product.barcode}
          </span>
        </div>
        <h3 className="font-semibold text-lg text-surface-900 leading-tight mb-1">
          {product.name}
        </h3>
        <p className="text-sm text-surface-500 line-clamp-2 mb-4">
          {product.description}
        </p>
      </div>
      
      <div className="mt-auto flex items-end justify-between">
        <div className="text-xl font-bold text-primary-600">
          ${product.price.toFixed(2)}
        </div>
        <div className="text-right">
          <span className={`text-xs font-medium ${isOutOfStock ? 'text-red-500' : isLowStock ? 'text-amber-500' : 'text-green-500'}`}>
            {isOutOfStock ? 'Out of Stock' : `${product.stock} in stock`}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
