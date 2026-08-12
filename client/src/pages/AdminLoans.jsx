import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar/Navbar';
import Sidebar from '../components/Sidebar/Sidebar';
import api from '../services/api';

const emptyForm = {
  customerId: '',
  loanType: 'VEHICLE LOAN',
  principalAmount: '',
  interestRate: 1.5,
  durationMonths: 12,
  startDate: '',
  vehicleName: '',
  vehicleNumber: '',
  vehicleYear: '',
  location: '',
  surveyNumber: '',
  area: '',
};

function AdminLoans() {
  const [loans, setLoans] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    try {
      const [loanRes, customerRes] = await Promise.all([
        api.get('/loans'),
        api.get('/customers'),
      ]);
      setLoans(loanRes.data);
      setCustomers(customerRes.data);
    } catch (error) {
      console.error('Load admin loans failed', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await api.post('/loans', {
        ...form,
        principalAmount: Number(form.principalAmount),
        interestRate: Number(form.interestRate),
        durationMonths: Number(form.durationMonths),
        vehicleYear: form.vehicleYear ? Number(form.vehicleYear) : undefined,
        area: form.area ? Number(form.area) : undefined,
      });

      setSuccess('Loan created successfully.');
      setForm(emptyForm);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create loan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar role="ADMIN" />
      <main className="content-area">
        <Navbar role="ADMIN" title="Loans" />

        <div className="panel admin-panel">
          <div className="page-header-row">
            <div>
              <p className="eyebrow">Create</p>
              <h2>New loan</h2>
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form onSubmit={handleSubmit} className="form-grid">
            <label>
              Customer
              <select name="customerId" value={form.customerId} onChange={handleChange} required>
                <option value="">Select customer</option>
                {customers.map((customer) => (
                  <option key={customer._id} value={customer._id}>{customer.name}</option>
                ))}
              </select>
            </label>

            <label>
              Loan type
              <select name="loanType" value={form.loanType} onChange={handleChange}>
                <option value="VEHICLE LOAN">VEHICLE LOAN</option>
                <option value="LAND LOAN">LAND LOAN</option>
              </select>
            </label>

            <label>
              Principal amount
              <input type="number" name="principalAmount" value={form.principalAmount} onChange={handleChange} required />
            </label>

            <label>
              Interest rate (%)
              <input type="number" step="0.1" name="interestRate" value={form.interestRate} onChange={handleChange} />
            </label>

            <label>
              Duration (months)
              <input type="number" name="durationMonths" value={form.durationMonths} onChange={handleChange} required />
            </label>

            <label>
              Start date
              <input type="date" name="startDate" value={form.startDate} onChange={handleChange} required />
            </label>

            {form.loanType === 'VEHICLE LOAN' && (
              <>
                <label>
                  Vehicle name
                  <input name="vehicleName" value={form.vehicleName} onChange={handleChange} />
                </label>
                <label>
                  Vehicle number
                  <input name="vehicleNumber" value={form.vehicleNumber} onChange={handleChange} />
                </label>
                <label>
                  Vehicle year
                  <input type="number" name="vehicleYear" value={form.vehicleYear} onChange={handleChange} />
                </label>
              </>
            )}

            {form.loanType === 'LAND LOAN' && (
              <>
                <label>
                  Location
                  <input name="location" value={form.location} onChange={handleChange} />
                </label>
                <label>
                  Survey number
                  <input name="surveyNumber" value={form.surveyNumber} onChange={handleChange} />
                </label>
                <label>
                  Area (sq ft)
                  <input type="number" name="area" value={form.area} onChange={handleChange} />
                </label>
              </>
            )}

            <div className="form-actions full-width">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Creating loan...' : 'Create loan'}
              </button>
            </div>
          </form>
        </div>

        <div className="panel mt-3">
          <div className="page-header-row">
            <div>
              <p className="eyebrow">Overview</p>
              <h2>Loan list</h2>
            </div>
          </div>

          {loading ? (
            <p>Loading loans...</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Loan ID</th>
                  <th>Customer</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((loan) => (
                  <tr key={loan._id}>
                    <td>{loan.loanId}</td>
                    <td>{loan.customerId?.name || 'N/A'}</td>
                    <td>{loan.loanType}</td>
                    <td>₹{Number(loan.principalAmount || 0).toLocaleString('en-IN')}</td>
                    <td><span className="badge badge-success">{loan.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminLoans;
