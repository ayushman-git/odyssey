"use client";

import dynamic from "next/dynamic";
import DeferredClientSection from "../DeferredClientSection";

// The footer pulls in framer-motion and the Spotify widget, so it only loads
// once the reader nears the bottom of the page.
const ClassicFooter = dynamic(() => import("./ClassicFooter"), { ssr: false });

export default function DeferredFooter({ variant }) {
  return (
    <DeferredClientSection className="w-full grid place-items-center" placeholderClassName="h-[420px]" rootMargin="600px">
      <ClassicFooter variant={variant} />
    </DeferredClientSection>
  );
}
