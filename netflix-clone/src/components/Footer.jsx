import './Footer.css'

export default function Footer() {
  const links = [
    ['FAQ', 'Help Center', 'Account', 'Media Center'],
    ['Investor Relations', 'Jobs', 'Ways to Watch', 'Terms of Use'],
    ['Privacy', 'Cookie Preferences', 'Corporate Information', 'Contact Us'],
    ['Speed Test', 'Legal Notices', 'Only on Netflix'],
  ]

  return (
    <footer className="footer">
      <div className="footer__inner">
        <p className="footer__questions">
          Questions? <a href="tel:0008001008009">Call 0008-001-008-009</a>
        </p>

        <div className="footer__links">
          {links.map((group, i) => (
            <ul key={i} className="footer__link-col">
              {group.map(link => (
                <li key={link}>
                  <a href="#" className="footer__link">{link}</a>
                </li>
              ))}
            </ul>
          ))}
        </div>

        <div className="footer__language">
          <select className="footer__language-select">
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="ta">தமிழ்</option>
            <option value="es">Español</option>
          </select>
        </div>

        <p className="footer__copy">Netflix India</p>
      </div>
    </footer>
  )
}
