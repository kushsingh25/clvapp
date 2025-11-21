// frontend/src/components/admin/Analytics.jsx
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Analytics = ({ dashboardData }) => {
  const segmentData = Object.entries(dashboardData.segments || {}).map(([key, value]) => ({
    name: key.replace(/([A-Z])/g, ' $1').trim(),
    value: value || 0
  })).filter(item => item.value > 0); // Filter out zero values for cleaner charts

  const COLORS = {
    'champions': '#10b981',
    'loyal': '#3b82f6',
    'potential': '#8b5cf6',
    'at risk': '#f59e0b',
    'hibernating': '#6b7280'
  };

  // Helper function to safely format currency
  const formatCurrency = (value) => {
    const num = parseFloat(value);
    if (isNaN(num) || value === null || value === undefined) {
      return '$0.00';
    }
    return `$${num.toFixed(2)}`;
  };

  // Helper function to safely format CLV for table
  const formatCLV = (value) => {
    const num = parseFloat(value);
    if (isNaN(num) || value === null || value === undefined) {
      return 'N/A';
    }
    return `$${num.toFixed(2)}`;
  };

  return (
    <div>
      <h3 style={{ marginBottom: '1.5rem' }}>Customer Analytics</h3>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div style={{
          backgroundColor: '#dbeafe',
          borderRadius: '8px',
          padding: '1.5rem'
        }}>
          <p style={{ margin: '0 0 0.5rem 0', color: '#1e40af', fontSize: '0.875rem' }}>
            Total Customers
          </p>
          <p style={{ 
            fontSize: '2rem', 
            fontWeight: 'bold', 
            margin: 0,
            color: '#2563eb'
          }}>
            {dashboardData.total_customers || 0}
          </p>
        </div>

        <div style={{
          backgroundColor: '#dcfce7',
          borderRadius: '8px',
          padding: '1.5rem'
        }}>
          <p style={{ margin: '0 0 0.5rem 0', color: '#065f46', fontSize: '0.875rem' }}>
            Total Predicted CLV
          </p>
          <p style={{ 
            fontSize: '2rem', 
            fontWeight: 'bold', 
            margin: 0,
            color: '#10b981'
          }}>
            {formatCurrency(dashboardData.total_predicted_clv)}
          </p>
        </div>

        <div style={{
          backgroundColor: '#fef3c7',
          borderRadius: '8px',
          padding: '1.5rem'
        }}>
          <p style={{ margin: '0 0 0.5rem 0', color: '#92400e', fontSize: '0.875rem' }}>
            Average CLV
          </p>
          <p style={{ 
            fontSize: '2rem', 
            fontWeight: 'bold', 
            margin: 0,
            color: '#f59e0b'
          }}>
            {formatCurrency(dashboardData.average_clv)}
          </p>
        </div>
      </div>

      {/* Show message if no segment data */}
      {segmentData.length === 0 ? (
        <div style={{
          backgroundColor: '#f3f4f6',
          borderRadius: '8px',
          padding: '2rem',
          textAlign: 'center',
          marginBottom: '2rem'
        }}>
          <p style={{ margin: 0, color: '#6b7280' }}>
            No customer segments available yet. CLV predictions will appear after customers make purchases 
            and you run "Batch Update CLV".
          </p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '2rem',
          marginTop: '2rem'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '1.5rem',
            border: '1px solid #e5e7eb'
          }}>
            <h4 style={{ marginTop: 0 }}>Customer Segments Distribution</h4>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={segmentData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {segmentData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[entry.name.toLowerCase()] || '#6b7280'} 
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '1.5rem',
            border: '1px solid #e5e7eb'
          }}>
            <h4 style={{ marginTop: 0 }}>Segment Breakdown</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={segmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {dashboardData.top_customers && dashboardData.top_customers.length > 0 && (
        <div style={{
          marginTop: '2rem',
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '1.5rem',
          border: '1px solid #e5e7eb'
        }}>
          <h4 style={{ marginTop: 0 }}>Top 10 Customers by Predicted CLV</h4>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Rank</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Customer ID</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Segment</th>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>Predicted CLV</th>
                </tr>
              </thead>
              <tbody>
                {dashboardData.top_customers
                  .filter(customer => customer.predicted_clv !== null && !isNaN(parseFloat(customer.predicted_clv)))
                  .map((customer, index) => (
                  <tr key={customer.customer_id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{
                        backgroundColor: index < 3 ? '#fbbf24' : '#e5e7eb',
                        color: index < 3 ? 'white' : '#374151',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '12px',
                        fontSize: '0.875rem',
                        fontWeight: '600'
                      }}>
                        #{index + 1}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>{customer.customer_id}</td>
                    <td style={{ padding: '0.75rem' }}>{customer.rfm_score || 'N/A'}</td>
                    <td style={{ 
                      padding: '0.75rem', 
                      textAlign: 'right',
                      fontWeight: '600',
                      color: '#2563eb'
                    }}>
                      {formatCLV(customer.predicted_clv)}
                    </td>
                  </tr>
                ))}
                {dashboardData.top_customers.filter(c => c.predicted_clv !== null && !isNaN(parseFloat(c.predicted_clv))).length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ padding: '1.5rem', textAlign: 'center', color: '#6b7280' }}>
                      No CLV predictions available yet. Run "Batch Update CLV" to calculate predictions.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
