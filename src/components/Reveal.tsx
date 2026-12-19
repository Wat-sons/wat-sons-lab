import type { CSSProperties, ElementType, ReactNode } from 'react';
import { useInView } from '../hooks/useInView';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: ElementType;
}

export function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }: RevealProps) {
  const { ref, inView } = useInView<HTMLElement>({
    threshold: 0.1,
    rootMargin: '0px 0px -7% 0px',
    once: true,
  });
  const style = { '--reveal-delay': `${delay}ms` } as CSSProperties;
  return (
    <Tag ref={ref} className={`reveal ${inView ? 'is-visible' : ''} ${className}`.trim()} style={style}>
      {children}
    </Tag>
  );
}
