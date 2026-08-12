import { NavLink } from 'react-router-dom';

const adminLinks = [
  { to: '/admin-dashboard', label: 'Dashboard' },
  { to: '/admin/customers', label: 'Customers' },
  { to: '/admin/payments', label: 'Payments' },
  { to: '/admin/transactions', label: 'Transactions' },
  { to: '/admin/notifications', label: 'Notifications' },
  { to: '/admin/reports', label: 'Reports' },
];

const customerLinks = [
  { to: '/customer-dashboard', label: 'Dashboard' },
  { to: '/customer/profile', label: 'Profile' },
  { to: '/customer/loan', label: 'Loan' },
  { to: '/customer/payment', label: 'Payment' },
  { to: '/customer/transactions', label: 'Transactions' },
  { to: '/customer/notifications', label: 'Notifications' },
];

function Sidebar({ role }) {
  const links = role === 'ADMIN' ? adminLinks : customerLinks;

  return (
    <aside className="sidebar">
      <div className="brand-block">
        <h2>FinTrack</h2>
        <span>Finance System</span>
      </div>
      <nav className="nav-links">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
