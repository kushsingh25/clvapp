import React from 'react';
import { ShoppingCart } from 'lucide-react';

const ProductCard = ({ product, onAddToCart }) => {
  return (
    <div style={{
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem',
      transition: 'box-shadow 0.2s',
      cursor: 'pointer'
    }}
    onMouseOver={(e) => e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)'}
    onMouseOut={(e) => e.currentTarget.style.boxShadow = 'none'}
    >
      <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{product.name}</h3>
      <p style={{ color: '#666', margin: 0, flex: 1 }}>{product.description}</p>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ 
            fontSize: '1.5rem', 
            fontWeight: 'bold', 
            color: '#2563eb',
            margin: 0 
          }}>
            ${parseFloat(product.price).toFixed(2)}
          </p>
          <p style={{ fontSize: '0.875rem', color: '#666', margin: '0.25rem 0 0 0' }}>
            Stock: {product.stock}
          </p>
        </div>
        
        <button
          onClick={() => onAddToCart(product)}
          disabled={product.stock === 0}
          style={{
            backgroundColor: product.stock === 0 ? '#d1d5db' : '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            padding: '0.75rem 1rem',
            cursor: product.stock === 0 ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '1rem',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={(e) => {
            if (product.stock > 0) e.currentTarget.style.backgroundColor = '#1d4ed8';
          }}
          onMouseOut={(e) => {
            if (product.stock > 0) e.currentTarget.style.backgroundColor = '#2563eb';
          }}
        >
          <ShoppingCart size={18} />
          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
