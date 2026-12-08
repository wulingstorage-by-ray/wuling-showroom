import React from "react";

export default function WulingLogo({
  className = "h-5 w-auto object-contain",
  alt = "Logo Wuling Motors",
}) {
  return (
    <img
      src="/wuling-logo.png"
      alt={alt}
      className={className}
    />
  );
}
