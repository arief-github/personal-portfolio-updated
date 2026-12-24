const RETRY_DELAYS_MS = [1000, 2000, 4000, 8000];

/**
 * `fetch` that tries again when the server has a passing problem. GitHub Pages
 * sometimes answers 503 for a moment, and one such answer fails a whole build.
 */
export async function fetchWithRetry(url: string, init: RequestInit): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const last = attempt === RETRY_DELAYS_MS.length;
    let problem: unknown;
    try {
      // React answers identical fetches in one render from memory, so a retry
      // would get the same failure back. Requests with a signal are exempt.
      const signal = attempt > 0 ? new AbortController().signal : undefined;
      const response = await fetch(url, { ...init, signal });
      const passing = response.status >= 500 || response.status === 429;
      if (!passing || last) return response;
      problem = response.status;
    } catch (error) {
      if (last) throw error;
      problem = error;
    }
    console.warn(`${url} failed, trying again:`, problem);
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt]));
  }
}
