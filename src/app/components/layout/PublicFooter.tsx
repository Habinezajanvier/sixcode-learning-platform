import { Logo } from "@/app/components/ui/logo";
import { Typography } from "@/app/components/ui/typography";

const LINK_GROUPS = [
  {
    title: "Learn",
    links: [
      { label: "Tracks", href: "/#tracks" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Mentors", href: "/#mentors" },
    ],
  },
  {
    title: "SixCode",
    links: [{ label: "sixcode.africa", href: "https://www.sixcode.africa" }],
  },
  {
    title: "Support",
    links: [
      { label: "info@sixcode.africa", href: "mailto:info@sixcode.africa" },
    ],
  },
];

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
              Learn to code from beginner to senior with the SixCode Academy.
            </Typography>
          </div>

          {LINK_GROUPS.map((group) => (
            <div key={group.title}>
              <Typography variant="overline" className="font-mono">
                {group.title}
              </Typography>
              <ul className="mt-5 space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-foreground/85 transition-colors hover:text-brand"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <Typography
          variant="mono"
          className="mt-14 block text-center text-xs tracking-widest text-muted-foreground uppercase"
        >
          © {new Date().getFullYear()} SixCode. All rights reserved.
        </Typography>
      </div>
    </footer>
  );
}
