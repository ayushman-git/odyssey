import { Cormorant_Garamond } from "next/font/google";

// Each next/font call emits its own @font-face set and preloads, so the face is
// declared once and shared. Every Cormorant heading on the blog is font-light.
export const cormorant = Cormorant_Garamond({
  weight: ["300"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});
