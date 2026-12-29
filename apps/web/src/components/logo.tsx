/** Rasmiy emblema. `public/logo.webp`: kattasi, `logo-128.webp`: menyu va brauzer yorliği uçun */
export const Logo = ({ className }: { className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/logo-128.webp" alt="" width={96} height={96} className={className} />
);
