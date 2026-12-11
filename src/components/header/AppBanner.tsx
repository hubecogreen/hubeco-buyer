"use client";

import { Download } from "lucide-react";
import usePWAInstall from "../hooks/usePWAInstall";

// Thin strip above the header (40px). MainLayout adds the same 40px to the content offset
// and drops it once the app is installed, when this banner is hidden.
const AppBanner = () => {
  const { isInstalled } = usePWAInstall();
  if (isInstalled) return null;

  return (
    <div className="w-full h-10 bg-primary flex items-center justify-center gap-3 px-3">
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
    </div>
  );
};

export default AppBanner;
