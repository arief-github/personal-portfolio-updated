import BlurFade from "@/components/magicui/blur-fade";
import BlurFadeText from "@/components/magicui/blur-fade-text";
import { ProjectCard } from "@/components/project-card";
import { ResumeCard } from "@/components/resume-card";
import { Badge } from "@/components/ui/badge";
import { getPortfolio } from "@/data/portfolio";
import { MasonryGallery } from "@/components/masonry-gallery";
import dynamic from "next/dynamic";
import Image from "next/image";

// Below the fold and interactive (pagination state), so it is split out of the
// initial page bundle.
const CertificationsSection = dynamic(() =>
  import("@/components/certifications-section").then(
    (mod) => mod.CertificationsSection
  )
);

const BLUR_FADE_DELAY = 0.04;

export default async function Page() {
  const { profile, work, education, projects, certifications, gallery } =
    await getPortfolio();

  return (
    <main className="flex flex-col min-h-[100dvh] space-y-10">
      <section id="hero">
        <div className="mx-auto w-full max-w-2xl space-y-8">
          <div className="gap-2 flex justify-between">
            <div className="flex-col flex flex-1 space-y-1.5">
              <BlurFadeText
                delay={BLUR_FADE_DELAY}
                className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none"
                yOffset={8}
                text={`Hi, I'm ${profile.name.split(" ")[0]} 👋`}
              />
              <BlurFadeText
                className="max-w-[600px] md:text-xl"
                delay={BLUR_FADE_DELAY}
                text={profile.description}
              />
            </div>
            <BlurFade delay={BLUR_FADE_DELAY}>
              {/* The only priority image on the page: it is above the fold and
                  the sole LCP image candidate. */}
              <Image
                src={profile.avatar}
                alt={profile.name}
                width={112}
                height={112}
                priority
                className="size-28 rounded-full border object-cover"
              />
            </BlurFade>
          </div>
        </div>
      </section>
      <section id="about">
        <BlurFade delay={BLUR_FADE_DELAY * 3}>
          <h2 className="text-xl font-bold">About</h2>
        </BlurFade>
        <BlurFade delay={BLUR_FADE_DELAY * 4}>
          <p className="prose max-w-full text-pretty font-sans text-sm text-muted-foreground dark:prose-invert">
            {profile.summary}
          </p>
        </BlurFade>
        <div className="mt-6">
          <BlurFade delay={BLUR_FADE_DELAY * 5}>
            <MasonryGallery items={gallery} />
          </BlurFade>
        </div>
      </section>
      <section id="work">
        <div className="flex min-h-0 flex-col gap-y-3">
          <BlurFade delay={BLUR_FADE_DELAY * 5}>
            <h2 className="text-xl font-bold">Work Experience</h2>
          </BlurFade>
          <BlurFade
            className="flex min-h-0 flex-col gap-y-3"
            delay={BLUR_FADE_DELAY * 6}
          >
            {work.map((job) => (
              <ResumeCard
                key={`${job.company}-${job.start}`}
                logoUrl={job.logo}
                altText={job.company}
                title={job.company}
                subtitle={job.role}
                href={job.website}
                period={`${job.start} - ${job.end || "Present"}`}
                description={job.description}
              />
            ))}
          </BlurFade>
        </div>
      </section>
      <section id="education">
        <div className="flex min-h-0 flex-col gap-y-3">
          <BlurFade delay={BLUR_FADE_DELAY * 7}>
            <h2 className="text-xl font-bold">Education</h2>
          </BlurFade>
          <BlurFade
            className="flex min-h-0 flex-col gap-y-3"
            delay={BLUR_FADE_DELAY * 8}
          >
            {education.map((item) => (
              <ResumeCard
                key={`${item.school}-${item.start}`}
                href={item.website}
                logoUrl={item.logo}
                altText={item.school}
                title={item.school}
                subtitle={item.degree}
                period={`${item.start} - ${item.end || "Present"}`}
              />
            ))}
          </BlurFade>
        </div>
      </section>
      <section id="skills">
        <div className="flex min-h-0 flex-col gap-y-3">
          <BlurFade delay={BLUR_FADE_DELAY * 9}>
            <h2 className="text-xl font-bold">Skills</h2>
          </BlurFade>
          <BlurFade
            className="flex flex-wrap gap-1"
            delay={BLUR_FADE_DELAY * 10}
          >
            {profile.skills.map((skill) => (
              <Badge key={skill}>{skill}</Badge>
            ))}
          </BlurFade>
        </div>
      </section>
      <section id="projects">
        <div className="space-y-12 w-full py-12">
          <BlurFade delay={BLUR_FADE_DELAY * 11}>
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-foreground text-background px-3 py-1 text-sm">
                  My Projects
                </div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
                  Check out my latest work
                </h2>
                <p className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  I&apos;ve worked on a variety of projects, from simple
                  websites to complex web applications. Here are a few of my
                  favorites.
                </p>
              </div>
            </div>
          </BlurFade>
          <BlurFade
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 max-w-[800px] mx-auto"
            delay={BLUR_FADE_DELAY * 12}
          >
            {projects.map((project) => (
              <ProjectCard
                key={project.title}
                href={project.website}
                title={project.title}
                description={project.description}
                dates={project.dates}
                tags={project.technologies}
                image={project.image}
                video={project.video}
                poster={project.poster}
                links={[
                  { type: "Website", href: project.website, icon: "globe" as const },
                  { type: "Source", href: project.source, icon: "github" as const },
                ].filter((link) => link.href)}
              />
            ))}
          </BlurFade>
        </div>
      </section>
      <section id="hackathons">
        <div className="space-y-12 w-full py-12">
          <BlurFade delay={BLUR_FADE_DELAY * 13}>
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-foreground text-background px-3 py-1 text-sm">
                  Certifications
                </div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
                  I like building things
                </h2>
                <p className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  During my time in university, I attended{" "}
                  {certifications.length}+ hackathons. People from around
                  the country would come together and build incredible things in
                  2-3 days. It was eye-opening to see the endless possibilities
                  brought to life by a group of motivated and passionate
                  individuals.
                </p>
              </div>
            </div>
          </BlurFade>
          <CertificationsSection items={certifications} />
        </div>
      </section>
      <section id="contact">
        <div className="grid items-center justify-center gap-4 px-4 text-center md:px-6 w-full py-12">
          <BlurFade delay={BLUR_FADE_DELAY * 16}>
            <div className="space-y-3">
              <div className="inline-block rounded-lg bg-foreground text-background px-3 py-1 text-sm">
                Contact
              </div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
                Get in Touch
              </h2>
            </div>
          </BlurFade>
        </div>
      </section>
    </main>
  );
}
