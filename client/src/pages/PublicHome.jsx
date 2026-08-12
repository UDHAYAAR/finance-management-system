import React from "react";
import { Link } from "react-router-dom";
import "./PublicHome.css";

function PublicHome() {
  return (
    <div className="home-page">
      <div className="home-content">
        <h1>
          <span style={{ color: "#155eef" }}>FinTrack</span>
          {" - Finance Management System"}
        </h1>

        <p>
          Track customer loans, payments, reports, and outstanding
          balances through one secure dashboard.
        </p>

        <div className="cta-row">
          <Link to="/login" className="btn btn-primary">
            Admin Login
          </Link>

          <Link to="/user" className="btn btn-secondary">
            User Portal
          </Link>
        </div>
      </div>
    </div>
  );
}

export default PublicHome;