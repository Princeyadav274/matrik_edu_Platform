import React, { useState } from 'react';
import { DollarSign, Send, ArrowUpRight } from 'lucide-react';

export default function EarningsCard({ mentorId, API_URL }) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawSuccess, setWithdrawSuccess] = useState(false);

  React.useEffect(() => {
    const fetchEarnings = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/mentor/${mentorId}/earnings`);
        const result = await res.json();
        if (result.success) {
          setData(result.data);
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError('Failed to fetch earnings data');
      } finally {
        setLoading(false);
      }
    };
    fetchEarnings();
  }, [mentorId, API_URL]);

  const handleWithdraw = () => {
    setIsWithdrawing(true);
    // Mock withdraw process
    setTimeout(() => {
      setIsWithdrawing(false);
      setWithdrawSuccess(true);
      setTimeout(() => setWithdrawSuccess(false), 3000);
    }, 1500);
  };

  if (loading) {
    return (
      <div className="earnings-container">
        <div className="earnings-table-card glass mentor-loading-shimmer" style={{ height: '350px' }} />
        <div className="earnings-chart-card glass mentor-loading-shimmer" style={{ height: '350px' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mentor-error-card">
        <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Failed to load earnings</h3>
        <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
      </div>
    );
  }

  const history = data?.history || [];
  const chartData = data?.chartData || [];
  const totalEarned = data?.totalEarned || 0;

  // Calculate maximum value for chart scale calculation
  const maxAmount = Math.max(...chartData.map(c => c.amount), 100);

  return (
    <div className="earnings-container animate-fade-in">
      {/* Payouts Table */}
      <div className="earnings-table-card glass">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
          <div>
            <h3 className="gradient-text" style={{ fontSize: '1.25rem' }}>Earnings History</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Breakdown of student subscriptions and design review payouts.</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: '600' }}>Balance Due</span>
            <span className="gradient-text-accent" style={{ fontSize: '1.75rem', fontWeight: '800', fontFamily: 'var(--font-heading)' }}>
              ${totalEarned}
            </span>
          </div>
        </div>

        <div className="roster-table-wrapper" style={{ maxHeight: '250px', overflowY: 'auto' }}>
          {history.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No payments accrued this month.
            </div>
          ) : (
            <table className="roster-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Student</th>
                  <th>Project</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {history.map((row, idx) => (
                  <tr key={idx}>
                    <td>
                      <span className={`badge ${row.type === 'Subscription' ? 'badge-primary' : 'badge-accent'}`}>
                        {row.type}
                      </span>
                    </td>
                    <td style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{row.studentName}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{row.projectName}</td>
                    <td style={{ fontWeight: '600', color: 'var(--primary)' }}>+${row.amount}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{row.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Chart and Withdraw Card */}
      <div className="earnings-chart-card glass">
        <h3 className="gradient-text" style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Weekly Distribution</h3>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Earnings metrics grouped by weekly intervals.</p>
        
        {/* CSS Only Chart */}
        <div className="earnings-css-chart">
          {chartData.map((week, idx) => {
            const pct = Math.max(10, Math.round((week.amount / maxAmount) * 100));
            return (
              <div key={idx} className="chart-bar-container">
                <div 
                  className="chart-bar-fill" 
                  style={{ height: `${pct * 1.5}px` }}
                >
                  <span className="chart-bar-amount">${Math.round(week.amount)}</span>
                </div>
                <span className="chart-bar-label">{week.week}</span>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button 
            className="btn btn-primary" 
            onClick={handleWithdraw} 
            disabled={totalEarned === 0 || isWithdrawing}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}
          >
            {isWithdrawing ? (
              <span>Initiating Transfer...</span>
            ) : withdrawSuccess ? (
              <span>Payout Transferred!</span>
            ) : (
              <>
                Request Withdraw <ArrowUpRight size={16} />
              </>
            )}
          </button>
          {withdrawSuccess && (
            <span style={{ fontSize: '0.75rem', color: 'var(--accent)', textAlign: 'center', fontWeight: '500' }}>
              Payout requested successfully. Funds will arrive in your wallet in 1-2 days.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
