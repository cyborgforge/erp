import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

interface ScrollMetrics {
  scrollWidth: number;
  clientWidth: number;
  scrollLeft: number;
  trackWidth: number;
}

const initialMetrics: ScrollMetrics = { scrollWidth: 0, clientWidth: 0, scrollLeft: 0, trackWidth: 0 };

export function useTableScrollbar(scrollRegionRef: RefObject<HTMLDivElement | null>) {
  const scrollbarRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ pointerX: number; scrollLeft: number } | null>(null);
  const [metrics, setMetrics] = useState(initialMetrics);

  useEffect(() => {
    const region = scrollRegionRef.current;
    if (!region) return;

    const updateMetrics = () => {
      const next: ScrollMetrics = {
        scrollWidth: region.scrollWidth,
        clientWidth: region.clientWidth,
        scrollLeft: region.scrollLeft,
        trackWidth: scrollbarRef.current?.clientWidth ?? 0,
      };
      setMetrics((current) => current.scrollWidth === next.scrollWidth
        && current.clientWidth === next.clientWidth
        && current.scrollLeft === next.scrollLeft
        && current.trackWidth === next.trackWidth ? current : next);
    };

    const initialMeasurement = requestAnimationFrame(updateMetrics);
    region.addEventListener("scroll", updateMetrics, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(updateMetrics);
    observer?.observe(region);
    const table = region.querySelector("table");
    if (table) observer?.observe(table);
    if (scrollbarRef.current) observer?.observe(scrollbarRef.current);

    return () => {
      cancelAnimationFrame(initialMeasurement);
      region.removeEventListener("scroll", updateMetrics);
      observer?.disconnect();
    };
  }, [scrollRegionRef]);

  const scrollRange = Math.max(0, metrics.scrollWidth - metrics.clientWidth);
  const thumbWidth = metrics.trackWidth <= 0 || metrics.scrollWidth <= 0
    ? 0
    : Math.min(metrics.trackWidth, Math.max(Math.min(40, metrics.trackWidth), (metrics.clientWidth / metrics.scrollWidth) * metrics.trackWidth));
  const thumbOffset = scrollRange <= 0 || metrics.trackWidth <= thumbWidth
    ? 0
    : (Math.min(scrollRange, Math.max(0, metrics.scrollLeft)) / scrollRange) * (metrics.trackWidth - thumbWidth);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const region = scrollRegionRef.current;
    const track = event.currentTarget;
    if (!region || event.button !== 0 || region.scrollWidth <= 0 || track.clientWidth <= 0) return;
    const maxScroll = region.scrollWidth - region.clientWidth;
    if (maxScroll <= 0) return;
    const trackWidth = track.clientWidth;
    const thumb = Math.min(trackWidth, Math.max(Math.min(40, trackWidth), (region.clientWidth / region.scrollWidth) * trackWidth));
    const travel = trackWidth - thumb;
    if (travel <= 0) return;

    const pointerX = event.clientX - track.getBoundingClientRect().left;
    const offset = (region.scrollLeft / maxScroll) * travel;
    let startScrollLeft = region.scrollLeft;
    if (pointerX < offset || pointerX > offset + thumb) {
      const nextOffset = Math.min(travel, Math.max(0, pointerX - thumb / 2));
      startScrollLeft = (nextOffset / travel) * maxScroll;
      region.scrollLeft = startScrollLeft;
    }
    dragStart.current = { pointerX: event.clientX, scrollLeft: startScrollLeft };
    track.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const region = scrollRegionRef.current;
    const start = dragStart.current;
    const trackWidth = event.currentTarget.clientWidth;
    if (!region || !start || trackWidth <= 0 || region.scrollWidth <= 0) return;
    const maxScroll = region.scrollWidth - region.clientWidth;
    if (maxScroll <= 0) return;
    const thumb = Math.min(trackWidth, Math.max(Math.min(40, trackWidth), (region.clientWidth / region.scrollWidth) * trackWidth));
    const travel = trackWidth - thumb;
    if (travel <= 0) return;
    region.scrollLeft = Math.min(maxScroll, Math.max(0, start.scrollLeft + ((event.clientX - start.pointerX) / travel) * maxScroll));
  };

  const finishPointer = (event: PointerEvent<HTMLDivElement>) => {
    dragStart.current = null;
    const track = event.currentTarget;
    if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const region = scrollRegionRef.current;
    if (!region) return;
    switch (event.key) {
      case "ArrowLeft": region.scrollLeft -= 40; break;
      case "ArrowRight": region.scrollLeft += 40; break;
      case "PageUp": region.scrollLeft -= region.clientWidth; break;
      case "PageDown": region.scrollLeft += region.clientWidth; break;
      case "Home": region.scrollLeft = 0; break;
      case "End": region.scrollLeft = region.scrollWidth; break;
      default: return;
    }
    event.preventDefault();
  };

  return {
    scrollbarRef,
    scrollLeft: metrics.scrollLeft,
    scrollRange,
    thumbWidth,
    thumbOffset,
    handlePointerDown,
    handlePointerMove,
    finishPointer,
    handleKeyDown,
  };
}
