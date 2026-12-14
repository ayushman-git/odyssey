"use client";

import dynamic from "next/dynamic";
import DeferredClientSection from "@/components/DeferredClientSection";

const MyStack = dynamic(() => import("@/components/MyStack"), {
  ssr: false,
  loading: () => <div className="h-[600px]" />,
});

export default function DeferredStack() {
  return (
    <DeferredClientSection
      id="my-stack"
      className="py-28 md:py-44 relative z-20 bg-black"
      placeholderClassName="h-[1100px]"
      rootMargin="500px"
    >
      <MyStack />
    </DeferredClientSection>
  );
}
