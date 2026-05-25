import type { ReactNode, ButtonHTMLAttributes } from 'react';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;       // becomes aria-label and tooltip text
  pulsing?: boolean;   // adds the spinning animation (used for refresh)
  children: ReactNode; // the SVG icon
}

export function IconButton({
  label,
  pulsing,
  children,
  className,
  ...rest
}: IconButtonProps) {
  const cls = [
    'icon-btn',
    pulsing ? 'icon-btn--pulsing' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <span className="tooltip-wrap">
      <button
        type="button"
        aria-label={label}
        title={label}
        className={cls}
        {...rest}
      >
        {children}
      </button>
      <span role="tooltip">{label}</span>
    </span>
  );
}
