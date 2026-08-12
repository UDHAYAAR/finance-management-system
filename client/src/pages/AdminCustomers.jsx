import { useEffect, useMemo, useState } from 'react';
import Navbar from '../components/Navbar/Navbar';
import Sidebar from '../components/Sidebar/Sidebar';
import api from '../services/api';

const emptyForm = {
  name: '',
  address: '',
  phone: '',
  email: '',
  username: '',
  status: 'ACTIVE',
};

const emptyLoanForm = {
  loanId: '',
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

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [loanForm, setLoanForm] = useState(emptyLoanForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadCustomers = async () => {
    try {
      const res = await api.get('/customers');
      setCustomers(res.data);
    } catch (error) {
      console.error('Customers fetch failed', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleLoanChange = (event) => {
    setLoanForm({ ...loanForm, [event.target.name]: event.target.value });
  };

  const loanSummary = useMemo(() => {
    const principal = Number(loanForm.principalAmount || 0);
    const interestRate = Number(loanForm.interestRate || 0);
    const durationMonths = Number(loanForm.durationMonths || 0);

    if (!principal || !durationMonths) {
      return null;
    }

    const totalInterest = (principal * interestRate * durationMonths) / 100;
    const totalPayable = principal + totalInterest;
    const monthlyPayment = totalPayable / durationMonths;

    return {
      totalInterest,
      totalPayable,
      monthlyPayment,
    };
  }, [loanForm.principalAmount, loanForm.interestRate, loanForm.durationMonths]);

  const hasLoanDetails = () => {
    if (!editingId) {
      return Boolean(
        loanForm.principalAmount ||
        loanForm.startDate ||
        loanForm.vehicleName ||
        loanForm.vehicleNumber ||
        loanForm.location ||
        loanForm.surveyNumber ||
        loanForm.area
      );
    }

    return false;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingId) {
        await api.put(`/customers/${editingId}`, form);
        setSuccess('Customer updated successfully.');
      } else {
        const customerPayload = { ...form, password: 'Temp@12345' };
        const customerResponse = await api.post('/customers', customerPayload);
        const createdCustomer = customerResponse.data.customer || customerResponse.data;

        if (hasLoanDetails()) {
          const loanPayload = {
            customerId: createdCustomer._id,
            loanId: loanForm.loanId || undefined,
            loanType: loanForm.loanType,
            principalAmount: Number(loanForm.principalAmount),
            interestRate: Number(loanForm.interestRate),
            durationMonths: Number(loanForm.durationMonths),
            startDate: loanForm.startDate,
            vehicleName: loanForm.vehicleName,
            vehicleNumber: loanForm.vehicleNumber,
            vehicleYear: loanForm.vehicleYear ? Number(loanForm.vehicleYear) : undefined,
            location: loanForm.location,
            surveyNumber: loanForm.surveyNumber,
            area: loanForm.area ? Number(loanForm.area) : undefined,
          };

          if (!loanPayload.principalAmount || !loanPayload.durationMonths || !loanPayload.startDate) {
            throw new Error('Loan amount, duration, and start date are required when creating a loan.');
          }

          await api.post('/loans', loanPayload);
          setSuccess('Customer and loan created successfully.');
        } else {
          setSuccess('Customer created successfully.');
        }
      }

      setForm(emptyForm);
      setLoanForm(emptyLoanForm);
      setEditingId(null);
      await loadCustomers();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to save customer.');
    }
  };

  const handleEdit = (customer) => {
    setEditingId(customer._id);
    setForm({
      name: customer.name,
      address: customer.address,
      phone: customer.phone,
      email: customer.email,
      username: customer.username,
      status: customer.status,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer?')) {
      return;
    }

    try {
      await api.delete(`/customers/${id}`);
      setSuccess('Customer deleted successfully.');
      await loadCustomers();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete customer.');
    }
  };

  return (
    <div className="app-shell">
      <Sidebar role="ADMIN" />
      <main className="content-area">
        <Navbar role="ADMIN" title="Customers" />

        <div className="panel admin-panel">
          <div className="page-header-row">
            <div>
              <p className="eyebrow">Manage</p>
              <h2>{editingId ? 'Edit customer' : 'Add customer'}</h2>
            </div>
            {editingId && (
              <button className="btn btn-secondary" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
                Cancel edit
              </button>
            )}
          </div>

          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form onSubmit={handleSubmit} className="form-grid">
            <label>
              Name
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>
            <label>
              Username
              <input name="username" value={form.username} onChange={handleChange} required />
            </label>
            <label className="full-width">
              Address
              <input name="address" value={form.address} onChange={handleChange} required />
            </label>
            <label>
              Phone
              <input name="phone" value={form.phone} onChange={handleChange} required />
            </label>
            <label>
              Email
              <input type="email" name="email" value={form.email} onChange={handleChange} required />
            </label>
            <label>
              Status
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="DEACTIVATED">DEACTIVATED</option>
              </select>
            </label>

            {!editingId && (
              <>
                <div className="full-width">
                  <h3 className="mt-3">Loan details</h3>
                </div>

                <label>
                  Loan ID
                  <input name="loanId" value={loanForm.loanId} onChange={handleLoanChange} placeholder="Enter loan ID or leave blank" />
                </label>
                <label>
                  Loan type
                  <select name="loanType" value={loanForm.loanType} onChange={handleLoanChange}>
                    <option value="VEHICLE LOAN">VEHICLE LOAN</option>
                    <option value="LAND LOAN">LAND LOAN</option>
                  </select>
                </label>

                <label>
                  Principal amount
                  <input type="number" name="principalAmount" value={loanForm.principalAmount} onChange={handleLoanChange} />
                </label>

                <label>
                  Interest rate (%)
                  <input type="number" step="0.1" name="interestRate" value={loanForm.interestRate} onChange={handleLoanChange} />
                </label>

                <label>
                  Duration (months)
                  <input type="number" name="durationMonths" value={loanForm.durationMonths} onChange={handleLoanChange} />
                </label>

                <label>
                  Start date
                  <input type="date" name="startDate" value={loanForm.startDate} onChange={handleLoanChange} />
                </label>

                {loanForm.loanType === 'VEHICLE LOAN' && (
                  <>
                    <label>
                      Vehicle name
                      <input name="vehicleName" value={loanForm.vehicleName} onChange={handleLoanChange} />
                    </label>
                    <label>
                      Vehicle number
                      <input name="vehicleNumber" value={loanForm.vehicleNumber} onChange={handleLoanChange} />
                    </label>
                    <label>
                      Vehicle year
                      <input type="number" name="vehicleYear" value={loanForm.vehicleYear} onChange={handleLoanChange} />
                    </label>
                  </>
                )}

                {loanForm.loanType === 'LAND LOAN' && (
                  <>
                    <label>
                      Location
                      <input name="location" value={loanForm.location} onChange={handleLoanChange} />
                    </label>
                    <label>
                      Survey number
                      <input name="surveyNumber" value={loanForm.surveyNumber} onChange={handleLoanChange} />
                    </label>
                    <label>
                      Area (sq ft)
                      <input type="number" name="area" value={loanForm.area} onChange={handleLoanChange} />
                    </label>
                  </>
                )}

                {loanSummary && (
                  <div className="full-width">
                    <div className="panel mt-2" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                      <div className="page-header-row">
                        <div>
                          <p className="eyebrow">Loan summary</p>
                          <h3>Auto-calculated amount</h3>
                        </div>
                      </div>

                      <div className="form-grid">
                        <label>
                          Principal amount
                          <input value={`₹${Number(loanForm.principalAmount || 0).toLocaleString('en-IN')}`} readOnly />
                        </label>
                        <label>
                          Total interest
                          <input value={`₹${Number(loanSummary.totalInterest || 0).toLocaleString('en-IN')}`} readOnly />
                        </label>
                        <label>
                          Total payable
                          <input value={`₹${Number(loanSummary.totalPayable || 0).toLocaleString('en-IN')}`} readOnly />
                        </label>
                        <label>
                          Monthly installment
                          <input value={`₹${Number(loanSummary.monthlyPayment || 0).toLocaleString('en-IN')}`} readOnly />
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="form-actions full-width">
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Save changes' : 'Add customer and loan'}
              </button>
            </div>
          </form>
        </div>

        <div className="panel mt-3">
          <div className="page-header-row">
            <div>
              <p className="eyebrow">Overview</p>
              <h2>Customer list</h2>
            </div>
          </div>

          {loading ? (
            <p>Loading customers...</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer._id}>
                    <td>{customer.name}</td>
                    <td>{customer.username}</td>
                    <td>{customer.email}</td>
                    <td>{customer.phone}</td>
                    <td>
                      <span className={`badge ${customer.status === 'ACTIVE' ? 'badge-success' : customer.status === 'DEACTIVATED' ? 'badge-danger' : 'badge-warning'}`}>
                        {customer.status}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button className="btn btn-secondary small-btn" onClick={() => handleEdit(customer)}>Edit</button>
                        <button className="btn btn-danger small-btn" onClick={() => handleDelete(customer._id)}>Delete</button>
                      </div>
                    </td>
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

export default AdminCustomers;
