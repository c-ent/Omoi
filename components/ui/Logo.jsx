import Link from "next/link";

export default function Logo({ href = "/", className = "", onClick }) {
  return (
    <Link href={href} className={`brand ${className}`} onClick={onClick}>
      {/* One SVG for the mark, so its box (not just the inner lines) sits on the content edge */}
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" className="shrink-0">
        <path d="M6 1h22a5 5 0 0 1 5 5v14a13 13 0 0 1-13 13H6a5 5 0 0 1-5-5V6a5 5 0 0 1 5-5Z" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="2" />
        <path d="M5 8h14M5 13h10M5 18h6" transform="translate(9 9) scale(0.6667)" fill="none" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className="brand_text">Omoi</span>
    </Link>
  );
}
