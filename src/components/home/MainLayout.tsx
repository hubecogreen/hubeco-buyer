"use client";

import ErrorBoundary from "@/components/ErrorBoundary";
import Footer from "@/components/footer/MainFooter";
import Header from "@/components/header/MainHeader";
import NetworkStatusToast from "@/components/network-status/NetworkStatusToast";
import PrivateRoute from "@/components/PrivateRouter";
import MeDetails from "@/reduxStore/Compo";
import { RootProvider } from "@/reduxStore/customProvider";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import React from "react";
import { Toaster } from "react-hot-toast";
import "react-toastify/dist/ReactToastify.css";
import useClient from "../hooks/useClient";
import { useEffect, useState } from "react";
import BottomNavigation from "@/components/navigation/BottomNavigation";
import PendingCartSync from "@/components/cart/PendingCartSync";
import { useAppBannerVisible } from "../header/AppBanner";

// The enquiry form (react-hook-form + yup) is only needed once it is opened.
const SubmitEnquiryModal = dynamic(() => import("../modals/SubmitEnquiryModal"), {
  ssr: false,
});

// Chakra (about 250 KB) is only needed by inner pages, not the home page.
const ChakraShell = dynamic(() => import("./ChakraShell"), { ssr: false });

const MainLayout = ({
  children,
  isProd,
}: {
  children: React.ReactNode;
  isProd: boolean;
}) => {
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);
  const [boqMode, setBoqMode] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";
  // AppBanner (40px, above the header) hides once the app is installed or the user closes it.
  const showAppBanner = useAppBannerVisible();

  const openEnquiryModal = () => {
    setBoqMode(false);
    setShowEnquiryModal(true);
  };

  const openBoqModal = () => {
    setBoqMode(true);
    setShowEnquiryModal(true);
  };

  const closeEnquiryModal = () => {
    setShowEnquiryModal(false);
    setBoqMode(false)
  };

  useEffect(() => {
    const handleOpenBoqModal = () => {
      openBoqModal();
    };

    window.addEventListener("hubeco:open-boq-modal", handleOpenBoqModal);

    return () => {
      window.removeEventListener(
        "hubeco:open-boq-modal",
        handleOpenBoqModal
      );
    };
  }, []);
  
  const isClient = useClient();

  // Home is rendered on the server (real HTML for fast LCP); other pages
  // still wait for the client.
  if (!isClient && !isHome) return <></>;

  return (
    <>
      <ErrorBoundary>
        <Toaster
          position={"top-right"}
          // Start toasts just below the fixed header (+ app banner when shown) so they
          // never cover the header buttons; heights match the page offset below
          containerClassName={
            showAppBanner
              ? "[--toast-top:131px] max-[639px]:[--toast-top:174px]"
              : "[--toast-top:91px] max-[639px]:[--toast-top:134px]"
          }
          containerStyle={{ top: "var(--toast-top)" }}
          toastOptions={{ className: "react-hot-toast" }}
        />
        <RootProvider renderBeforeRehydrate={isHome}>
          <MeDetails>
            <Header onSubmitEnquiry={openEnquiryModal} />
            <div className={`${showAppBanner ? "mt-[119px] max-[639px]:mt-[162px]" : "mt-[79px] max-[639px]:mt-[122px]"} bg-cream`}>
              <NetworkStatusToast />
              <PendingCartSync />
              {/* Page crashes show the error screen here, so header and footer stay; cleared on navigation */}
              <ErrorBoundary resetKey={pathname}>
                <PrivateRoute>
                  {isHome ? children : <ChakraShell>{children}</ChakraShell>}
                </PrivateRoute>
              </ErrorBoundary>
            </div>
            <BottomNavigation onSubmitEnquiry={openEnquiryModal} />
            {showEnquiryModal && (
              <SubmitEnquiryModal
                open={showEnquiryModal}
                onClose={closeEnquiryModal}
                product={null}
                mode="form"
                boqMode={boqMode}
              />
            )}
            <Footer />
          </MeDetails>
        </RootProvider>
        {/* <ToastContainer /> */}
      </ErrorBoundary>
    </>
  );
};

export default MainLayout;
