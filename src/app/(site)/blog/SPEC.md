**Role & Context:**
Act as an Expert Frontend Engineer specializing in Next.js (App Router), TypeScript, and Tailwind CSS. We are building a high-performance portfolio and blog website. The blog data is entirely file-based (Markdown/MDX files), and we are strictly NOT using a database. All content is pre-rendered or statically generated.

**Task Objective:**
Implement specific features for the "Blog List Page" and the "Blog Detail Page" while adhering to strict performance optimization and clean code conventions.

**1. Blog List Page Requirements:**

- Read and parse all local Markdown files (using `gray-matter` or similar) to extract frontmatter (title, date, tags, etc.) and content.
- **Filters & Sorting:** Implement a UI and logic to filter/sort the blog list:
  - Filter by Tag (multi-select or single-select).
  - Sort alphabetically (A-Z).
  - Sort by Date (Latest/Newest).
- **Search with Highlight:** - Implement a client-side search functionality (e.g., using a lightweight search logic or Fuse.js).
  - When a user types a query, display the matching results.
  - The searched keyword MUST be visually highlighted within the search results using the HTML `<mark>` tag or a specific Tailwind utility class (e.g., `bg-yellow-200 text-black`).

**2. Blog Detail Page Requirements:**

- **Navigation:** Add a "Back" button at the top of the article. Use Next.js `<Link>` or `useRouter().back()` ensuring it properly maintains history or falls back to the `/blog` index.
- **Random Article Suggestions:** At the bottom of the article, fetch the list of all available blog posts, exclude the currently viewed post, and randomly select 3 articles to display as "Suggested Reads".Create 3 or more dummy markdown blog post files to test this feature.

**3. Performance Optimization & Project Conventions:**

- **Client vs. Server Components:** Maximize the use of React Server Components (RSC) to keep the bundle size small. Only use `'use client'` on components that require interactivity (like the Search input, Filters, and Back button).
- **Memoization & State:** Optimize the search and filter state. Debounce the search input to prevent unnecessary re-renders.
- **Data Fetching:** For the random suggestions, ensure the reading of the file system (`fs`) happens on the server side (`generateStaticParams` or inside a Server Component) so the client does not download the entire blog metadata.
- **Typing:** Use strict TypeScript interfaces for the Markdown frontmatter and component props.
- **Modularity:** Extract the Filter, SearchBar, and SuggestionCard into reusable, independent components.

**4. Dynamic Tagging System & Metadata Management:**

- **Data Aggregation & Extraction:** Create a robust utility function to parse all Markdown files and extract an array of unique tags from the frontmatter. Include logic to calculate the frequency/count of each tag (e.g., returning an array of objects: `{ name: 'Next.js', count: 5 }`).
- **Dynamic Routing with SSG:** Implement dynamic routes for individual tags (e.g., `app/blog/tags/[tag]/page.tsx`). You MUST use `generateStaticParams` to statically pre-render a dedicated page for every unique tag during build time. This page should filter and display only the articles associated with that specific tag.
- **Frontmatter Compatibility:** Ensure the parsing logic seamlessly handles array structures in the markdown frontmatter (e.g., `tags: ["frontend", "performance"]`) and standardizes them (e.g., converting to lowercase, handling spaces).
- **UI Components:** - Build a reusable `TagCloud` or `TagList` component to display all available tags along with their post counts.
  - Integrate this component into the "Blog List Page" (as a sidebar or top filter) and create a dedicated `/tags` index page if necessary.

**Output Generation:**
Please provide the necessary code snippets, file structure recommendations (where to put the components vs. pages), and step-by-step implementation logic. Start with the data-fetching utility for the Markdown files.
