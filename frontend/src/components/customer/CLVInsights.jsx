// frontend/src/components/customer/CLVInsights.jsx
import React, { useState, useEffect } from 'react';
import { TrendingUp, AlertCircle, RefreshCw } from 'lucide-react';
import { getCLVPrediction } from '../../services/api';
import Loading from '../common/Loading';

const CLVInsights = ({ customerId }) => {
  const [clvData, setClvData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (customerId) {
      fetchCLVData();
    }
  }, [customerId]);

  const fetchCLVData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getCLVPrediction(customerId);
      setClvData(response.data);
    } catch (err) {
      console.error('Error fetching CLV data:', err);
      setError('Failed to load CLV insights');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading message="Loading CLV insights..." />;

  if (error) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '2rem',
        color: '#ef4444'
      }}>
        <AlertCircle size={48} style={{ margin: '0 auto 1rem' }} />
        <p>{error}</p>
        <button
          onClick={fetchCLVData}
          style={{
            marginTop: '1rem',
            padding: '0.5rem 1rem',
            backgroundColor: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  // Check if we have valid CLV data
  if (!clvData || clvData.message?.includes('No purchase history') || 
      (!clvData.predicted_clv && clvData.purchase_count === 0)) {
    return (
      <div style={{
        backgroundColor: '#fef3c7',
        border: '1px solid #fbbf24',
        borderRadius: '8px',
        padding: '1.5rem',
        textAlign: 'center'
      }}>
        <AlertCircle size={32} color="#f59e0b" style={{ margin: '0 auto 0.5rem' }} />
        <h4 style={{ margin: '0 0 0.5rem 0', color: '#92400e' }}>No Data Available</h4>
        <p style={{ margin: 0, color: '#b45309', fontSize: '0.875rem' }}>
          Make some purchases to see your customer lifetime value prediction!
        </p>
      </div>
    );
  }

  const getConfidenceColor = (confidence) => {
    switch (confidence) {
      case 'Very High': return '#10b981';
      case 'High': return '#22c55e';
      case 'Medium': return '#f59e0b';
      case 'Low': return '#f97316';
      case 'Very Low': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getSegmentColor = (segment) => {
    const colors = {
      'Champions': '#10b981',
      'Loyal Customers': '#3b82f6',
      'Potential Loyalists': '#8b5cf6',
      'New Customers': '#06b6d4',
      'At Risk': '#f59e0b',
      'Cant Lose Them': '#ef4444',
      'Hibernating': '#6b7280',
      'Need Attention': '#f97316',
      'Insufficient Data': '#9ca3af'
    };
    return colors[segment] || '#6b7280';
  };

  return (
    <div>
      <h3 style={{ 
        marginBottom: '1.5rem', 
        display: 'flex', 
        alignItems: 'center', 
        gap: '0.5rem' 
      }}>
        <TrendingUp size={20} />
        Your CLV Insights
      </h3>

      {/* Predicted CLV Card */}
      <div style={{
        backgroundColor: '#dbeafe',
        borderRadius: '8px',
        padding: '1.5rem',
        marginBottom: '1rem',
        textAlign: 'center'
      }}>
        <p style={{ margin: '0 0 0.5rem 0', color: '#1e40af', fontSize: '0.875rem' }}>
          Predicted Customer Lifetime Value
        </p>
        <p style={{ 
          fontSize: '2.5rem', 
          fontWeight: 'bold', 
          margin: 0,
          color: '#2563eb'
        }}>
          ${clvData.predicted_clv ? parseFloat(clvData.predicted_clv).toFixed(2) : '0.00'}
        </p>
        <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: '#3b82f6' }}>
          Next {clvData.prediction_period_months || 12} months
        </p>
      </div>

      {/* Customer Segment */}
      {clvData.segment && (
        <div style={{
          backgroundColor: '#f3f4f6',
          borderRadius: '8px',
          padding: '1rem',
          marginBottom: '1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span style={{ color: '#374151' }}>Customer Segment</span>
          <span style={{
            backgroundColor: getSegmentColor(clvData.segment),
            color: 'white',
            padding: '0.25rem 0.75rem',
            borderRadius: '12px',
            fontSize: '0.875rem',
            fontWeight: '600'
          }}>
            {clvData.segment}
          </span>
        </div>
      )}

      {/* RFM Scores */}
      {clvData.rfm_score && (
        <div style={{
          backgroundColor: '#f3f4f6',
          borderRadius: '8px',
          padding: '1rem',
          marginBottom: '1rem'
        }}>
          <p style={{ margin: '0 0 0.75rem 0', fontWeight: '500', color: '#374151' }}>
            RFM Score: {clvData.rfm_score}
          </p>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <div style={{
              flex: 1,
              backgroundColor: '#dbeafe',
              padding: '0.5rem',
              borderRadius: '6px',
              textAlign: 'center'
            }}>
              <p style={{ margin: 0, fontSize: '0.75rem', color: '#1e40af' }}>Recency</p>
              <p style={{ margin: 0, fontWeight: 'bold', color: '#2563eb' }}>{clvData.r_score || '-'}</p>
            </div>
            <div style={{
              flex: 1,
              backgroundColor: '#dcfce7',
              padding: '0.5rem',
              borderRadius: '6px',
              textAlign: 'center'
            }}>
              <p style={{ margin: 0, fontSize: '0.75rem', color: '#065f46' }}>Frequency</p>
              <p style={{ margin: 0, fontWeight: 'bold', color: '#10b981' }}>{clvData.f_score || '-'}</p>
            </div>
            <div style={{
              flex: 1,
              backgroundColor: '#fef3c7',
              padding: '0.5rem',
              borderRadius: '6px',
              textAlign: 'center'
            }}>
              <p style={{ margin: 0, fontSize: '0.75rem', color: '#92400e' }}>Monetary</p>
              <p style={{ margin: 0, fontWeight: 'bold', color: '#f59e0b' }}>{clvData.m_score || '-'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1rem' }}>
        <div style={{
          backgroundColor: '#f3f4f6',
          padding: '0.75rem',
          borderRadius: '6px'
        }}>
          <p style={{ margin: 0, fontSize: '0.75rem', color: '#6b7280' }}>Days Since Last Purchase</p>
          <p style={{ margin: 0, fontWeight: '600' }}>
            {clvData.recency !== null ? Math.round(clvData.recency) : '-'}
          </p>
        </div>
        <div style={{
          backgroundColor: '#f3f4f6',
          padding: '0.75rem',
          borderRadius: '6px'
        }}>
          <p style={{ margin: 0, fontSize: '0.75rem', color: '#6b7280' }}>Total Purchases</p>
          <p style={{ margin: 0, fontWeight: '600' }}>{clvData.frequency || clvData.purchase_count || 0}</p>
        </div>
        <div style={{
          backgroundColor: '#f3f4f6',
          padding: '0.75rem',
          borderRadius: '6px'
        }}>
          <p style={{ margin: 0, fontSize: '0.75rem', color: '#6b7280' }}>Avg Order Value</p>
          <p style={{ margin: 0, fontWeight: '600' }}>
            ${clvData.monetary ? parseFloat(clvData.monetary).toFixed(2) : '0.00'}
          </p>
        </div>
        <div style={{
          backgroundColor: '#f3f4f6',
          padding: '0.75rem',
          borderRadius: '6px'
        }}>
          <p style={{ margin: 0, fontSize: '0.75rem', color: '#6b7280' }}>Predicted Transactions</p>
          <p style={{ margin: 0, fontWeight: '600' }}>
            {clvData.predicted_transactions ? parseFloat(clvData.predicted_transactions).toFixed(1) : '-'}
          </p>
        </div>
      </div>

      {/* Confidence */}
      <div style={{
        backgroundColor: '#f9fafb',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '1rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#374151' }}>Prediction Confidence</p>
          <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem', color: '#6b7280' }}>
            {clvData.message || `Based on ${clvData.purchase_count || 0} purchases`}
          </p>
        </div>
        <span style={{
          backgroundColor: getConfidenceColor(clvData.confidence),
          color: 'white',
          padding: '0.25rem 0.75rem',
          borderRadius: '12px',
          fontSize: '0.75rem',
          fontWeight: '600'
        }}>
          {clvData.confidence || 'N/A'}
        </span>
      </div>

      {/* Refresh Button */}
      <button
        onClick={fetchCLVData}
        style={{
          marginTop: '1rem',
          width: '100%',
          padding: '0.75rem',
          backgroundColor: '#f3f4f6',
          border: '1px solid #e5e7eb',
          borderRadius: '6px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          color: '#374151',
          fontSize: '0.875rem'
        }}
      >
        <RefreshCw size={16} />
        Refresh Insights
      </button>
    </div>
  );
};

export default CLVInsights;
