"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import usePWAInstall from "../hooks/usePWAInstall";

const CLOSED_KEY = "hubeco:app-banner-closed";
const CLOSED_EVENT = "hubeco:app-banner-closed";

/**
 * True while the banner is shown: app not installed and the user hasn't closed it.
 * MainLayout uses this too, to add the banner's 40px to the content offset.
 */
export function useAppBannerVisible() {
  const { isInstalled } = usePWAInstall();
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const sync = () => setClosed(localStorage.getItem(CLOSED_KEY) === "true");
    sync();
    window.addEventListener(CLOSED_EVENT, sync);
    return () => window.removeEventListener(CLOSED_EVENT, sync);
  }, []);

  return !isInstalled && !closed;
}

// Thin strip above the header (40px), hidden once the app is installed or the user closes it.
const AppBanner = () => {
  const visible = useAppBannerVisible();
  if (!visible) return null;

  const close = () => {
    localStorage.setItem(CLOSED_KEY, "true");
    window.dispatchEvent(new Event(CLOSED_EVENT));
  };

  return (
    <div className="relative w-full h-10 bg-primary flex items-center justify-center gap-3 px-10">
      <span className="text-cream text-xs md:text-sm font-medium whitespace-nowrap">
        Shop faster on the app
      </span>
      {/* Same action as the hero "Get Hubeco App" button: opens the global AppInstallPopup */}
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event("hubeco:open-install-popup"))}
        className="flex items-center gap-1.5 bg-cream text-primary rounded-[4px] px-3 py-1 text-xs md:text-sm font-medium whitespace-nowrap cursor-pointer"
      >
        <Download size={16} aria-hidden="true" />
        Get Hubeco App
      </button>
      <button
        type="button"
        onClick={close}
        aria-label="Close app banner"
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-cream hover:opacity-80"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
};

export default AppBanner;
