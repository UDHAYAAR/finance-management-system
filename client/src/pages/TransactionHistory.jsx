import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function TransactionHistory() {
  const { user } = useAuth();

  const [customerDisbursements, setCustomerDisbursements] = useState([]);
  const [totals, setTotals] = useState({
    amount: 0,
    pending: 0,
    customers: 0,
  });
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    const fetchDisbursements = async () => {
      try {
        const transactionEndpoint =
          user?.role === 'CUSTOMER'
            ? `/transactions/customer/${user.customerId}`
            : '/transactions';

        const loanEndpoint =
          user?.role === 'CUSTOMER'
            ? `/customers/${user.customerId}/loans`
            : '/loans';

        const [transactionRes, loanRes] = await Promise.all([
          api.get(transactionEndpoint).catch(() => ({ data: [] })),
          api.get(loanEndpoint).catch(() => ({ data: [] })),
        ]);

        // Get only disbursement transactions
        const outgoingTransactions = (transactionRes.data || []).filter(
          (tx) => {
            const type = String(tx.type || '').toUpperCase();
            return type.includes('DISBURSE');
          }
        );

        const loanRecords = loanRes.data || [];

        // Get loan IDs that already have a disbursement transaction
        const disbursementLoanIds = new Set(
          outgoingTransactions
            .map((tx) => tx.loanId?._id || tx.loanId)
            .filter(Boolean)
            .map(String)
        );

        // Group transactions by customer
        const grouped = outgoingTransactions.reduce((map, tx) => {
          const customerKey =
            tx.customerId?._id || tx.customerId || 'unknown';

          if (!map[customerKey]) {
            map[customerKey] = {
              customerId: customerKey,
              name: tx.customerId?.name || 'N/A',
              address: tx.customerId?.address || 'N/A',
              totalDisbursed: 0,
              pendingBalance: 0,
            };
          }

          map[customerKey].totalDisbursed += Number(tx.amount || 0);

          map[customerKey].pendingBalance += Number(
            tx.loanId?.remainingBalance || 0
          );

          return map;
        }, {});

        // Use loan records as fallback when a loan does not
        // already have a disbursement transaction
        loanRecords.forEach((loan) => {
          const loanId = loan._id || loan.loanId;

          if (loanId && disbursementLoanIds.has(String(loanId))) {
            return;
          }

          const customerKey =
            loan.customerId?._id || loan.customerId || 'unknown';

          if (!grouped[customerKey]) {
            grouped[customerKey] = {
              customerId: customerKey,
              name: loan.customerId?.name || 'N/A',
              address: loan.customerId?.address || 'N/A',
              totalDisbursed: 0,
              pendingBalance: 0,
            };
          }

          grouped[customerKey].totalDisbursed += Number(
            loan.principalAmount || 0
          );

          grouped[customerKey].pendingBalance += Number(
            loan.remainingBalance || 0
          );
        });

        const disbursements = Object.values(grouped);

        const totalAmount = disbursements.reduce(
          (sum, item) => sum + item.totalDisbursed,
          0
        );

        const totalPending = disbursements.reduce(
          (sum, item) => sum + item.pendingBalance,
          0
        );

        setCustomerDisbursements(disbursements);

        setTotals({
          amount: totalAmount,
          pending: totalPending,
          customers: disbursements.length,
        });
      } catch (error) {
        console.error(
          'Failed to load disbursement details:',
          error
        );
      }
    };

    fetchDisbursements();
  }, [user]);

  return (
    <div className="page">
      <h2>Disbursement Details</h2>

      <div className="panel mb-3">
        <div className="panel-grid two-card-grid">
          <div className="panel-card panel-card-outgoing">
            <div className="panel-card-header">
              <span className="icon icon-outgoing">⇩</span>
              <p className="eyebrow">Total Disbursed</p>
            </div>

            <h3>
              ₹{totals.amount.toLocaleString('en-IN')}
            </h3>

            <p>
              {totals.customers} customers received funds
            </p>
          </div>

          <div className="panel-card panel-card-outgoing">
            <div className="panel-card-header">
              <span className="icon icon-outgoing">⇩</span>
              <p className="eyebrow">Total Pending</p>
            </div>

            <h3>
              ₹{totals.pending.toLocaleString('en-IN')}
            </h3>

            <p>
              Pending balance across disbursed loans
            </p>
          </div>
        </div>
      </div>

      <p
        style={{
          color: '#475569',
          marginBottom: '1rem',
        }}
      >
        Counts outgoing disbursement transactions containing{' '}
        <strong>DISBURSE</strong>. If disbursement transactions are
        missing, loan principal values are used as a fallback for
        customer totals.
      </p>

      <div className="panel">
        <h3>Outgoing Disbursement Customers</h3>

        <table className="table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Address</th>
              <th>Disbursed Amount</th>
              <th>Pending Balance</th>
            </tr>
          </thead>

          <tbody>
            {customerDisbursements.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  style={{
                    textAlign: 'center',
                    padding: '1.5rem',
                  }}
                >
                  No outgoing disbursement details available.
                </td>
              </tr>
            ) : (
              customerDisbursements.map((item) => (
                <tr key={item.customerId}>
                  <td>{item.name}</td>

                  <td>{item.address}</td>

                  <td>
                    ₹
                    {Number(item.totalDisbursed).toLocaleString(
                      'en-IN'
                    )}
                  </td>

                  <td
                    style={{
                      cursor: 'pointer',
                      color: '#064e3b',
                      fontWeight: '600',
                    }}
                    onClick={() =>
                      setSelectedCustomer((prev) =>
                        prev?.customerId === item.customerId
                          ? null
                          : item
                      )
                    }
                    title="Click to view pending details"
                  >
                    ₹
                    {Number(item.pendingBalance).toLocaleString(
                      'en-IN'
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedCustomer && (
        <div className="details-panel">
          <div className="details-panel-header">
            <h3>
              Pending details for {selectedCustomer.name}
            </h3>

            <p>
              Click the pending amount again or close to hide
              details.
            </p>
          </div>

          <div className="details-summary">
            <div>
              <strong>Pending Amount</strong>

              <span>
                ₹
                {Number(
                  selectedCustomer.pendingBalance
                ).toLocaleString('en-IN')}
              </span>
            </div>

            <div>
              <strong>Disbursed Amount</strong>

              <span>
                ₹
                {Number(
                  selectedCustomer.totalDisbursed
                ).toLocaleString('en-IN')}
              </span>
            </div>

            <div>
              <strong>Customer Address</strong>

              <span>
                {selectedCustomer.address || 'N/A'}
              </span>
            </div>
          </div>

          <button
            className="btn btn-secondary"
            type="button"
            onClick={() => setSelectedCustomer(null)}
          >
            Close details
          </button>
        </div>
      )}
    </div>
  );
}

export default TransactionHistory;