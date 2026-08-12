import React from 'react';

function CustomerDetails({ customer, loans = [] }) {
  if (!customer) {
    return <p>Select a customer to view details.</p>;
  }

  return (
    <>
      <div className="customer-detail-grid">
        <div>
          <strong>Name</strong>
          <p>{customer.name}</p>
        </div>
        <div>
          <strong>Email</strong>
          <p>{customer.email}</p>
        </div>
        <div>
          <strong>Phone</strong>
          <p>{customer.phone}</p>
        </div>
        <div>
          <strong>Status</strong>
          <p>{customer.status}</p>
        </div>
        <div className="full-width">
          <strong>Address</strong>
          <p>{customer.address}</p>
        </div>
        <div>
          <strong>Customer ID</strong>
          <p>{customer.customerId}</p>
        </div>
        <div>
          <strong>Username</strong>
          <p>{customer.username}</p>
        </div>
        {customer.userId && (
          <div>
            <strong>User Role</strong>
            <p>{customer.userId.role || 'CUSTOMER'}</p>
          </div>
        )}
      </div>

      <div className="customer-loans-panel mt-3">
        <div className="page-header-row">
          <div>
            <p className="eyebrow">Loan Information</p>
            <h3>{loans.length ? 'Customer Loans' : 'No loans found'}</h3>
          </div>
        </div>

        {loans.length === 0 ? (
          <p>No loan information available for this customer.</p>
        ) : (
          <div className="loan-grid">
            {loans.map((loan) => (
              <div key={loan._id} className="loan-card">
                <div>
                  <strong>Loan ID</strong>
                  <p>{loan.loanId}</p>
                </div>
                <div>
                  <strong>Loan Type</strong>
                  <p>{loan.loanType}</p>
                </div>
                <div>
                  <strong>Principal</strong>
                  <p>₹{Number(loan.principalAmount || 0).toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <strong>Total Payable</strong>
                  <p>₹{Number(loan.totalPayable || 0).toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <strong>Amount Paid</strong>
                  <p>₹{Number(loan.amountPaid || 0).toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <strong>Remaining Balance</strong>
                  <p>₹{Number(loan.remainingBalance || 0).toLocaleString('en-IN')}</p>
                </div>
                {loan.vehicleDetails && (
                  <div className="full-width">
                    <strong>Vehicle Details</strong>
                    <p>{loan.vehicleDetails.vehicleName || 'N/A'} · {loan.vehicleDetails.vehicleNumber || 'N/A'} · {loan.vehicleDetails.vehicleYear || 'N/A'}</p>
                  </div>
                )}
                {loan.landDetails && (
                  <div className="full-width">
                    <strong>Land Details</strong>
                    <p>{loan.landDetails.location || 'N/A'} · Survey: {loan.landDetails.surveyNumber || 'N/A'} · Area: {loan.landDetails.area || 'N/A'}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default CustomerDetails;
