"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Meow_Script } from "next/font/google";
import Navigation from "@/components/Navigation";
import HomeContent from "@/components/HomeContent";

const SkyChart = dynamic(() => import("@/components/home/SkyChart"), {
  ssr: false,
});

const meowScript = Meow_Script({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

export default function HomeHero() {
  const [showStars, setShowStars] = useState(false);

  useEffect(() => {
    const idleCallback = window.requestIdleCallback || ((cb) => setTimeout(cb, 500));
    const cancelIdle = window.cancelIdleCallback || clearTimeout;

    const id = idleCallback(() => setShowStars(true));
    return () => cancelIdle(id);
  }, []);

  const logoElement = (
    <h1 className={`${meowScript.className} text-white text-3xl leading-[43px] font-normal`}>
      Ayushman
    </h1>
  );

  return (
    <section className="rounded-none md:rounded-t-2xl min-h-screen px-6 md:px-16 lg:px-24 py-10 relative overflow-hidden bg-gradient-to-br from-[#0a0a0a] to-black">
      <Navigation logo={logoElement} />
      {showStars ? <SkyChart /> : null}
      <HomeContent />
    </section>
  );
}
