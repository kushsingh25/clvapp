import React, { useState, useEffect } from 'react';
import { Package } from 'lucide-react';
import { getCustomerPurchases } from '../../services/api';
import Loading from '../common/Loading';

const PurchaseHistory = ({ customerId }) => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (customerId) {
      fetchPurchases();
    }
  }, [customerId]);

  const fetchPurchases = async () => {
    try {
      const response = await getCustomerPurchases(customerId);
      setPurchases(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching purchases:', error);
      setLoading(false);
    }
  };

  if (loading) return <Loading message="Loading purchase history..." />;

  if (purchases.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '3rem',
        color: '#666'
      }}>
        <Package size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
        <p>No purchases yet. Start shopping to see your history!</p>
      </div>
    );
  }

  return (
    <div>
      <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Package size={20} />
        Purchase History ({purchases.length} purchases)
      </h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {purchases.map((purchase) => (
          <div
            key={purchase.id}
            style={{
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div>
              <h4 style={{ margin: '0 0 0.5rem 0' }}>{purchase.product_name}</h4>
              <p style={{ margin: 0, color: '#666', fontSize: '0.875rem' }}>
                {new Date(purchase.purchase_date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
              <p style={{ margin: '0.25rem 0 0 0', color: '#666', fontSize: '0.875rem' }}>
                Quantity: {purchase.quantity}
              </p>
            </div>
            
            <div style={{ textAlign: 'right' }}>
              <p style={{ 
                fontSize: '1.25rem', 
                fontWeight: 'bold', 
                color: '#2563eb',
                margin: 0 
              }}>
                ${parseFloat(purchase.amount).toFixed(2)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PurchaseHistory;
