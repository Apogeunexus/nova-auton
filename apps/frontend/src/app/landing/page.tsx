import LandingNav from '@/components/landing2/LandingNav';
import LandingHero from '@/components/landing2/LandingHero';
import LandingPropositoBlock from '@/components/landing2/LandingPropositoBlock';
import LandingFundadoresGrid from '@/components/landing2/LandingFundadoresGrid';
import LandingPersonasGrid from '@/components/landing2/LandingPersonasGrid';
import LandingPainGrid from '@/components/landing2/LandingPainGrid';
import LandingSolutionGrid from '@/components/landing2/LandingSolutionGrid';
import LandingTagTransition from '@/components/landing2/LandingTagTransition';
import LandingCapabilitiesGrid from '@/components/landing2/LandingCapabilitiesGrid';
import LandingDomainsCloud from '@/components/landing2/LandingDomainsCloud';
import LandingMethodADS from '@/components/landing2/LandingMethodADS';
import LandingROIBlock from '@/components/landing2/LandingROIBlock';
import LandingPlansSection from '@/components/landing2/LandingPlansSection';
import LandingGuaranteeBlock from '@/components/landing2/LandingGuaranteeBlock';
import LandingFAQAccordion from '@/components/landing2/LandingFAQAccordion';
import LandingTestimonialsCarousel from '@/components/landing2/LandingTestimonialsCarousel';
import LandingFeaturesCarousel from '@/components/landing2/LandingFeaturesCarousel';
import LandingCTABanner from '@/components/landing2/LandingCTABanner';
import LandingFooter from '@/components/landing2/LandingFooter';

export default function LandingPage() {
  return (
    <>
      <a href="#top" className="land2-skip">
        Pular para o conteúdo
      </a>
      <LandingNav />
      <main>
        <LandingHero />
        <LandingPropositoBlock />
        <LandingFundadoresGrid />
        <LandingPersonasGrid />
        <LandingPainGrid />
        <LandingSolutionGrid />
        <LandingTagTransition />
        <LandingCapabilitiesGrid />
        <LandingDomainsCloud />
        <LandingMethodADS />
        <LandingROIBlock />
        <LandingPlansSection />
        <LandingGuaranteeBlock />
        <LandingFAQAccordion />
        <LandingTestimonialsCarousel />
        <LandingFeaturesCarousel />
        <LandingCTABanner />
      </main>
      <LandingFooter />
    </>
  );
}
