import React from "react";

/**
 * Soft, static nature photos for the Accommodations section background.
 * Parent must be `relative isolate` so the decor sits behind content.
 * Branch: top-left, stones: bottom-left, monstera leaves: bottom-right.
 */
const NatureDecor = () => (
  <div
    className="pointer-events-none absolute inset-0 -z-10 overflow-hidden select-none"
    aria-hidden="true"
  >
    <img
      src="/nature/branch.webp?v=2"
      alt=""
      width="1024"
      height="341"
      loading="lazy"
      decoding="async"
      draggable="false"
      className="absolute top-0 left-0 w-[320px] sm:w-[460px] lg:w-[600px] xl:w-[720px] max-w-none"
    />
    <img
      src="/nature/stones.webp"
      alt=""
      width="1000"
      height="666"
      loading="lazy"
      decoding="async"
      draggable="false"
      className="absolute bottom-0 left-0 w-[240px] sm:w-[340px] lg:w-[420px] xl:w-[480px] max-w-none"
    />
    <img
      src="/nature/monstera.webp"
      alt=""
      width="800"
      height="833"
      loading="lazy"
      decoding="async"
      draggable="false"
      className="absolute bottom-0 right-0 w-[170px] sm:w-[240px] lg:w-[320px] xl:w-[380px] max-w-none"
    />
  </div>
);

export default NatureDecor;
