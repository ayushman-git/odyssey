import React from "react";
import Logo from "../Logo";
import ThemeSwitch from "../ThemeSwitch";

// Server-rendered so the bar is in the first paint; only the theme toggle hydrates.
function Navbar() {
  return (
    <nav className="bg-white/40 dark:bg-black/40 backdrop-blur-md sticky top-0 z-40 grid place-items-center border-b border-b-gray-300 dark:border-b-gray-700 py-4 px-8 items-center w-full motion-safe:animate-[fadeInDown_500ms_ease-out_both]">
      <div className="max-w-screen-xl w-full flex items-center justify-between">
        <Logo />

        <div className="flex items-center min-w-[24px] min-h-[24px]">
          <ThemeSwitch />
        </div>
      </div>

      {/* Article pages portal the current-section button into the middle of the bar */}
      <div id="navbar-slot" className="absolute inset-0 flex items-center justify-center pointer-events-none" />
    </nav>
  );
}

export default Navbar;
