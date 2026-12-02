import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export function ListingBreadcrumbs({ listing }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#777777]">
        <li>
          <Link
            to="/"
            className="hover:text-[#202020] transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
          >
            Home
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="w-3.5 h-3.5 text-[#777777]" />
        </li>
        <li>
          <Link
            to={`/explore?type=${listing.type}`}
            className="hover:text-[#202020] transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
          >
            Explore
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="w-3.5 h-3.5 text-[#777777]" />
        </li>
        <li>
          <Link
            to={`/explore?type=${listing.type}`}
            className="hover:text-[#202020] transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
          >
            {listing.category}
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="w-3.5 h-3.5 text-[#777777]" />
        </li>
        <li
          aria-current="page"
          className="font-medium text-[#202020] truncate max-w-[200px] sm:max-w-xs"
        >
          {listing.title}
        </li>
      </ol>
    </nav>
  );
}
