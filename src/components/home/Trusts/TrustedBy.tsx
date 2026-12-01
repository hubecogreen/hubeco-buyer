"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export default function TrustedBy() {
  const cards = [
    { value: 50, suffix: "+", title: "Brands", img: "/images/trusts/img1.png" },
    { value: 20, suffix: " Tonnes", title: "of CO₂ Reduced", img: "/images/trusts/img2.png" },
    { value: 24, suffix: "Hrs", title: "Receive Quotes", img: "/images/trusts/img3.png" },
    { value: 99, suffix: "%", title: "On time delivery", img: "/images/trusts/img4.png" },
  ];

  const sectionRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [counts, setCounts] = useState(cards.map(() => 0));

  // 🚀 Faster Framer-like animation speed
  const animationDuration = 600; // ms

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        const isVisible = entry.isIntersecting;

        // When section becomes visible → start counters
        if (isVisible) {
          setVisible(true);
        } else {
          // When section goes out of view → reset counters
          setVisible(false);
          setCounts(cards.map(() => 0));
        }
      },
      {
        threshold: 0.6, // triggers only when MOST of section is visible
      }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;

    cards.forEach((card, index) => {
      let start = 0;
      const end = card.value;

      const stepTime = Math.max(animationDuration / end, 10); // speed

      const timer = setInterval(() => {
        start += 1;
        setCounts((prev) => {
          const next = [...prev];
          next[index] = start;
          return next;
        });

        if (start >= end) clearInterval(timer);
      }, stepTime);
    });
  }, [visible]);

  return (
  <section
  ref={sectionRef}
  className="
    mx-auto
    w-full
    lg:max-w-[1440px]
    p-[20px]
    lg:px-[100px]
    lg:py-[40px]
    block
    lg:flex
    lg:flex-col
    lg:items-center
  "
>
  <h2 className="text-center text-[28px] lg:text-[43px]  text-[#3d3528] mb-10 lg:mb-[54px]">
    Trusted by 50+ Green Material Brands
  </h2>

  <div
    className="
      grid 
      grid-cols-2
      gap-4
      md:gap-[10px]
      sm:gap-6
      lg:flex
      lg:justify-between
      lg:items-center
      w-full
      lg:w-[1220px]
      max-w-[1220px]
      lg:h-[217px]
      md:grid-cols-4
    "
  >
    {cards.map((card, index) => (
      <div
        key={index}
        className="
          w-full
          h-[160px]
          sm:h-[180px]
          lg:w-[293.75px]
          lg:h-[217px]
          md:h-[153px]
          rounded-[20px]
          p-[20px]
          sm:p-[25px]
          lg:p-[30px]
          bg-[linear-gradient(120.89deg,#B0E0DA_0%,#109989_24.32%)]
          backdrop-blur-[1.38px]
          flex
          flex-col
          items-center
          justify-center          
        "
      >
        <Image
          src={card.img}
          alt={card.title}
          width={70}
          height={70}
          className="mb-2 lg:mb-3"
        />

        <p className="text-[22px] sm:text-[26px] lg:text-[34px] font-semibold text-white">
          {counts[index]}
          {card.suffix}
        </p>

        <p className="text-[12px] sm:text-[14px] lg:text-[18px] font-medium text-white text-center -mt-1">
          {card.title}
        </p>
      </div>
    ))}
  </div>
</section>

  );
}
