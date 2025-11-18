import React, { useState, useEffect } from 'react';
import { User, LogOut } from 'lucide-react';
import { getCustomer } from '../../services/api';
import PurchaseHistory from './PurchaseHistory';
import CLVInsights from './CLVInsights';
import Loading from '../common/Loading';

const CustomerProfile = () => {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const customerId = localStorage.getItem('customerId');

  useEffect(() => {
    if (customerId) {
      fetchCustomer();
    } else {
      setLoading(false);
    }
  }, [customerId]);

  const fetchCustomer = async () => {
    try {
      const response = await getCustomer(customerId);
      setCustomer(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching customer:', error);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('customerId');
    localStorage.removeItem('customerEmail');
    localStorage.removeItem('customerName');
    window.location.href = '/';
  };

  if (loading) return <Loading message="Loading profile..." />;

  if (!customerId || !customer) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '4rem',
        color: '#666'
      }}>
        <p>Please login from the shop page to view your profile.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '2rem',
        marginBottom: '2rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: '#dbeafe',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <User size={30} color="#2563eb" />
          </div>
          <div>
            <h2 style={{ margin: 0 }}>{customer.name}</h2>
            <p style={{ margin: '0.25rem 0 0 0', color: '#666' }}>{customer.email}</p>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: '#666' }}>
              Member since {new Date(customer.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          style={{
            backgroundColor: '#ef4444',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            padding: '0.75rem 1.5rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '1rem'
          }}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '2rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <CLVInsights customerId={customerId} />
        </div>

        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '2rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <PurchaseHistory customerId={customerId} />
        </div>
      </div>
    </div>
  );
};

export default CustomerProfile;
