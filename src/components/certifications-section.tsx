import BlurFade from "@/components/magicui/blur-fade";
import { HackathonCard } from "@/components/hackathon-card";
import { LoadMoreList } from "@/components/load-more-list";
import type { Certification } from "@/data/portfolio";

const BLUR_FADE_DELAY = 0.04;
const PAGE_SIZE = 5;

export function CertificationsSection({ items }: { items: Certification[] }) {
  return (
    <BlurFade delay={BLUR_FADE_DELAY * 14}>
      <LoadMoreList pageSize={PAGE_SIZE}>
        {items.map((project) => (
          <HackathonCard
            key={project.title + project.dates}
            title={project.title}
            description={project.description}
            location={project.location}
            dates={project.dates}
            image={project.image}
            links={
              project.certificate
                ? [{ title: "View Certificate", href: project.certificate }]
                : []
            }
          />
        ))}
      </LoadMoreList>
    </BlurFade>
  );
}
