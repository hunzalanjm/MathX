import { Navbar } from "@/components/layout/navbar";
import { HeroSection } from "@/components/landing/hero-section";
import { AboutSection } from "@/components/landing/about-section";
import { ModulesSection } from "@/components/landing/modules-section";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { VisionSection } from "@/components/landing/vision-section";
import { CTASection } from "@/components/landing/cta-section";
import { Footer } from "@/components/layout/footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-surface-dark transition-colors duration-200">
      {/* 1. Navbar */}
      <Navbar />

      <main className="flex-1">
        {/* 2. Hero */}
        <HeroSection />

        {/* 3. About MathX */}
        <AboutSection />

        {/* 4. MathX Modules */}
        <ModulesSection />

        {/* 5. How It Works */}
        <HowItWorksSection />

        {/* 6. Features / Why MathX? */}
        <FeaturesSection />

        {/* 7. Our Vision */}
        <VisionSection />

        {/* 8. Call to Action */}
        <CTASection />
      </main>

      {/* 9. Footer */}
      <Footer />
    </div>
  );
}
