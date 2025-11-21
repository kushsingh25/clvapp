import React, { useState, useEffect } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import { getAllCustomers, getDashboard, triggerBatchUpdate } from '../../services/api';
import CustomerList from './CustomerList';
import Analytics from './Analytics';
import Loading from '../common/Loading';

const Dashboard = () => {
  const [customers, setCustomers] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [customersRes, dashboardRes] = await Promise.all([
        getAllCustomers(),
        getDashboard()
      ]);
      setCustomers(customersRes.data);
      setDashboardData(dashboardRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const handleBatchUpdate = async () => {
    if (!window.confirm('This will recalculate CLV predictions for all customers. Continue?')) {
      return;
    }

    try {
      setUpdating(true);
      await triggerBatchUpdate();
      alert('✅ Batch update completed successfully!');
      await fetchData();
      setUpdating(false);
    } catch (error) {
      alert('❌ Error during batch update. Please try again.');
      console.error(error);
      setUpdating(false);
    }
  };

  const handleResetData = async () => {
    if (!window.confirm('⚠️ WARNING: This will delete ALL customers, purchases, and CLV predictions, and reset product stock to initial values. This action CANNOT be undone!\n\nAre you absolutely sure?')) {
      return;
    }

    if (!window.confirm('⚠️ FINAL CONFIRMATION: All customer data will be permanently deleted. Type YES in the next prompt to continue.')) {
      return;
    }

    const confirmation = window.prompt('Type "DELETE ALL DATA" to confirm (case-sensitive):');
    if (confirmation !== 'DELETE ALL DATA') {
      alert('Reset cancelled. Data was not deleted.');
      return;
    }

    try {
      setResetting(true);
      
      const response = await fetch('http://localhost:5000/api/analytics/reset-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();
      
      if (result.status === 'success') {
        alert(`✅ All data has been reset successfully!\n\n` +
              `Customers: ${result.data.customers}\n` +
              `Purchases: ${result.data.purchases}\n` +
              `Predictions: ${result.data.predictions}\n` +
              `Products stock has been reset.`);
        await fetchData();
      } else {
        throw new Error(result.message || 'Reset failed');
      }
      
      setResetting(false);
    } catch (error) {
      alert('❌ Error resetting data. Please try again or check console for details.');
      console.error('Reset error:', error);
      setResetting(false);
    }
  };

  if (loading) return <Loading message="Loading dashboard..." />;

  return (
    <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <h2 style={{ margin: 0 }}>Admin Dashboard</h2>
        
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            onClick={handleBatchUpdate}
            disabled={updating}
            style={{
              backgroundColor: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '0.75rem 1.5rem',
              cursor: updating ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '1rem',
              fontWeight: '500',
              transition: 'background-color 0.2s',
              opacity: updating ? 0.7 : 1
            }}
            onMouseOver={(e) => {
              if (!updating) e.currentTarget.style.backgroundColor = '#1d4ed8';
            }}
            onMouseOut={(e) => {
              if (!updating) e.currentTarget.style.backgroundColor = '#2563eb';
            }}
          >
            <RefreshCw 
              size={18} 
              style={{ animation: updating ? 'spin 1s linear infinite' : 'none' }}
            />
            {updating ? 'Updating...' : 'Batch Update CLV'}
          </button>

          <button
            onClick={handleResetData}
            disabled={resetting}
            style={{
              backgroundColor: resetting ? '#9ca3af' : '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '0.75rem 1.5rem',
              cursor: resetting ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '1rem',
              fontWeight: '500',
              transition: 'background-color 0.2s',
              opacity: resetting ? 0.7 : 1
            }}
            onMouseOver={(e) => {
              if (!resetting) e.currentTarget.style.backgroundColor = '#dc2626';
            }}
            onMouseOut={(e) => {
              if (!resetting) e.currentTarget.style.backgroundColor = '#ef4444';
            }}
          >
            <Trash2 
              size={18} 
              style={{ animation: resetting ? 'spin 1s linear infinite' : 'none' }}
            />
            {resetting ? 'Resetting...' : 'Reset All Data'}
          </button>
        </div>
      </div>

      {/* Warning Banner for Reset */}
      <div style={{
        backgroundColor: '#fef3c7',
        border: '1px solid #fbbf24',
        borderRadius: '8px',
        padding: '1rem',
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'start',
        gap: '0.75rem'
      }}>
        <div style={{
          backgroundColor: '#f59e0b',
          color: 'white',
          borderRadius: '50%',
          width: '24px',
          height: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.875rem',
          fontWeight: 'bold',
          flexShrink: 0
        }}>
          !
        </div>
        <div>
          <p style={{ margin: 0, color: '#92400e', fontSize: '0.875rem', fontWeight: '500' }}>
            <strong>Admin Tools:</strong> Use "Batch Update CLV" to recalculate predictions for all customers. 
            Use "Reset All Data" only during development to clear the database and start fresh.
          </p>
        </div>
      </div>

      {dashboardData && (
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '2rem',
          marginBottom: '2rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <Analytics dashboardData={dashboardData} />
        </div>
      )}

      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '2rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <CustomerList customers={customers} />
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
