
import Navbar from "../components/landing/Navbar";
import HeroSection from "../components/landing/HeroSection";
import ServicesSection from "../components/landing/ServicesSection";
import AboutSection from "../components/landing/AboutSection";
import AudienceSection from "../components/landing/AudienceSection";
import HowItWorksSection from "../components/landing/HowItWorksSection";
import ProductsSection from "../components/landing/ProductsSection";
import MeasurementGuide from "../components/landing/MeasurementGuide";
import CallToAction from "../components/landing/CallToAction";
import Footer from "../components/landing/Footer";
import "../components/landing/LandingRedesign.css";

export default function LandingPage() {
  return (
    <main className="landing-page" dir="rtl">
      <Navbar />
      <HeroSection />
      <ServicesSection />
      <AboutSection />
      <AudienceSection />
      <HowItWorksSection />
      <ProductsSection />
      <MeasurementGuide />
      <CallToAction />
      <Footer />
    </main>
  );
}
