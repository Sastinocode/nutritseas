"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, Trophy, GraduationCap, LayoutDashboard, Salad } from "lucide-react";

const NAV_ALUMNOS = [
  { href: "/",        label: "Inicio",   Icon: Home          },
  { href: "/dieta",   label: "Mi dieta", Icon: Salad         },
  { href: "/aprende", label: "Aprende",  Icon: BookOpen      },
  { href: "/retos",   label: "Retos",    Icon: Trophy        },
  { href: "/clase",   label: "Clase",    Icon: GraduationCap },
];

const NAV_PROFE = [
  { href: "/",             label: "Inicio",   Icon: Home            },
  { href: "/dieta",        label: "Mi dieta", Icon: Salad           },
  { href: "/aprende",      label: "Aprende",  Icon: BookOpen        },
  { href: "/retos",        label: "Retos",    Icon: Trophy          },
  { href: "/clase/panel",  label: "Panel",    Icon: LayoutDashboard },
];

export function BottomNav({ esProfe = false }: { esProfe?: boolean }) {
  const pathname = usePathname();
  const NAV_ITEMS = esProfe ? NAV_PROFE : NAV_ALUMNOS;

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 flex items-stretch"
      style={{
        background: "var(--nt-card)",
        borderTop: "1px solid var(--nt-line)",
        height: "calc(60px + env(safe-area-inset-bottom, 0px))",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      {NAV_ITEMS.map(({ href, label, Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className="relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors"
            style={{ color: active ? "var(--nt-mid)" : "var(--nt-soft)" }}
          >
            {active && (
              <span
                className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full"
                style={{ background: "var(--nt-mid)" }}
              />
            )}
            <Icon
              size={22}
              strokeWidth={active ? 2.2 : 1.6}
              style={{ color: active ? "var(--nt-mid)" : "var(--nt-soft)" }}
            />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
