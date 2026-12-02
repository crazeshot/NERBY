import { HeroSection } from '../components/home/HeroSection';
import { CategorySection } from '../components/home/CategorySection';
import { NeedItNowSection } from '../components/home/NeedItNowSection';
import { HowItWorks } from '../components/home/HowItWorks';
import { BecomeSellerSection } from '../components/home/BecomeSellerSection';

export function Home() {
  return (
    <div>
      <HeroSection />
      <CategorySection />
      <NeedItNowSection />
      <HowItWorks />
      <BecomeSellerSection />
    </div>
  );
}
