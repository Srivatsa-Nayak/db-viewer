import React from 'react';

/**
 * The product mark: a crow's foot — a relationship line with "one" at one end and "many" at the
 * other, the notation this app draws on every foreign key.
 *
 * It replaced a database cylinder, which said "database" and nothing about this one: every
 * database tool uses it, and this app used the same icon on every table card. The crow's foot is
 * what a schema diagram adds to a database, it stays legible as a 16px favicon, and it is drawn
 * in `currentColor` so the gradient tile behind it is the caller's choice.
 *
 * The same geometry is in app/icon.svg, app/favicon.ico and app/opengraph-image.tsx; change all
 * four together.
 */
export const LOGO_PATHS = ['M12 32H52', 'M19 22V42', 'M26 22V42', 'M38 32L52 21', 'M38 32L52 43'];

export const LogoMark = ({ size = 16, className }: { size?: number; className?: string }) => (
    <svg
        width={size}
        height={size}
        viewBox="8 8 48 48"
        fill="none"
        stroke="currentColor"
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        {LOGO_PATHS.map(d => <path key={d} d={d} />)}
    </svg>
);
