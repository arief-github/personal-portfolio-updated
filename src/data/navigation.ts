import { Icons } from "@/components/icons";
import { HomeIcon, NotebookIcon } from "lucide-react";
import type { Profile } from "./portfolio";

export const NAVBAR = [
  { href: "/", icon: HomeIcon, label: "Home" },
  { href: "/blog", icon: NotebookIcon, label: "Blog" },
] as const;

export function socialLinks(social: Profile["social"]) {
  return [
    { name: "GitHub", url: social.github, icon: Icons.github },
    { name: "LinkedIn", url: social.linkedin, icon: Icons.linkedin },
  ].filter((link) => link.url);
}
