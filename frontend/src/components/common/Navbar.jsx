import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Users, BarChart3 } from 'lucide-react';

const Navbar = () => {
  return (
    <nav style={{
      backgroundColor: '#2563eb',
      color: 'white',
      padding: '1rem 2rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <Link to="/" style={{ textDecoration: 'none', color: 'white' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold' }}>
          CLV Shopping
        </h1>
      </Link>
      
      <div style={{ display: 'flex', gap: '2rem' }}>
        <Link to="/" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          color: 'white',
          textDecoration: 'none',
          transition: 'opacity 0.2s'
        }}>
          <ShoppingCart size={20} />
          <span>Shop</span>
        </Link>
        
        <Link to="/profile" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          color: 'white',
          textDecoration: 'none'
        }}>
          <Users size={20} />
          <span>Profile</span>
        </Link>
        
        <Link to="/admin" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          color: 'white',
          textDecoration: 'none'
        }}>
          <BarChart3 size={20} />
          <span>Admin</span>
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
