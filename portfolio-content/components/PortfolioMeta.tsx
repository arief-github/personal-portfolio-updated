import { joinSegments, pathToRoot, slugifyFilePath, FilePath } from "../util/path"
import { QuartzPluginData } from "../plugins/vfile"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

/** Urutan halaman folder mengikuti property `order`, lalu judul. */
export function byOrder(a: QuartzPluginData, b: QuartzPluginData): number {
  const order = (page: QuartzPluginData) => Number(page.frontmatter?.order ?? Infinity)
  const [x, y] = [order(a), order(b)]
  if (x !== y) return x < y ? -1 : 1
  return (a.frontmatter?.title ?? "").localeCompare(b.frontmatter?.title ?? "")
}

/** Menampilkan property catatan portfolio (peran, periode, tautan) di atas isi halaman. */
const PortfolioMeta: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const fm = (fileData.frontmatter ?? {}) as Record<string, unknown>
  const text = (key: string) => (fm[key] ? String(fm[key]) : "")
  const list = (key: string) => (Array.isArray(fm[key]) ? (fm[key] as unknown[]).map(String) : [])

  const period = text("dates") || [text("start"), text("end")].filter(Boolean).join(" - ")
  const subtitle = [text("role") || text("degree"), period, text("location")].filter(Boolean)
  const picture = text("avatar") || text("logo") || text("image")
  const src = /^https?:/.test(picture)
    ? picture
    : joinSegments(pathToRoot(fileData.slug!), slugifyFilePath(picture as FilePath))
  const chips = [...list("technologies"), ...list("skills")]
  const links = [
    ["Website", text("website")],
    ["Source", text("source")],
    ["Sertifikat", text("certificate")],
    ["GitHub", text("github")],
    ["LinkedIn", text("linkedin")],
  ].filter(([, href]) => href)

  if (!subtitle.length && !picture && !chips.length && !links.length) return null

  return (
    <div class="portfolio-meta">
      {picture && <img src={src} alt="" class={text("image") && !text("certificate") ? "wide" : ""} />}
      {subtitle.length > 0 && <p>{subtitle.join(" · ")}</p>}
      {chips.length > 0 && (
        <ul>
          {chips.map((chip) => (
            <li>{chip}</li>
          ))}
        </ul>
      )}
      {links.length > 0 && (
        <p class="links">
          {links.map(([label, href]) => (
            <a href={href}>{label}</a>
          ))}
        </p>
      )}
    </div>
  )
}

PortfolioMeta.css = `
.portfolio-meta { margin: 1rem 0; }
.portfolio-meta img { width: 72px; height: 72px; object-fit: contain; border-radius: 8px; margin: 0; }
.portfolio-meta img.wide { width: 100%; height: auto; }
.portfolio-meta p { margin: 0.5rem 0; color: var(--gray); }
.portfolio-meta ul { display: flex; flex-wrap: wrap; gap: 0.4rem; list-style: none; padding: 0; margin: 0.5rem 0; }
.portfolio-meta li { background: var(--highlight); border-radius: 8px; padding: 0.1rem 0.5rem; font-size: 0.85rem; }
.portfolio-meta .links { display: flex; gap: 1rem; }
`

export default (() => PortfolioMeta) satisfies QuartzComponentConstructor
