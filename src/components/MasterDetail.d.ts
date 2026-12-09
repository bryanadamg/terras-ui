import type { ReactElement, CSSProperties, ReactNode, HTMLAttributes } from 'react';
import type { ChipFamily } from './types';

export interface MasterDetailProps {
  /** Header-bar icon. Any ReactNode — this package has no icon-set opinion. */
  icon?: ReactNode;
  title: ReactNode;
  /** Header-bar action (Add User, Refresh). */
  right?: ReactNode;
  /** The left strip — usually `MasterDetailGroup`s and `MasterDetailItem`s. Scrolls on its own. */
  list: ReactNode;
  /** The selected item's detail. Scrolls on its own. */
  detail: ReactNode;
  /** Default 320. */
  listWidth?: number;
  style?: CSSProperties;
}

export interface MasterDetailItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick'> {
  selected: boolean;
  /** Fades an inactive / unused row (not when selected). */
  dim?: boolean;
  onClick: () => void;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface MasterDetailGroupProps {
  icon?: ReactNode;
  children: ReactNode;
}

export interface DetailSectionProps {
  title: ReactNode;
  right?: ReactNode;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface CalloutProps {
  /** Status-family tint. Default `blue`. */
  tone?: ChipFamily;
  icon?: ReactNode;
  /** Fix-it action at the right end. */
  action?: ReactNode;
  role?: string;
  style?: CSSProperties;
  children: ReactNode;
}

declare function MasterDetail(props: MasterDetailProps): ReactElement;
declare function MasterDetailItem(props: MasterDetailItemProps): ReactElement;
declare function MasterDetailGroup(props: MasterDetailGroupProps): ReactElement;
declare function DetailSection(props: DetailSectionProps): ReactElement;
declare function Callout(props: CalloutProps): ReactElement;

export { MasterDetail, MasterDetailItem, MasterDetailGroup, DetailSection, Callout };
export default MasterDetail;
