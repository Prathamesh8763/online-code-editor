import { useCallback, useEffect, useRef, useState } from 'react';
import type { SplitLayout } from '../types';

export function useResizablePane(
  layout: SplitLayout,
  initialRatio: number,
  onCommit: (ratio: number) => void
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ratioRef = useRef(initialRatio);
  const [dragging, setDragging] = useState(false);
  const [ratio, setRatio] = useState(initialRatio);

  useEffect(() => {
    ratioRef.current = initialRatio;
    setRatio(initialRatio);
  }, [initialRatio]);

  const startDrag = useCallback((event: React.PointerEvent) => {
    event.preventDefault();
    setDragging(true);
  }, []);

  useEffect(() => {
    if (!dragging) return;

    const handleMove = (event: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const effectiveVertical = layout === 'vertical' || window.innerWidth < 768;
      const size = effectiveVertical ? rect.height : rect.width;
      if (size <= 0) return;

      const raw = effectiveVertical
        ? (event.clientY - rect.top) / size
        : (event.clientX - rect.left) / size;
      const clamped = Math.min(0.8, Math.max(0.2, Number(raw.toFixed(3))));
      ratioRef.current = clamped;
      setRatio(clamped);
    };

    const handleUp = () => {
      setDragging(false);
      onCommit(ratioRef.current);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [dragging, layout, onCommit]);

  return { containerRef, ratio, dragging, startDrag };
}
