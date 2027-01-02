import { Link } from "react-router";
import { Logo } from "@/app/components/ui/logo";
import { Typography } from "@/app/components/ui/typography";
import { VITE_SIX_CODE_URL } from "@/app/lib/constant";
import { learnPaths } from "@/app/lib/learning";
import { EXPLORE_LINKS } from "./publicLinks";

interface FooterLink {
  label: string;
  /** A route of this app; otherwise `href` leads outside it. */
  to?: string;
  href?: string;
}

const LINK_GROUPS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Learn",
    links: [
      ...EXPLORE_LINKS.map(({ to, label }) => ({ to, label })),
      { label: "How it works", to: "/#how-it-works" },
    ],
  },
  {
    title: "Compete",
    links: [{ label: "Contests", to: learnPaths.contests() }],
  },
  {
    title: "SixCode",
    links: [
      { label: "sixcode.africa", href: "https://www.sixcode.africa" },
      ...(VITE_SIX_CODE_URL
        ? [{ label: "Create an account", href: VITE_SIX_CODE_URL }]
        : []),
      { label: "info@sixcode.africa", href: "mailto:info@sixcode.africa" },
    ],
  },
];

const LINK_CLASS =
  "inline-flex min-h-8 items-center rounded-sm text-sm text-foreground/85 transition-colors outline-none hover:text-brand focus-visible:ring-2 focus-visible:ring-ring";

export function PublicFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo />
            <Typography
              variant="small"
              className="mt-5 max-w-64 text-muted-foreground"
            >
              Learn programming by actually programming.
            </Typography>
          </div>

          {LINK_GROUPS.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <Typography variant="overline" as="h2" className="font-mono">
                {group.title}
              </Typography>
              <ul className="mt-3 space-y-1">
                {group.links.map(({ label, to, href }) => (
                  <li key={label}>
                    {to ? (
                      <Link to={to} className={LINK_CLASS}>
                        {label}
                      </Link>
                    ) : (
                      <a href={href} className={LINK_CLASS}>
                        {label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <Typography variant="caption" as="p" className="mt-14 border-t pt-6">
          © {new Date().getFullYear()} SixCode. All rights reserved.
        </Typography>
      </div>
    </footer>
  );
}
