import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '../common/Logo';

const EXPLORE_LINKS = [
  { label: 'Buy & Sell', to: '/buy-sell' },
  { label: 'Rent', to: '/rent' },
  { label: 'Services', to: '/services' },
  { label: 'Need It Now', to: '/need-it-now' },
];

const PLATFORM_LINKS = [
  { label: 'How it works', to: '/#how-it-works', isHash: true },
  { label: 'Become a Seller', to: '/become-seller' },
];

const SUPPORT_LINKS = [
  { label: 'Contact', to: '/contact' },
  { label: 'Help Center', to: '/help' },
];

const LEGAL_LINKS = [
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Terms & Conditions', to: '/terms' },
];

function FooterColumn({ title, links, onHashClick }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#202020]">
        {title}
      </h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((item) => (
          <li key={item.label}>
            {item.isHash ? (
              <a
                href={item.to}
                onClick={onHashClick}
                className="text-sm text-[#777777] hover:text-[#202020] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] rounded"
              >
                {item.label}
              </a>
            ) : (
              <Link
                to={item.to}
                className="text-sm text-[#777777] hover:text-[#202020] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] rounded"
              >
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  const navigate = useNavigate();

  const handleHowItWorksClick = (event) => {
    event.preventDefault();
    if (location.pathname === '/') {
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#how-it-works');
    }
  };

  return (
    <footer className="border-t border-[#E9E8E3] bg-[#FFFFFF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <Logo />
            <p className="max-w-xs text-sm text-[#777777] leading-relaxed">
              Everything you need. Available around you.
            </p>
            <p className="text-xs text-[#777777]">
              One neighbourhood. Many everyday needs.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 gap-8 sm:grid-cols-4">
            <FooterColumn title="Explore" links={EXPLORE_LINKS} />
            <FooterColumn
              title="Platform"
              links={PLATFORM_LINKS}
              onHashClick={handleHowItWorksClick}
            />
            <FooterColumn title="Support" links={SUPPORT_LINKS} />
            <FooterColumn title="Legal" links={LEGAL_LINKS} />
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#E9E8E3] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#777777]">
          <p>&copy; {currentYear} NEARBY. All rights reserved.</p>
          <p>Everything you need. Available around you.</p>
        </div>
      </div>
    </footer>
  );
}
