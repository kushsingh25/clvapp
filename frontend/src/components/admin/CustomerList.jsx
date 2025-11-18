import React from 'react';
import { Users, TrendingUp, TrendingDown, Minus } from 'lucide-react';

const CustomerList = ({ customers }) => {
  const getSegmentBadgeColor = (segment) => {
    const colors = {
      'Champions': '#10b981',
      'Loyal Customers': '#3b82f6',
      'Potential Loyalists': '#8b5cf6',
      'New Customers': '#06b6d4',
      'At Risk': '#f59e0b',
      'Cant Lose Them': '#ef4444',
      'Hibernating': '#6b7280',
      'Need Attention': '#f97316'
    };
    return colors[segment] || '#9ca3af';
  };

  const getConfidenceIcon = (confidence) => {
    if (confidence === 'High' || confidence === 'Very High') {
      return <TrendingUp size={16} color="#10b981" />;
    } else if (confidence === 'Low' || confidence === 'Very Low') {
      return <TrendingDown size={16} color="#ef4444" />;
    }
    return <Minus size={16} color="#f59e0b" />;
  };

  return (
    <div>
      <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Users size={20} />
        All Customers ({customers.length})
      </h3>

      <div style={{ overflowX: 'auto' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          backgroundColor: 'white',
          borderRadius: '8px',
          overflow: 'hidden'
        }}>
          <thead>
            <tr style={{ backgroundColor: '#f3f4f6' }}>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Customer</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Segment</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>RFM Score</th>
              <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600' }}>Predicted CLV</th>
              <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>Confidence</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Last Updated</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr
                key={customer.id}
                style={{
                  borderTop: '1px solid #e5e7eb',
                  transition: 'background-color 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
              >
                <td style={{ padding: '1rem' }}>
                  <div>
                    <p style={{ margin: 0, fontWeight: '500' }}>{customer.name}</p>
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: '#666' }}>
                      {customer.email}
                    </p>
                  </div>
                </td>
                <td style={{ padding: '1rem' }}>
                  {customer.rfm_score ? (
                    <span style={{
                      backgroundColor: getSegmentBadgeColor(customer.rfm_score?.split('-')[0]),
                      color: 'white',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '600'
                    }}>
                      {customer.rfm_score}
                    </span>
                  ) : (
                    <span style={{ color: '#9ca3af', fontSize: '0.875rem' }}>No data</span>
                  )}
                </td>
                <td style={{ padding: '1rem' }}>
                  <p style={{ margin: 0, fontFamily: 'monospace' }}>
                    {customer.rfm_score || 'N/A'}
                  </p>
                </td>
                <td style={{ padding: '1rem', textAlign: 'right' }}>
                  <p style={{ 
                    margin: 0, 
                    fontWeight: '600', 
                    color: '#2563eb',
                    fontSize: '1.125rem'
                  }}>
                    {customer.predicted_clv 
                      ? `$${parseFloat(customer.predicted_clv).toFixed(2)}`
                      : 'N/A'}
                  </p>
                </td>
                <td style={{ padding: '1rem', textAlign: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                    {getConfidenceIcon(customer.confidence)}
                    <span style={{ fontSize: '0.875rem' }}>
                      {customer.confidence || 'N/A'}
                    </span>
                  </div>
                </td>
                <td style={{ padding: '1rem', fontSize: '0.875rem', color: '#666' }}>
                  {customer.last_updated 
                    ? new Date(customer.last_updated).toLocaleDateString()
                    : 'Never'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CustomerList;
