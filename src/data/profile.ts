import { Icons } from "@/components/icons";
import { HomeIcon, NotebookIcon } from "lucide-react";

export const PROFILE = {
  name: "Arief Kurniawan",
  initials: "AK",
  url: "https://dillion.io",
  location: "Bandung, ID",
  locationLink: "https://www.google.com/maps/place/sanfrancisco",
  description:
    "Web Developer. I love building things and helping people. Very active on Linkedin.",
  summary:
    "Results-driven Frontend Developer with 3 years of hands-on experience in developing modern web applications using Vue.js and React. Proven ability to work closely with designers, backend developers, and stakeholders to deliver seamless and engaging user interfaces.",
  avatarUrl: "/new-me.jpeg",
  skills: [
    "React",
    "Next.js",
    "Typescript",
    "Node.js",
    "Javascript",
    "DOM",
    "Vuejs",
    "Nuxt.js",
    "CSS",
  ],
} as const;

export const NAVBAR = [
  { href: "/", icon: HomeIcon, label: "Home" },
  { href: "/blog", icon: NotebookIcon, label: "Blog" },
] as const;

export const CONTACT = {
  social: {
    GitHub: {
      name: "GitHub",
      url: "https://github.com/arief-github",
      icon: Icons.github,

      navbar: true,
    },
    LinkedIn: {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/arief-kurniawan-1b79aa234/",
      icon: Icons.linkedin,

      navbar: true,
    },
    email: {
      name: "Send Email",
      url: "#",
      icon: Icons.email,

      navbar: false,
    },
  },
} as const;
