import { Icons } from "@/components/icons";

const dicodingLogo: string = "/certifications/dicoding_logo.jpeg";
const mlhBadge =
  "https://s3.amazonaws.com/logged-assets/trust-badge/2019/mlh-trust-badge-2019-white.svg";

export const CERTIFICATIONS = [
  {
    title: "Belajar Fundamental Aplikasi Web dengan React",
    dates: "Issued Jan 2025 - Expires Jan 2028",
    location: "Bandung, Indonesia",
    description:
      "Learning common react hooks and best practices for type-safety using PropTypes Library",
    image: dicodingLogo,
    mlh: mlhBadge,
    links: [
      {
        title: "View Certificate",
        icon: <Icons.globe className="h-4 w-4" />,
        href: "https://www.dicoding.com/certificates/L4PQE3NY2PO1",
      },
    ],
  },
  {
    title: "Belajar Dasar Pemrograman Javascript",
    dates: "Issued Nov 2024 - Expires Nov 2027",
    location: "Bandung, Indonesia",
    description:
      "Learning basic programming with Javascript such as variable, functions, array, object.",
    image: dicodingLogo,
    mlh: mlhBadge,
    links: [
      {
        title: "View Certificate",
        icon: <Icons.globe className="h-4 w-4" />,
        href: "https://www.dicoding.com/certificates/GRX54YDR2P0M",
      },
    ],
  },
  {
    title: "Belajar Dasar Pemrograman Web",
    dates: "Issued Nov 2024 - Expires Nov 2027",
    location: "Bandung, Indonesia",
    description:
      "Learning basic programming with building HTML & CSS Basics building layout",
    image: dicodingLogo,
    mlh: mlhBadge,
    links: [
      {
        title: "View Certificate",
        icon: <Icons.globe className="h-4 w-4" />,
        href: "https://www.dicoding.com/certificates/6RPNY7KQ8Z2M",
      },
    ],
  },
  {
    title: "Belajar Membuat Aplikasi Web dengan React",
    dates: "Issued Nov 2024 - Expires Nov 2027",
    location: "Bandung, Indonesia",
    description:
      "Learning basic usage of react such as what is react framework, usage of class components",
    image: dicodingLogo,
    mlh: mlhBadge,
    links: [
      {
        title: "View Certificate",
        icon: <Icons.globe className="h-4 w-4" />,
        href: "https://www.dicoding.com/certificates/6RPNY7KQ8Z2M",
      },
    ],
  },
  {
    title: "Belajar Membuat Front-End Web untuk Pemula",
    dates: "Issued Nov 2024 - Expires Nov 2027",
    location: "Bandung, Indonesia",
    description:
      "Learning Fundamentals Front-End like Web-Components usage for building blocks of component",
    image: dicodingLogo,
    mlh: mlhBadge,
    links: [
      {
        title: "View Certificate",
        icon: <Icons.globe className="h-4 w-4" />,
        href: "https://www.dicoding.com/certificates/07Z64D07WPQR",
      },
    ],
  },
  {
    title: "Belajar Back-End Untuk Pemula",
    dates: "Issued Apr 2022 - Expires Apr 2025",
    location: "Bandung, Indonesia",
    description:
      "Learning Fundamentals Back-End Programming with Hapi.js. Building Basic API and test it",
    image: dicodingLogo,
    mlh: mlhBadge,
    links: [
      {
        title: "View Certificate",
        icon: <Icons.globe className="h-4 w-4" />,
        href: "https://www.dicoding.com/certificates/JMZVGQM6JZN9",
      },
    ],
  },
  {
    title: "Menjadi Front-End Web Developer Expert",
    dates: "Issued Apr 2022 - Expires Apr 2025",
    location: "Bandung, Indonesia",
    description:
      "Learning Expert Pathway in Front-End Development, such as Building Complex Layout using Grid CSS, Make sure responsiveness of site, also, Do some test page insight to show metrics of Performance and Load site",
    image: dicodingLogo,
    mlh: mlhBadge,
    links: [
      {
        title: "View Certificate",
        icon: <Icons.globe className="h-4 w-4" />,
        href: "https://www.dicoding.com/certificates/EYX42RW45ZDL",
      },
    ],
  },
  {
    title: "Belajar Fundamental Front-End Web Development",
    dates: "Issued Apr 2022 - Expires Apr 2025",
    location: "Bandung, Indonesia",
    description:
      "Learning Expert Pathway in Front-End Development, such as Building Complex Layout using Grid CSS, Make sure responsiveness of site, also, Do some test page insight to show metrics of Performance and Load site",
    image: dicodingLogo,
    mlh: mlhBadge,
    links: [
      {
        title: "View Certificate",
        icon: <Icons.globe className="h-4 w-4" />,
        href: "https://www.dicoding.com/certificates/EYX42RW45ZDL",
      },
    ],
  },
  {
    title: "Cloud Practitioner Essentials (Belajar Dasar AWS Cloud)",
    dates: "Issued Mar 2022 - Expires Mar 2025",
    location: "Bandung, Indonesia",
    description:
      "Learning Basic usage of AWS and Knowledge their awesome product",
    image: dicodingLogo,
    mlh: mlhBadge,
    links: [
      {
        title: "View Certificate",
        icon: <Icons.globe className="h-4 w-4" />,
        href: "https://www.dicoding.com/certificates/6RPN8QL95Z2M",
      },
    ],
  },
  {
    title: "Belajar Dasar Git dan Github",
    dates: "Issued Feb 2022 - Expires Feb 2025",
    location: "Bandung, Indonesia",
    description:
      "Learning Basic usage of Git, basic command and usage for collaboration",
    image: dicodingLogo,
    mlh: mlhBadge,
    links: [
      {
        title: "View Certificate",
        icon: <Icons.globe className="h-4 w-4" />,
        href: "https://www.dicoding.com/certificates/NVP71DQGWPR0",
      },
    ],
  },
  {
    title: "Kelas Pengembangan Front-End dan Back-End Web - SIB Dicoding",
    dates: "",
    location: "Bandung, Indonesia",
    description:
      "a 6-month intensive learning program from Dicoding with Indonesia Merdeka Belajar",
    image: dicodingLogo,
    mlh: mlhBadge,
    links: [
      {
        title: "View Certificate",
        icon: <Icons.globe className="h-4 w-4" />,
        href: "https://www.dicoding.com/certificates/NVP71DQGWPR0",
      },
    ],
  },
] as const;
