'use client';

import Link from 'next/link';

export default function FeatureCard({ icon, title, description, href, onClick }) {
  const content = (
    <div className="feature-card">
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="feature-card-link">
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <div onClick={onClick} className="feature-card-link" style={{ cursor: 'pointer' }}>
        {content}
      </div>
    );
  }

  return content;
}

