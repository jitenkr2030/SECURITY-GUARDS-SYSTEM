import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { MobileSidebar } from "./MobileSidebar";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import CookieConsentBanner from "@/components/CookieConsentBanner"; // Import CookieConsentBanner

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex h-full">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 border-r bg-sidebar text-sidebar-foreground">
        <Sidebar />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Mobile Header with Menu Button */}
        <header className="md:hidden flex items-center p-4 border-b justify-between">
          <MobileSidebar />
          <div className="flex items-center ml-4">
            {/* Removed logo image */}
            <h1 className="text-xl font-semibold">GuardsManagementApp</h1>
          </div>
          <LanguageSwitcher />
        </header>

        {/* Page Content */}
        <div className="p-4 md:p-8">
          {children}
        </div>
      </main>
      <CookieConsentBanner /> {/* Add the CookieConsentBanner here */}
    </div>
  );
}