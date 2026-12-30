import dynamic from "next/dynamic";
import HeroSection from "@/components/home/hero/heroSection";
import GreenFinancing from "./financing/GreenFinancing";
import CategoryList from "../categories/CategoryList";
import HomeFaq from "./faq/HomeFaq";
import StoreBanner from "./StoreBanner";

const TrustedBy = dynamic(() => import("./Trusts/TrustedBy"), {
  loading: () => <div className="min-h-[180px]" />,
});

const WorksSection = dynamic(() => import("./works/Works"), {
  ssr: false, // carousel (Swiper): loads after the page is interactive
  loading: () => <div className="min-h-[280px]" />,
});

const CallToActionSection = dynamic(() => import("./actions/CallToActionSection"), {
  loading: () => <div className="min-h-[180px]" />,
});

const ProcureSection = dynamic(() => import("./procurement/ProcureSection"), {
  loading: () => <div className="min-h-[180px]" />,
});

const PartnersSection = dynamic(() => import("./partners/PartnersSection"), {
  loading: () => <div className="min-h-[180px]" />,
});

const BlogsSection = dynamic(() => import("./blogs/BlogSection"), {
  ssr: false, // carousel (Swiper) and API data
  loading: () => <div className="min-h-[220px]" />,
});

const ContactSection = dynamic(() => import("./contacts/ContactSection"), {
  loading: () => <div className="min-h-[220px]" />,
});

const HomePage = () => {
  return (
    <div className="bg-cream">
      {/* Optimize for Speed Index - Load everything immediately but efficiently */}
      {/* Keep the original home hero mounted so its functionality can be restored later. */}
      {/* <div className="hidden banner-section mx-auto md:h-full" aria-hidden="true">
        <HeroSection />
      </div> */}

      <StoreBanner />

      <div className="category-section mx-auto">
        <CategoryList />
        </div>

      {/* <div className="featured-section mx-auto md:pb-10 md:m-w-full">
        <FeaturedProducts />
      </div> */}

      {/* <div className="brands-section mx-auto">
        <BrandsSection />
      </div> */}
      <div className="green-financing-section mx-auto">
        <GreenFinancing />
      </div>
      <div className="trusted-section mx-auto bg-cream">
        <TrustedBy />
      </div>
         <div className="works-section mx-auto bg-cream">
        <WorksSection />
      </div>

      {/* <div className="projects-section mx-auto relative flex items-center justify-center pt-[30px] bg-[url('/images/home/bg5.webp')] bg-top bg-no-repeat bg-cover">
        <ProjectsSection />
      </div> */}
      
      <div className="calltoaction-section mx-auto  bg-cream">
        <CallToActionSection />
      </div>
      <div className="procure-section mx-auto  bg-cream">
        <ProcureSection />
      </div>
      <div className="partners-section mx-auto   ">
        <PartnersSection />
      </div>
      <div className="blogs-section mx-auto">
        <BlogsSection />
      </div>
        <HomeFaq />
      {/* id: target of the FAQ "Contact Us" button; scroll-mt clears the fixed header */}
      <div id="contact" className="contact-section mx-auto scroll-mt-[130px] bg-cream">
        <ContactSection />
      </div>
    
    </div>
  );
};

export default HomePage;
