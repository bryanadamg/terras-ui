import type { ReactElement, ReactNode } from 'react';

/** Dialog intent, not a `ButtonTone` — `warning` is erp's own non-decision:
 *  the confirm button falls back to the plain face, there is no orange
 *  button anywhere in erp, so this maps to `Button`'s `default` tone. */
export type ConfirmTone = 'danger' | 'primary' | 'success' | 'warning';

export interface ConfirmModalProps {
  title: ReactNode;
  message: ReactNode;
  onClose: () => void;
  onConfirm: () => void;
  confirmText?: string;
  cancelText?: string;
  tone?: ConfirmTone;
  icon?: ReactNode;
  width?: number | string;
  /** Holds the confirm button disabled (ConfirmProvider's second-ask arming). */
  confirmDisabled?: boolean;
}

declare function ConfirmModal(props: ConfirmModalProps): ReactElement;

export interface ConfirmOptions {
  /** Default "Confirm Action". A title starting "Delete" asks twice. */
  title?: string;
  message: ReactNode;
  /** Shown upper-cased on the button. Default "Confirm". */
  confirmText?: string;
  /** Default `danger`. */
  tone?: ConfirmTone;
  /** Ask a second time (button armed after 800ms). Default: the title starts
   *  with "Delete" — set it explicitly when the title is translated. */
  twice?: boolean;
}

export interface ConfirmProviderProps {
  children?: ReactNode;
  /** Theme class to re-enter around the dialog (it renders where the provider
   *  sits), e.g. 'ui-style-classic'. */
  className?: string;
  /** Title-bar icon per tone — slots, no icon set here. */
  icons?: Partial<Record<ConfirmTone, ReactNode>>;
  /** For the app's language. The `second*` ones word the second delete ask. */
  labels?: {
    title?: string; confirm?: string; cancel?: string;
    secondTitle?: string; secondMessage?: string; secondConfirm?: string;
  };
}

/** Mount once above everything that asks; renders the one confirm dialog. */
declare function ConfirmProvider(props: ConfirmProviderProps): ReactElement;

/** `confirm(options)` → true on the confirm button, false on Cancel, close or
 *  Escape. Throws outside a ConfirmProvider. */
declare function useConfirm(): { confirm: (options: ConfirmOptions) => Promise<boolean> };

export { ConfirmModal, ConfirmProvider, useConfirm };
export default ConfirmModal;
