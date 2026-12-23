import { Menu } from "lucide-react";
import { UserButton, useUser } from "@clerk/react";
import { useLocation } from "react-router-dom";

import ThemeToggle from "../common/ThemeToggle";

const pageTitles = {
  "/dashboard": {
    title: "Dashboard",
    subtitle: "Your workspace overview",
  },
  "/leave-types": {
    title: "Leave Types",
    subtitle: "Manage your organization's leave policies",
  },
};

export default function Header({ onMenuClick }) {
  const { user } = useUser();
  const location = useLocation();

  const page = pageTitles[location.pathname] || {
    title: "LeaveDesk",
    subtitle: "Employee leave management",
  };

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-xl sm:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            {page.title}
          </h2>
          <p className="hidden text-xs text-slate-500 sm:block">
            {page.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-slate-800">
            {user?.fullName || "Employee"}
          </p>
          <p className="text-xs text-slate-400">
            {user?.primaryEmailAddress?.emailAddress || ""}
          </p>
        </div>

        <ThemeToggle />

        <div className="border-l border-slate-200 pl-3">
          <UserButton />
        </div>
      </div>
    </header>
  );
}
