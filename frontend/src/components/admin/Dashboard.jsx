import React, { useState, useEffect } from 'react';
import { RefreshCw, Download } from 'lucide-react';
import { getAllCustomers, getDashboard, triggerBatchUpdate } from '../../services/api';
import CustomerList from './CustomerList';
import Analytics from './Analytics';
import Loading from '../common/Loading';

const Dashboard = () => {
  const [customers, setCustomers] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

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
      alert('Batch update completed successfully!');
      await fetchData();
      setUpdating(false);
    } catch (error) {
      alert('Error during batch update. Please try again.');
      console.error(error);
      setUpdating(false);
    }
  };

  if (loading) return <Loading message="Loading dashboard..." />;

  return (
    <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h2 style={{ margin: 0 }}>Admin Dashboard</h2>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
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
              fontSize: '1rem'
            }}
          >
            <RefreshCw 
              size={18} 
              style={{ animation: updating ? 'spin 1s linear infinite' : 'none' }}
            />
            {updating ? 'Updating...' : 'Batch Update CLV'}
          </button>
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
