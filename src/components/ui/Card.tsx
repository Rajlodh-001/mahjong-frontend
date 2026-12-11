import type { ReactNode } from 'react';
import { PageEntrance, SlideUpItem } from '../animation/PageEntrance';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (

    <div
      className={`glass-card card-gradient rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-card)] p-5 shadow-[var(--shadow-sm)] ${className}`}
    >
      {children}
    </div>


  );
}
