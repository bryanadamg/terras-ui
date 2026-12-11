import type { ReactElement, CSSProperties, ReactNode, HTMLAttributes } from 'react';
import type { ChipFamily } from './types';

export interface MobileListProps {
  style?: CSSProperties;
  children: ReactNode;
}

export interface MobileRowProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'style' | 'children'> {
  title: ReactNode;
  /** The grey line under the title. */
  meta?: ReactNode;
  /** Leading slot, e.g. `<Initials>`. */
  lead?: ReactNode;
  /** Trailing slot, e.g. a Chip or a price. */
  trail?: ReactNode;
  /** Renders the row as a `<button>`. */
  onClick?: () => void;
  /** Renders the row as an `<a>`. */
  href?: string;
  /** Default: true when the row navigates (href or onClick). */
  chevron?: boolean;
  style?: CSSProperties;
}

export interface MobileCaptionProps {
  children: ReactNode;
  /** Trailing link or count, in normal case. */
  right?: ReactNode;
  style?: CSSProperties;
}

export interface InitialsProps {
  /** First letters of its first two words. */
  name?: string;
  /** Your own letters; wins over `name`. */
  children?: ReactNode;
  /** Tint in a status family; none = quiet blue-grey. */
  family?: ChipFamily;
  /** Diameter in px. Default 38. */
  size?: number;
  style?: CSSProperties;
}

/** White card holding MobileRows. */
declare function MobileList(props: MobileListProps): ReactElement;
/** 64px row; the whole row is the tap target. */
declare function MobileRow(props: MobileRowProps): ReactElement;
/** Caps caption over a card — a section heading without a title bar. */
declare function MobileCaption(props: MobileCaptionProps): ReactElement;
/** Round letter avatar. */
declare function Initials(props: InitialsProps): ReactElement;

export { MobileList, MobileRow, MobileCaption, Initials };
export default MobileList;
