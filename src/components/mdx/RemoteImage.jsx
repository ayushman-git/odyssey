import Image from "next/image";

// For article images hosted elsewhere. Going through the image optimiser means
// readers never contact the other site (some set cookies) and get a smaller
// file. The host must be listed in next.config.js. Give width and height as
// plain strings (width="1200"): {} expressions are stripped from articles.
export default function RemoteImage({ style, ...props }) {
  return (
    <Image
      sizes="(max-width: 768px) 100vw, 704px"
      {...props}
      data-full-src={props.src}
      style={{ height: "auto", ...style }}
    />
  );
}
