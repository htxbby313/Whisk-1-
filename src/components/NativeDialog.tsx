import * as React from 'react';

export type DialogClosedBy = 'any' | 'closerequest' | 'none';

interface NativeDialogProps {
  isOpen: boolean;
  onClose?: () => void;
  closedBy?: DialogClosedBy;
  ariaLabelledBy?: string;
  ariaLabel?: string;
  className?: string;
  backdropColor?: string;
  children: React.ReactNode;
}

/**
 * Reusable top-layer native `<dialog>` wrapper following Modern Web Guidance:
 * uses `.showModal()`, `closedby`, `overscroll-behavior: contain` CSS,
 * bounding-rect light-dismiss fallback, and opener focus restoration.
 */
export const NativeDialog: React.FC<NativeDialogProps> = ({
  isOpen,
  onClose,
  closedBy = 'any',
  ariaLabelledBy,
  ariaLabel,
  className = '',
  backdropColor,
  children,
}) => {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const openerRef = React.useRef<HTMLElement | null>(null);
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      openerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  React.useEffect(() => {
    return () => {
      const dialog = dialogRef.current;
      if (dialog?.open) {
        dialog.close();
      }
      const opener = openerRef.current;
      if (
        opener &&
        opener.isConnected &&
        (!document.activeElement || document.activeElement === document.body)
      ) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || closedBy !== 'any') return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = e.target === dialog && isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && e.target === dialog && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [closedBy]);

  const handleCancel = (e: React.CancelEvent<HTMLDialogElement>) => {
    if (closedBy === 'none') {
      e.preventDefault();
    }
  };

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    onCloseRef.current?.();
  };

  const style = backdropColor
    ? ({ '--dialog-backdrop': backdropColor } as React.CSSProperties)
    : undefined;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: closedBy } as Record<string, string>)}
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabel}
      onCancel={handleCancel}
      onClose={handleClose}
      style={style}
      className={className}
    >
      {children}
    </dialog>
  );
};
