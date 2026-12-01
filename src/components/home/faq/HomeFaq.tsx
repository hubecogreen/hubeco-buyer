import { Plus, X } from "lucide-react";

const faqs = [
  {
    q: "What makes a building material sustainable?",
    a: "A building material is considered sustainable when its environmental impact is lower across relevant stages of its life cycle, from raw material extraction and manufacturing to transportation, use and disposal. Recycled content, resource efficiency, durability and energy performance can all contribute to a material's sustainability.",
  },
  {
    q: "What types of sustainable construction products can I find on Hubeco?",
    a: "Hubeco brings together products across multiple construction categories, including sand, bricks, paints, flooring, steel, insulation, wall systems, boards and panels, sanitary fittings, adhesives and electrical and plumbing products. Buyers can explore available products and connect with suppliers based on their project requirements.",
  },
  {
    q: "How can I check whether a building product is environmentally certified?",
    a: "Look for relevant product certifications and supporting documentation. Depending on the product, this may include GreenPro certification, an Environmental Product Declaration (EPD) or other applicable environmental credentials. Always check whether the documentation applies to the specific product you intend to purchase.",
  },
  {
    q: "How can I source construction materials for a large project?",
    a: "Start by preparing a Bill of Quantities (BOQ) that includes the materials, quantities and specifications required. You can submit your BOQ through Hubeco to communicate your requirements and request quotations from suppliers.",
  },
  {
    q: "Can I compare prices from different building material suppliers?",
    a: "Hubeco helps buyers connect with suppliers and request quotations for their material requirements. You can review the quotations received and evaluate pricing, specifications and other relevant details before making a procurement decision.",
  },
  {
    q: "Who can purchase products through Hubeco?",
    a: "Hubeco serves real estate developers, builders, architects, contractors, procurement teams, businesses and homeowners. The platform helps different buyers discover construction products and connect with suppliers for their projects.",
  },
  {
    q: "Does Hubeco provide financing for green construction projects?",
    a: "Hubeco provides access to green financing solutions through its financial partners for eligible projects. These solutions are intended to support investments in sustainable construction and related building requirements. Financing terms and eligibility depend on the respective financial partner.",
  },
  {
    q: "How can suppliers list their products on Hubeco?",
    a: "Suppliers interested in reaching buyers through Hubeco can explore the platform's vendor partnership opportunities. Contact the Hubeco team to understand the onboarding process and product listing requirements.",
  },
];

// Native <details>: every answer stays in the server HTML (crawlable) and needs no JS.
// Desktop: left column is sticky while the questions on the right scroll with the page.
const HomeFaq = () => (
  <section className="w-full bg-cream">
    <div className="w-full max-w-[1440px] mx-auto px-4 py-[20px] md:px-8 lg:px-[100px] lg:py-[40px] text-[#203B37] grid grid-cols-1 lg:grid-cols-[35fr_65fr] gap-6 lg:gap-12 items-start">
      {/* LEFT: top offset clears the fixed 79px header */}
      <div className="flex flex-col gap-4 lg:gap-8 lg:sticky lg:top-[110px]">
        <span className="inline-flex items-center gap-2 self-start rounded-md bg-[#EDF7F4] px-3 py-1.5 text-[11px] font-bold leading-[140%] tracking-[1.8px] text-[#08796D] font-['Inter',sans-serif]">
          <span className="w-2 h-2 rounded-full bg-primary" aria-hidden />
          GOT QUESTIONS?
        </span>
        <h2 className="text-[27px] lg:text-[40px] leading-[125%] tracking-[-0.6px] font-semibold font-['Poppins',sans-serif]">
          Frequently Asked Questions
        </h2>
        <div className="rounded-xl hidden lg:flex bg-[#EDF7F4] border border-[#A9D5CA] p-5 lg:p-6  lg:flex-col gap-4">
          <p className="text-[14px] lg:text-[16px] leading-[150%]">
            Have more questions for us? Our team can help you out. Get in touch with us!
          </p>
          <a
            href="#contact"
            className="self-start rounded-md bg-primary px-5 py-2.5 text-[14px] font-semibold text-white"
          >
            Contact Us
          </a>
        </div>
      </div>

      {/* RIGHT: all questions, one per row */}
      <div className="flex flex-col gap-[10px] lg:gap-4">
        {faqs.map((item, i) => (
          <details
            key={i}
            open={i === 0}
            // same name = browser keeps only one open (Chrome 120+, Safari 17.2+, Firefox 130+; older ones allow several)
            name="home-faq"
            className="group rounded-xl border bg-[#FFFEF8] border-primary open:bg-primary open:text-white transition-colors duration-200"
          >
            <summary className="flex items-center justify-between gap-4 px-4 py-2 lg:px-4 lg:py-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <h3 className="flex-1 min-w-0 text-[14px] lg:text-[16px] leading-[140%] font-medium group-open:font-semibold">
                {i + 1}. {item.q}
              </h3>
              <span
                aria-hidden
                className="shrink-0 flex items-center justify-center w-8 h-8 lg:w-8 lg:h-8 rounded-md border border-primary text-primary group-open:border-white/60 group-open:text-white"
              >
                <Plus size={20} className="group-open:hidden" />
                <X size={20} className="hidden group-open:block" />
              </span>
            </summary>
            <p className="px-4 pb-4 lg:px-6 lg:pb-5 -mt-1 text-[13px] lg:text-[14px] leading-[150%] text-white">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

export default HomeFaq;
