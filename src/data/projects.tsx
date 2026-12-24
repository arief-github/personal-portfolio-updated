import { Icons } from "@/components/icons";

export const PROJECTS = [
  {
    title: "Astra Daihatsu Web Apps",
    href: "https://www.astra-daihatsu.id/",
    dates: "Jan 2026 - Present",
    active: true,
    description:
      "With the release of the [OpenAI GPT Store](https://openai.com/blog/introducing-the-gpt-store), I decided to build a SaaS which allows users to collect email addresses from their GPT users. This is a great way to build an audience and monetize your GPT API usage.",
    technologies: ["Next.js", "Typescript", "TailwindCSS"],
    links: [
      {
        type: "Website",
        href: "https://www.astra-daihatsu.id/",
        icon: <Icons.globe className="size-3" />,
      },
    ],
    image: "/showcase/daytona.png",
    video: "",
    // Shown in place of an autoplaying preview on mobile / slow connections.
    poster: "",
  },
  {
    title: "MotorkuX ID",
    href: "https://www.motorkux.id/",
    dates: "Jan 2026 - Present",
    active: true,
    description:
      "Designed, developed and sold animated UI components for developers.",
    technologies: ["Next.js", "Typescript", "TailwindCSS"],
    links: [
      {
        type: "Website",
        href: "https://www.motorkux.id/",
        icon: <Icons.globe className="size-3" />,
      },
      // {
      //   type: "Source",
      //   href: "https://github.com/magicuidesign/magicui",
      //   icon: <Icons.github className="size-3" />,
      // },
    ],
    image: "/showcase/mango.png",
    video: "",
    poster: "",
  },
  {
    title: "llm.report",
    href: "https://llm.report",
    dates: "April 2023 - September 2023",
    active: true,
    description:
      "Developed an open-source logging and analytics platform for OpenAI: Log your ChatGPT API requests, analyze costs, and improve your prompts.",
    technologies: [
      "Next.js",
      "Typescript",
      "PostgreSQL",
      "Prisma",
      "TailwindCSS",
      "Shadcn UI",
      "Magic UI",
      "Stripe",
      "Cloudflare Workers",
    ],
    links: [
      {
        type: "Website",
        href: "https://llm.report",
        icon: <Icons.globe className="size-3" />,
      },
      {
        type: "Source",
        href: "https://github.com/dillionverma/llm.report",
        icon: <Icons.github className="size-3" />,
      },
    ],
    image: "",
    video: "https://cdn.llm.report/openai-demo.mp4",
    poster: "",
  },
  {
    title: "Automatic Chat",
    href: "https://automatic.chat",
    dates: "April 2023 - March 2024",
    active: true,
    description:
      "Developed an AI Customer Support Chatbot which automatically responds to customer support tickets using the latest GPT models.",
    technologies: [
      "Next.js",
      "Typescript",
      "PostgreSQL",
      "Prisma",
      "TailwindCSS",
      "Shadcn UI",
      "Magic UI",
      "Stripe",
      "Cloudflare Workers",
    ],
    links: [
      {
        type: "Website",
        href: "https://automatic.chat",
        icon: <Icons.globe className="size-3" />,
      },
    ],
    image: "",
    video:
      "https://pub-83c5db439b40468498f97946200806f7.r2.dev/automatic-chat.mp4",
    poster: "",
  },
] as const;
