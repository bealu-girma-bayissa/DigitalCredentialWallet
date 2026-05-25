import { useEffect, useState } from 'react';

/** Shared landing page design tokens (gold + forest green). */
export const landing = {
  bg: '#131917',
  bgElevated: '#1C2522',
  bgDeep: '#1B2A2F',
  accent: '#D4A953',
  accentHover: '#E8C97A',
  accentMuted: '#C49A45',
  text: '#F0EDE5',
  textMuted: '#A1B0AA',
} as const;

export function scrollToSection(sectionId: string) {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}
