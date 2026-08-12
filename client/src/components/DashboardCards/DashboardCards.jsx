import React from 'react';

function DashboardCards({ cards }) {
  return (
    <div className="card-grid">
      {cards.map((card) => (
        <div key={card.title} className={`card ${card.className || ''}`}>
          <h3>{card.title}</h3>
          <p>{card.value}</p>
          <span>{card.subtitle || card.description}</span>
        </div>
      ))}
    </div>
  );
}

export default DashboardCards;
