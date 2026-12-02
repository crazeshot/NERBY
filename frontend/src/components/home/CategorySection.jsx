import { HOME_CATEGORIES } from '../../data/homeContent';
import { SectionHeading } from '../common/SectionHeading';
import { CategoryCard } from './CategoryCard';

export function CategorySection() {
  return (
    <section className="py-16 sm:py-24 bg-[#F8F8F6]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Explore Categories"
          title="Explore your neighbourhood"
          description="Find what you need, or discover something useful nearby."
        />

        <div className="mt-10 sm:mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOME_CATEGORIES.map((category) => (
            <CategoryCard
              key={category.id}
              icon={category.icon}
              title={category.title}
              description={category.description}
              to={category.to}
              ctaLabel={category.ctaLabel}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
