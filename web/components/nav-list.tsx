"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export interface NavItem {
  href: string;
  label: string;
  icon?: ReactNode;
}

interface Props {
  items: NavItem[];
  /** "side" → panel kenar çubuğu, "tabs" → sekme satırı */
  variant?: "side" | "tabs";
  ariaLabel: string;
}

/**
 * Aktif bağlantı vurgusunu pathname'e göre hesaplayan navigasyon.
 * En uzun eşleşen bağlantı aktif sayılır; bu sayede alt sayfalarda
 * yalnızca ilgili öğe işaretlenir.
 */
export default function NavList({ items, variant = "side", ariaLabel }: Props) {
  const pathname = usePathname();

  let bestIndex = -1;
  let bestLength = -1;
  items.forEach((item, index) => {
    const match = pathname === item.href || pathname.startsWith(item.href + "/");
    if (match && item.href.length > bestLength) {
      bestLength = item.href.length;
      bestIndex = index;
    }
  });

  if (variant === "tabs") {
    return (
      <nav className="tab-row" aria-label={ariaLabel}>
        {items.map((item, index) => (
          <Link
            key={item.href}
            href={item.href}
            className={index === bestIndex ? "active" : undefined}
            aria-current={index === bestIndex ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav className="side-nav-list" aria-label={ariaLabel}>
      {items.map((item, index) => (
        <Link
          key={item.href}
          href={item.href}
          className={index === bestIndex ? "active" : undefined}
          aria-current={index === bestIndex ? "page" : undefined}
        >
          {item.icon}
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
