import { useEffect, useState } from 'react';
import api from '../services/api';

const formatMonthValue = (year, month) => `${year}-${String(month).padStart(2, '0')}`;

function Reports() {
  const now = new Date();
  const [monthly, setMonthly] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(formatMonthValue(now.getFullYear(), now.getMonth() + 1));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMonthly = async () => {
      setLoading(true);
      try {
        const [year, month] = selectedMonth.split('-');
        const res = await api.get(`/reports/monthly?year=${year}&month=${month}`);
        setMonthly(res.data);
      } catch (error) {
        console.error('Monthly report failed', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMonthly();
  }, [selectedMonth]);

  return (
    <div className="page">
      <div className="page-header-row">
        <div>
          <h2>Reports</h2>
          <p className="muted">Review monthly income/outgoing and overall totals.</p>
        </div>
        <div>
          <label className="muted" htmlFor="report-month">Select month</label>
          <input
            id="report-month"
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
        </div>
      </div>

      <div className="card-grid mt-2">
        <div className="card status-collected">
          <span>Monthly Incoming</span>
          <h3>₹{Number(monthly?.income || 0).toLocaleString('en-IN')}</h3>
          <p className="muted">{monthly?.period || monthly?.month || 'Loading...'}</p>
        </div>
        <div className="card status-outstanding">
          <span>Monthly Outgoing</span>
          <h3>₹{Number(monthly?.outgoing || 0).toLocaleString('en-IN')}</h3>
          <p className="muted">{monthly?.period || monthly?.month || 'Loading...'}</p>
        </div>
        <div className="card">
          <span>Monthly Net</span>
          <h3>₹{Number(monthly?.net || 0).toLocaleString('en-IN')}</h3>
          <p className="muted">Income minus outgoing</p>
        </div>
      </div>

      {loading && <div className="page-loading">Loading monthly report...</div>}
    </div>
  );
}

export default Reports;
