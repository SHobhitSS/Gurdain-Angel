'use client';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3 className="footer-title">🛡️ Child Safety Platform</h3>
          <p className="footer-description">
            Together, we can make our communities safer for every child.
            Join us in protecting our children.
          </p>
        </div>
        
        <div className="footer-section">
          <h4 className="footer-heading">Quick Links</h4>
          <ul className="footer-links">
            <li><a href="/dashboard">Dashboard</a></li>
            <li><a href="/parent">Report Missing</a></li>
            <li><a href="/angel">Report Found</a></li>
            <li><a href="/login">Login</a></li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h4 className="footer-heading">Emergency Contacts</h4>
          <ul className="footer-links">
            <li>Childline: <strong>1098</strong></li>
            <li>Police: <strong>100</strong></li>
            <li>Women & Child: <strong>181</strong></li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h4 className="footer-heading">Contact Us</h4>
          <ul className="footer-links">
            <li>Email: support@childsafety.in</li>
            <li>Phone: +91-XXX-XXX-XXXX</li>
            <li>Address: India</li>
          </ul>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; {currentYear} Child Safety Platform. All rights reserved.</p>
        <p className="footer-tagline">Protecting children, one community at a time.</p>
      </div>
    </footer>
  );
}
