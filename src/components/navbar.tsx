import { Dock, DockIcon } from "@/components/magicui/dock";
import { ModeToggle } from "@/components/mode-toggle";
import { buttonVariants } from "@/components/ui/button";
import { NAVBAR, socialLinks } from "@/data/navigation";
import { getPortfolio } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import Link from "next/link";
import type { ReactNode } from "react";

const iconButton = buttonVariants({ variant: "ghost", size: "icon" });

/** CSS-only tooltip. The control inside carries the accessible name. */
function DockItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <DockIcon className="group relative">
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground opacity-0 transition-opacity [@media(hover:hover)]:group-hover:opacity-100 group-has-[:focus-visible]:opacity-100"
      >
        {label}
      </span>
    </DockIcon>
  );
}

function Divider({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("h-full w-px shrink-0 bg-border", className)} />
  );
}

export default async function Navbar() {
  const { profile } = await getPortfolio();

  return (
    <nav
      aria-label="Main"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 mx-auto mb-4 flex origin-bottom h-full max-h-14"
    >
      <div className="fixed bottom-0 inset-x-0 h-16 w-full bg-background to-transparent backdrop-blur-lg [-webkit-mask-image:linear-gradient(to_top,black,transparent)] dark:bg-background"></div>
      <Dock className="z-50 pointer-events-auto relative min-h-full items-center px-1 py-2 bg-background [box-shadow:0_0_0_1px_rgba(0,0,0,.03),0_2px_4px_rgba(0,0,0,.05),0_12px_24px_rgba(0,0,0,.05)] transform-gpu dark:[border:1px_solid_rgba(255,255,255,.1)] dark:[box-shadow:0_-20px_80px_-20px_#ffffff1f_inset] ">
        {NAVBAR.map((item) => (
          <DockItem key={item.href} label={item.label}>
            <Link
              href={item.href}
              aria-label={item.label}
              className={cn(iconButton, "size-12")}
            >
              <item.icon className="size-4" />
            </Link>
          </DockItem>
        ))}
        <Divider />
        {socialLinks(profile.social).map((social) => (
          <DockItem key={social.name} label={social.name}>
            <Link
              href={social.url}
              aria-label={social.name}
              className={cn(iconButton, "size-12")}
            >
              <social.icon className="size-4" />
            </Link>
          </DockItem>
        ))}
        <Divider className="py-2" />
        <DockItem label="Theme">
          <ModeToggle className={cn(iconButton, "px-2")} />
        </DockItem>
      </Dock>
    </nav>
  );
}
