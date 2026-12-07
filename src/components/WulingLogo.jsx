import React from "react";

export default function WulingLogo({ className = "w-8 h-5" }) {
  return (
    <svg
      viewBox="0 0 240 135"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Logo Wuling Motors"
    >
      {/* Berlian Tengah */}
      <polygon points="120,48 144,90 120,132 96,90" fill="#E60012" />

      {/* Sayap Kiri Atas */}
      <path d="M5 4 H40 C51 4 57 9 62 18 L77 44 H28 L5 4 Z" fill="#E60012" />
      {/* Sayap Kiri Bawah */}
      <path
        d="M32 51 H81 L101 86 H66 C55 86 49 81 44 72 L32 51 Z"
        fill="#E60012"
      />

      {/* Sayap Kanan Atas */}
      <path
        d="M235 4 H200 C189 4 183 9 178 18 L163 44 H212 L235 4 Z"
        fill="#E60012"
      />
      {/* Sayap Kanan Bawah */}
      <path
        d="M208 51 H159 L139 86 H174 C185 86 191 81 196 72 L208 51 Z"
        fill="#E60012"
      />
    </svg>
  );
}
