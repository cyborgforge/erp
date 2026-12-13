"use client";

import type { RefObject } from "react";
import { useTableScrollbar } from "../hooks/useTableScrollbar";

export function TableScrollbar({ controlsId, scrollRegionRef }: {
  controlsId: string;
  scrollRegionRef: RefObject<HTMLDivElement | null>;
}) {
  const { scrollbarRef, scrollRange, scrollLeft, thumbWidth, thumbOffset, handlePointerDown, handlePointerMove, finishPointer, handleKeyDown } = useTableScrollbar(scrollRegionRef);
  return <div ref={scrollbarRef} role="scrollbar" tabIndex={scrollRange > 0 ? 0 : -1} aria-label="Scroll table horizontally" aria-controls={controlsId} aria-orientation="horizontal" aria-valuemin={0} aria-valuemax={scrollRange} aria-valuenow={Math.min(scrollRange, Math.round(scrollLeft))} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={finishPointer} onPointerCancel={finishPointer} onLostPointerCapture={finishPointer} onKeyDown={handleKeyDown} className={`relative mx-3 my-2 h-2 touch-none cursor-grab rounded-full bg-[#F1F5F9] outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-[#0B57D0] ${scrollRange === 0 ? "hidden" : ""}`}>
    <div aria-hidden="true" className="absolute left-0 top-0 h-full rounded-full bg-[#CBD5E1] transition-colors hover:bg-[#94A3B8]" style={{ width: `${thumbWidth}px`, transform: `translateX(${thumbOffset}px)` }} />
  </div>;
}
