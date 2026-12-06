import { useRef, type KeyboardEvent } from 'react';

export function useRovingFocus(
  count: number,
  orientation: 'horizontal' | 'both' = 'horizontal',
) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const setRef = (index: number) => (el: HTMLButtonElement | null) => {
    refs.current[index] = el;
  };

  const handleKeyDown = (
    event: KeyboardEvent,
    currentIndex: number,
    onSelect: (nextIndex: number) => void,
  ) => {
    const isNext =
      event.key === 'ArrowRight' ||
      (orientation === 'both' && event.key === 'ArrowDown');
    const isPrev =
      event.key === 'ArrowLeft' ||
      (orientation === 'both' && event.key === 'ArrowUp');

    if (!isNext && !isPrev) return;
    event.preventDefault();

    const nextIndex = isNext
      ? (currentIndex + 1) % count
      : (currentIndex - 1 + count) % count;

    onSelect(nextIndex);
    refs.current[nextIndex]?.focus();
  };

  return { setRef, handleKeyDown };
}
