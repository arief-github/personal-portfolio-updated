import Image from "next/image";
import { GALLERY } from "@/data/gallery";

// Body is capped at max-w-2xl (672px) minus px-6, so a column is ~200px on
// desktop and ~45vw on mobile. Without this the optimizer ships the widest
// candidate for every `fill` image.
const GALLERY_SIZES = "(min-width: 768px) 208px, 45vw";

export function MasonryGallery() {
  return (
    <div className="w-full">
      <div className="columns-2 gap-4 md:columns-3">
        {GALLERY.map((item) => (
          <article key={item.id} className="mb-4 break-inside-avoid">
            <div className="group overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <div
                className={`relative w-full overflow-hidden ${item.className ?? "aspect-[4/5]"}`}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes={GALLERY_SIZES}
                  loading="lazy"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
