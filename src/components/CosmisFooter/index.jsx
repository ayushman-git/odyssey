"use client";

import React from "react";
import ClassicFooter from "./ClassicFooter";
import HorizonFooter from "./HorizonFooter";

// The home page ends on the long exposure; the blog keeps the quiet editorial footer.
function CosmicFooter({ variant = "default" }) {
  return variant === "editorial" ? <ClassicFooter variant={variant} /> : <HorizonFooter />;
}

export default CosmicFooter;
