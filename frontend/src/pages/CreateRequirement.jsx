import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useNeedItNow } from '../context/NeedItNowContext';
import { RequirementForm } from '../components/need-it-now/RequirementForm';

export function CreateRequirement() {
  const { addDemoRequirement } = useNeedItNow();

  return (
    <div className="bg-[#F8F8F6] min-h-screen py-8 sm:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-1.5 text-xs sm:text-sm text-[#777777]">
            <li>
              <Link to="/" className="hover:text-[#202020] transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li>
              <Link
                to="/need-it-now"
                className="hover:text-[#202020] transition-colors"
              >
                Need It Now
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li aria-current="page" className="font-medium text-[#202020]">
              Post a Requirement
            </li>
          </ol>
        </nav>

        <div className="mb-8">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
            Need It Now · Frontend Demo
          </span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-[#202020]">
            Post a requirement
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#777777] leading-relaxed">
            Describe what you need and whether you prefer to buy, rent, or hire
            a local professional.
          </p>
        </div>

        <RequirementForm onCreateDemoRequirement={addDemoRequirement} />
      </div>
    </div>
  );
}
