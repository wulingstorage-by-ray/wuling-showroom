import React, { useEffect } from "react";
import { createPortal } from "react-dom";

let activeModalCount = 0;
let previousBodyOverflow = "";

export default function ModalPortal({
  children,
  onClose,
  zClass = "z-[90]",
  backdropClass = "bg-slate-900/55",
  disableBackdropClose = false,
  fullScreen = false,
}) {
  useEffect(() => {
    if (activeModalCount === 0) {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    activeModalCount += 1;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && onClose && !disableBackdropClose) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      activeModalCount = Math.max(0, activeModalCount - 1);
      if (activeModalCount === 0) {
        document.body.style.overflow = previousBodyOverflow;
      }
    };
  }, [onClose, disableBackdropClose]);

  const content = (
    <div
      data-modal-portal="true"
      className={`fixed inset-0 ${zClass} ${backdropClass} ${
        fullScreen
          ? "p-0 overflow-hidden flex flex-col items-stretch justify-stretch"
          : "backdrop-blur-xs overflow-y-auto p-4 flex items-center justify-center"
      } animate-fade print:hidden`}
      onClick={(e) => {
        if (
          e.target === e.currentTarget &&
          onClose &&
          !disableBackdropClose
        ) {
          onClose();
        }
      }}
    >
      {children}
    </div>
  );

  return createPortal(content, document.body);
}
