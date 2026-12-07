import { AtsInteractiveShowcase } from "@/components/landing/AtsInteractiveShowcase";
import { FeaturePillarStrip } from "@/components/landing/FeaturePillarStrip";
import { HeroSection } from "@/components/landing/HeroSection";
import { MarketingFooter } from "@/components/landing/MarketingFooter";
import { MarketingHeader } from "@/components/landing/MarketingHeader";
import { PricingSection } from "@/components/landing/PricingSection";
import { TemplateGallerySection } from "@/components/landing/TemplateGallerySection";
import { TrustSpecStrip } from "@/components/landing/TrustSpecStrip";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F2] text-[#0E0E0E]">
      <MarketingHeader />
      <main className="flex-1">
        <HeroSection />
        <FeaturePillarStrip />
        <AtsInteractiveShowcase />
        <TrustSpecStrip />
        <TemplateGallerySection />
        <PricingSection />
      </main>
      <MarketingFooter />
    </div>
  );
}
