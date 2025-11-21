import React, { useState, useEffect } from 'react';
import { ShoppingCart, User, UserPlus, LogIn, Eye, EyeOff } from 'lucide-react';
import ProductCard from './ProductCard';
import Cart from './Cart';
import { getAllProducts, createPurchase, createCustomer, loginCustomer } from '../../services/api';
import Loading from '../common/Loading';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [customerEmail, setCustomerEmail] = useState(localStorage.getItem('customerEmail') || '');
  const [customerName, setCustomerName] = useState(localStorage.getItem('customerName') || '');
  const [customerPassword, setCustomerPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [customerId, setCustomerId] = useState(localStorage.getItem('customerId') || null);
  const [showLogin, setShowLogin] = useState(!customerId);
  const [isRegistering, setIsRegistering] = useState(true);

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

  const handleAuth = async (e) => {
    e.preventDefault();
    
    try {
      if (isRegistering) {
        // REGISTER - Create new customer with password
        if (customerPassword.length < 6) {
          alert('❌ Password must be at least 6 characters long');
          return;
        }

        try {
          const response = await createCustomer({ 
            name: customerName, 
            email: customerEmail,
            password: customerPassword 
          });
          const customer = response.data;
          
          setCustomerId(customer.id);
          localStorage.setItem('customerId', customer.id);
          localStorage.setItem('customerEmail', customerEmail);
          localStorage.setItem('customerName', customer.name);
          setShowLogin(false);
          setCustomerPassword(''); // Clear password
          alert('✅ Registration successful! Welcome to CLV Shopping!');
        } catch (error) {
          if (error.response && error.response.status === 400) {
            alert('❌ ' + error.response.data.error);
            if (error.response.data.error === 'Email already exists') {
              setIsRegistering(false); // Switch to login mode
            }
          } else {
            throw error;
          }
        }
      } else {
        // LOGIN - Verify credentials
        try {
          const response = await loginCustomer({ 
            email: customerEmail,
            password: customerPassword 
          });
          const customer = response.data;
          
          setCustomerId(customer.id);
          localStorage.setItem('customerId', customer.id);
          localStorage.setItem('customerEmail', customerEmail);
          localStorage.setItem('customerName', customer.name);
          setCustomerName(customer.name);
          setShowLogin(false);
          setCustomerPassword(''); // Clear password
          alert(`✅ Welcome back, ${customer.name}!`);
        } catch (error) {
          if (error.response && error.response.status === 401) {
            alert('❌ Invalid email or password');
          } else if (error.response && error.response.status === 400) {
            alert('❌ ' + error.response.data.error);
          } else {
            alert('❌ Email not found. Please register first.');
            setIsRegistering(true);
          }
        }
      }
    } catch (error) {
      alert('❌ Error during authentication. Please try again.');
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
        maxWidth: '450px',
        margin: '4rem auto',
        padding: '2rem',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        {/* Header with tabs */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{
            display: 'flex',
            gap: '1rem',
            borderBottom: '2px solid #e5e7eb',
            marginBottom: '1.5rem'
          }}>
            <button
              onClick={() => setIsRegistering(true)}
              style={{
                flex: 1,
                padding: '1rem',
                border: 'none',
                backgroundColor: 'transparent',
                borderBottom: isRegistering ? '3px solid #2563eb' : 'none',
                color: isRegistering ? '#2563eb' : '#666',
                fontWeight: isRegistering ? '600' : '400',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                fontSize: '1rem',
                transition: 'all 0.2s'
              }}
            >
              <UserPlus size={20} />
              Register
            </button>
            
            <button
              onClick={() => setIsRegistering(false)}
              style={{
                flex: 1,
                padding: '1rem',
                border: 'none',
                backgroundColor: 'transparent',
                borderBottom: !isRegistering ? '3px solid #2563eb' : 'none',
                color: !isRegistering ? '#2563eb' : '#666',
                fontWeight: !isRegistering ? '600' : '400',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                fontSize: '1rem',
                transition: 'all 0.2s'
              }}
            >
              <LogIn size={20} />
              Login
            </button>
          </div>
          
          <h2 style={{ 
            margin: 0, 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            color: '#1f2937'
          }}>
            {isRegistering ? (
              <>
                <UserPlus size={24} />
                Create Account
              </>
            ) : (
              <>
                <LogIn size={24} />
                Welcome Back
              </>
            )}
          </h2>
          <p style={{ 
            margin: '0.5rem 0 0 0', 
            color: '#666',
            fontSize: '0.875rem'
          }}>
            {isRegistering 
              ? 'Join us to start shopping and track your customer value'
              : 'Login to continue shopping and view your insights'
            }
          </p>
        </div>
        
        <form onSubmit={handleAuth}>
          {/* Name field - only for registration */}
          {isRegistering && (
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem', 
                fontWeight: '500',
                color: '#374151'
              }}>
                Full Name <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required={isRegistering}
                placeholder="Enter your name"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '1rem',
                  transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              />
            </div>
          )}
          
          {/* Email field */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              fontWeight: '500',
              color: '#374151'
            }}>
              Email Address <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              required
              placeholder="your.email@example.com"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '1rem',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#2563eb'}
              onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
            />
          </div>

          {/* Password field */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              fontWeight: '500',
              color: '#374151'
            }}>
              Password <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={customerPassword}
                onChange={(e) => setCustomerPassword(e.target.value)}
                required
                placeholder={isRegistering ? 'At least 6 characters' : 'Enter your password'}
                minLength={isRegistering ? 6 : undefined}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  paddingRight: '3rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '1rem',
                  transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#666',
                  padding: '0.25rem'
                }}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {isRegistering && (
              <p style={{ 
                margin: '0.5rem 0 0 0', 
                fontSize: '0.75rem', 
                color: '#666' 
              }}>
                Password must be at least 6 characters long
              </p>
            )}
          </div>
          
          {/* Submit button */}
          <button
            type="submit"
            style={{
              width: '100%',
              backgroundColor: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '0.875rem',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              transition: 'background-color 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
          >
            {isRegistering ? (
              <>
                <UserPlus size={20} />
                Create Account
              </>
            ) : (
              <>
                <LogIn size={20} />
                Login
              </>
            )}
          </button>
          
          {/* Toggle hint */}
          <p style={{
            marginTop: '1.5rem',
            textAlign: 'center',
            color: '#666',
            fontSize: '0.875rem'
          }}>
            {isRegistering ? (
              <>
                Already have an account?{' '}
                <span
                  onClick={() => setIsRegistering(false)}
                  style={{
                    color: '#2563eb',
                    cursor: 'pointer',
                    fontWeight: '500',
                    textDecoration: 'underline'
                  }}
                >
                  Login here
                </span>
              </>
            ) : (
              <>
                Don't have an account?{' '}
                <span
                  onClick={() => setIsRegistering(true)}
                  style={{
                    color: '#2563eb',
                    cursor: 'pointer',
                    fontWeight: '500',
                    textDecoration: 'underline'
                  }}
                >
                  Register here
                </span>
              </>
            )}
          </p>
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
