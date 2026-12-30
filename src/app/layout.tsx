import "./globals.css";
import { Poppins } from "next/font/google";
import localFont from "next/font/local";
import { Metadata } from "next";
import React from "react";
import Script from "next/script";
import MainLayout from "@/components/home/MainLayout";
import Image from "next/image";
import dynamic from "next/dynamic";
import AppInstallPopup from "@/components/app-install-popup/AppInstallPopup";
import PwaUpdatePrompt from "@/components/pwa-update-prompt/PwaUpdatePrompt";

const WhatsAppWidget = dynamic(() => import("@/components/WhatsApp"), {
  // The widget is position:fixed, so it needs no space reserved while it loads.
  loading: () => null,
});

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").toLowerCase();

const isProductionIndexable =
  apiBaseUrl.length > 0 &&
  !apiBaseUrl.includes("uat") &&
  !apiBaseUrl.includes("dev") &&
  !apiBaseUrl.includes("localhost");

const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  subsets: ["latin"],
  variable: "--poppins",
  preload: true,
});

// Inter, cut down to the ₹ glyph only (2 KB). It is first in the page font list and
// covers only U+20B9, so every ₹ on the site renders in Inter and all other text stays Poppins.
const rupeeFont = localFont({
  src: "./fonts/inter-rupee.woff2",
  weight: "400 700",
  display: "swap",
  declarations: [{ prop: "unicode-range", value: "U+20B9" }],
  variable: "--rupee-font",
  adjustFontFallback: false,
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_PROD_URL || 'https://hubeco.market'),
  title: "Buy Eco-Friendly, Low-Carbon Building Materials India Online",
  description:
    "Discover eco-friendly, low‑carbon building materials online in India. Shop sustainable supplies on Hubeco Marketplace and build smarter, greener projects today.",
  keywords:
    "Green building materials, sustainable building materials, green construction materials, construction materials, sustainable materials, marketplace for green building materials, online shopping for building materials, online shopping for green building materials, online shopping for sustainable building materials, eco-friendly construction, green building materials, sustainable construction, buy eco materials, B2B construction marketplace, green construction solutions, carbon-neutral materials, environmentally friendly building suppliers, bio-digesters, waste management solutions, eco-friendly sanitation, sustainable water treatment, green sewage systems, organic waste recycling, sustainable wastewater management, recycled construction materials, energy-efficient building materials, thermal insulation, solar roofing, smart glass, eco-friendly insulation, cool roof technology, sustainable energy solutions, passive cooling materials, low-carbon cement, green concrete, sustainable construction materials, eco-friendly cement, carbon-neutral concrete, geopolymer concrete, high-performance sustainable cement, sustainable wood, bamboo building materials, reclaimed wood, engineered wood, eco-friendly timber, FSC-certified wood, sustainable forestry materials, wooden green building solutions, recycled building materials, upcycled construction materials, plastic bricks, reclaimed metal, crushed glass aggregates, sustainable raw materials, green building waste solutions",
  icons: {
    icon: "/favicon.ico",
    apple: "/images/app-logo.png",
  },
  manifest: "/manifest.webmanifest",
  applicationName: "Hubeco",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Hubeco",
  },
  themeColor: "#01B6A3",
  robots: {
    index: isProductionIndexable,
    follow: isProductionIndexable,
    googleBot: {
      index: isProductionIndexable,
      follow: isProductionIndexable,
      noimageindex: false,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Buy Eco-Friendly, Low-Carbon Building Materials India Online",
    description:
      "Discover eco-friendly, low‑carbon building materials online in India. Shop sustainable supplies on Hubeco Marketplace and build smarter, greener projects today.",
    url: "/",
    type: "website",
    siteName: "Hubeco",
    images: [
      {
        url: "/images/Admin-2.webp",
        alt: "Hubeco Logo",
      },
    ],
  }
};


export default function RootLayout({
  children,
  jsonld,
}: Readonly<{
  children: React.ReactNode;
  /** Per-page JSON-LD from app/@jsonld, kept outside MainLayout so it is in the server HTML */
  jsonld: React.ReactNode;
}>) {
  const isProd = isProductionIndexable;
  const enableDiagnostics = process.env.NODE_ENV !== "production";
  const isProductionBuild = process.env.NODE_ENV === "production";

  return (
    <html lang="en" className={`${poppins.variable} ${rupeeFont.variable}`}>
      <head>
        {/* <link rel="preconnect" href="https://fonts.googleapis.com" crossOrigin="anonymous" /> */}
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://assets.hubeco.market" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.googletagmanager.com" crossOrigin="anonymous" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Hubeco" />
        <meta name="mobile-web-app-capable" content="yes" />

         {/* Reload-loop circuit breaker. Records every full page load and flags
            it in sessionStorage if too many happen in a short window. Any
            code that conditionally calls router.refresh()/router.push() on
            mount (see src/lib/reloadGuard.ts) should check this flag first -
            it stops repeated hard-navigation fallbacks (Next.js reloads the
            page when an RSC fetch fails, e.g. while offline) regardless of
            which component triggers them. Must run before any component
            effects, so it's the first script in <head>. */}
        <Script id="reload-loop-guard" strategy="beforeInteractive">
          {`
            (function() {
              try {
                var KEY = 'hubeco-load-times';
                var WINDOW_MS = 6000;
                var MAX_LOADS = 2;
                var now = Date.now();
                var raw = sessionStorage.getItem(KEY);
                var times = raw ? JSON.parse(raw) : [];
                times = times.filter(function(t) { return now - t < WINDOW_MS; });
                times.push(now);
                sessionStorage.setItem(KEY, JSON.stringify(times));
                sessionStorage.setItem('hubeco-reload-loop', times.length > MAX_LOADS ? '1' : '0');
              } catch (e) {}
            })();
          `}
        </Script>

        <Script id="pwa-install-prompt-capture" strategy="beforeInteractive">
          {`
            window.__hubecoInstallPrompt = null;
            window.addEventListener('beforeinstallprompt', function(event) {
              event.preventDefault();
              window.__hubecoInstallPrompt = event;
              window.dispatchEvent(new CustomEvent('hubeco:installpromptavailable'));
            });
            window.addEventListener('appinstalled', function() {
              window.__hubecoInstallPrompt = null;
              window.dispatchEvent(new CustomEvent('hubeco:appinstalled'));
            });
          `}
        </Script>

        {/* DNS prefetch for faster resource loading */}
        <link rel="dns-prefetch" href="https://www.google-analytics.com" />
        {/* <link rel="dns-prefetch" href="https://px.ads.linkedin.com" /> */}
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.clarity.ms" />
        
        {/* Preload critical carousel images for LCP and Speed Index */}
        <link rel="preload" href="/images/actions/Action.webp" as="image" type="image/webp" fetchPriority="high" />
        {/* Preload the hero poster (LCP). Action.webp is below the fold, so it is not preloaded. */}
        <link rel="preload" href="/images/home/hero/video-poster-mobile.webp" as="image" type="image/webp" media="(max-width: 767px)" fetchPriority="high" />
        <link rel="preload" href="/images/home/hero/video-poster.webp" as="image" type="image/webp" media="(min-width: 768px)" fetchPriority="high" />

        {/* Preload critical background images */}
        {/* <link rel="preload" href="/images/home/bg1.webp" as="image" type="image/webp" /> */}

        {/* Preload critical CSS for faster rendering */}
        {/* <link rel="preload" href="/globals.css" as="style" />
        <noscript><link rel="stylesheet" href="/globals.css" /></noscript> */}
        
        {/* Google Tag Manager */}
        <Script id="google-tag-manager" strategy="lazyOnload">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-TBS9JSSD');
          `}
        </Script>
        {/* Microsoft Clarity */}
        <Script id="clarity-script" strategy="lazyOnload">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "rxk45w9f02");
          `}
        </Script>
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-REE72KGV61"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-REE72KGV61');
          `}
        </Script>
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "w9t6yqq51c");
          `}
        </Script>
        <Script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="diLRPHS68vrjgTxnWTWOMw"
          strategy="afterInteractive"
        />

         {/* Service Worker Registration for Enhanced Caching - production only.
            next dev's HMR client and on-demand chunk compilation conflict with
            a caching service worker (stale/mismatched chunks, reload loops),
            so it must never register against the dev server. */}
        {isProductionBuild ? (
          <Script id="service-worker" strategy="beforeInteractive">
            {`
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js')
                    .then(function(registration) {
                      console.log('SW registered: ', registration);
                    })
                    .catch(function(registrationError) {
                      console.log('SW registration failed: ', registrationError);
                    });
                });
              }
            `}
          </Script>
        ) : (
          <Script id="service-worker-dev-cleanup" strategy="beforeInteractive">
            {`
              if ('serviceWorker' in navigator) {
                navigator.serviceWorker.getRegistrations().then(function(registrations) {
                  registrations.forEach(function(registration) { registration.unregister(); });
                });
              }
            `}
          </Script>
        )}
      
      </head>
      <body
        className={poppins.className}
        style={{ fontFamily: `${rupeeFont.style.fontFamily}, ${poppins.style.fontFamily}` }}
      >
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-TBS9JSSD"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        {/* End Google Tag Manager (noscript) */}

        {jsonld}
        <MainLayout isProd={isProd}>{children}</MainLayout>

        {/* LinkedIn Insight Tag - deferred until user intent/idle */}
        <Script id="linkedin-insight-deferred" strategy="afterInteractive">
          {`
            (function () {
              let booted = false;
              function boot() {
                if (booted) return;
                booted = true;
                window._linkedin_partner_id = "8360633";
                window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
                window._linkedin_data_partner_ids.push(window._linkedin_partner_id);

                const s = document.createElement("script");
                s.async = true;
                s.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
                document.head.appendChild(s);
              }

              ["scroll", "keydown", "pointerdown", "touchstart"].forEach(function (eventName) {
                window.addEventListener(eventName, boot, { once: true, passive: true });
              });

              if ("requestIdleCallback" in window) {
                window.requestIdleCallback(boot, { timeout: 7000 });
              } else {
                setTimeout(boot, 5000);
              }
            })();
          `}
        </Script>
        {/* Page Load Diagnostics */}
        {enableDiagnostics ? <Script id="page-load-diagnostics" strategy="afterInteractive">
          {`
    window.addEventListener("load", () => {
      setTimeout(() => {
        const t = performance.timing;

        const metrics = {
          DNS_Time: t.domainLookupEnd - t.domainLookupStart,
          TCP_Connection: t.connectEnd - t.connectStart,
          TTFB_Server_Response: t.responseStart - t.requestStart,
          Response_Download: t.responseEnd - t.responseStart,
          DOM_Processing: t.domComplete - t.domLoading,
          First_Render: t.domContentLoadedEventEnd - t.navigationStart,
          Full_Page_Load: t.loadEventEnd - t.navigationStart,
        };

        console.group("🚀 PAGE LOAD DIAGNOSTICS");
        console.table(metrics);
        console.groupEnd();

        // Paint Metrics
        new PerformanceObserver((list) => {
          list.getEntries().forEach((entry) => {
            console.log("🎨 Paint Metric:", entry.name, entry.startTime + "ms");
          });
        }).observe({ type: "paint", buffered: true });

        // LCP
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          if (last) {
            console.log("🔥 LCP:", last.startTime, "ms");
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });

        // Long Tasks
        new PerformanceObserver((list) => {
          list.getEntries().forEach((entry) => {
            console.warn("⛔ Long JS Task:", entry.duration, "ms");
          });
        }).observe({ type: "longtask", buffered: true });

      }, 100);
    });
  `}
        </Script> : null}

        <noscript>
          <Image
            height={1}
            width={1}
            style={{ display: "none" }}
            alt=""
            src="https://px.ads.linkedin.com/collect/?pid=8360633&fmt=gif"
          />
        </noscript>
        <WhatsAppWidget  />
        <AppInstallPopup />
        <PwaUpdatePrompt />
      </body>
    </html>
  );
}

