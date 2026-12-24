"use client";

import { useState } from "react";
import BlurFade from "@/components/magicui/blur-fade";
import { HackathonCard } from "@/components/hackathon-card";
import { CERTIFICATIONS } from "@/data/certifications";

const BLUR_FADE_DELAY = 0.04;
const PAGE_SIZE = 5;

export function CertificationsSection() {
  const [page, setPage] = useState<number>(1);

  const visibleData = CERTIFICATIONS.slice(0, page * PAGE_SIZE);

  const handleLoadMore = () => {
    setPage((prev) => prev + 1);
  };

  return (
    <BlurFade delay={BLUR_FADE_DELAY * 14}>
      <ul className="mb-4 ml-4 divide-y divide-dashed border-l">
        {visibleData.map((project) => (
          <HackathonCard
            key={project.title + project.dates}
            title={project.title}
            description={project.description}
            location={project.location}
            dates={project.dates}
            image={project.image}
            links={project.links}
          />
        ))}
      </ul>
      {visibleData.length < CERTIFICATIONS.length && (
        <div className="text-center mt-4">
          <button
            onClick={handleLoadMore}
            className="rounded-xl bg-foreground px-4 py-1 text-background transition"
          >
            Load More
          </button>
        </div>
      )}
    </BlurFade>
  );
}
