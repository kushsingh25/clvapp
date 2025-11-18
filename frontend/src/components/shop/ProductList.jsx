import React, { useState, useEffect } from 'react';
import { ShoppingCart, User } from 'lucide-react';
import ProductCard from './ProductCard';
import Cart from './Cart';
import { getAllProducts, createPurchase, createCustomer, getCustomerByEmail } from '../../services/api';
import Loading from '../common/Loading';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [customerEmail, setCustomerEmail] = useState(localStorage.getItem('customerEmail') || '');
  const [customerName, setCustomerName] = useState(localStorage.getItem('customerName') || '');
  const [customerId, setCustomerId] = useState(localStorage.getItem('customerId') || null);
  const [showLogin, setShowLogin] = useState(!customerId);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await getAllProducts();
      setProducts(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching products:', error);
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    try {
      let customer;
      try {
        const response = await getCustomerByEmail(customerEmail);
        customer = response.data;
      } catch (error) {
        const response = await createCustomer({ name: customerName, email: customerEmail });
        customer = response.data;
      }
      
      setCustomerId(customer.id);
      localStorage.setItem('customerId', customer.id);
      localStorage.setItem('customerEmail', customerEmail);
      localStorage.setItem('customerName', customer.name);
      setShowLogin(false);
    } catch (error) {
      alert('Error logging in. Please try again.');
      console.error(error);
    }
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    
    if (existing) {
      setCart(cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    
    setCartOpen(true);
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const handleCheckout = async () => {
    if (!customerId) {
      alert('Please login first');
      setShowLogin(true);
      return;
    }

    try {
      for (const item of cart) {
        await createPurchase({
          customer_id: parseInt(customerId),
          product_id: item.id,
          quantity: item.quantity
        });
      }
      
      alert('Purchase successful!');
      setCart([]);
      setCartOpen(false);
      fetchProducts();
    } catch (error) {
      alert('Error completing purchase. Please try again.');
      console.error(error);
    }
  };

  if (showLogin) {
    return (
      <div style={{
        maxWidth: '400px',
        margin: '4rem auto',
        padding: '2rem',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <User size={24} />
          Customer Login
        </h2>
        
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Name:
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '1rem'
              }}
            />
          </div>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Email:
            </label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '1rem'
              }}
            />
          </div>
          
          <button
            type="submit"
            style={{
              width: '100%',
              backgroundColor: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '0.75rem',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            Continue
          </button>
        </form>
      </div>
    );
  }

  if (loading) return <Loading message="Loading products..." />;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h2 style={{ margin: 0 }}>Our Products</h2>
        
        <button
          onClick={() => setCartOpen(!cartOpen)}
          style={{
            backgroundColor: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            padding: '0.75rem 1.5rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '1rem',
            position: 'relative'
          }}
        >
          <ShoppingCart size={20} />
          Cart
          {cart.length > 0 && (
            <span style={{
              backgroundColor: '#ef4444',
              color: 'white',
              borderRadius: '50%',
              width: '24px',
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 'bold',
              position: 'absolute',
              top: '-8px',
              right: '-8px'
            }}>
              {cart.length}
            </span>
          )}
        </button>
      </div>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '1.5rem'
      }}>
        {products.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={addToCart}
          />
        ))}
      </div>
      
      {cartOpen && (
        <>
          <div
            onClick={() => setCartOpen(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              zIndex: 999
            }}
          />
          <Cart
            items={cart}
            onRemove={removeFromCart}
            onCheckout={handleCheckout}
            onClose={() => setCartOpen(false)}
          />
        </>
      )}
    </div>
  );
};

export default ProductList;
