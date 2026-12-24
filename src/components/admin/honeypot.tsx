import { forwardRef } from "react";

/**
 * A field that people cannot see or reach, but that bots fill in. Moved off the
 * screen instead of hidden, because bots skip hidden fields. The name matches
 * nothing that browsers or password managers fill in on their own.
 */
export const Honeypot = forwardRef<HTMLInputElement>(function Honeypot(_props, ref) {
  return (
    <div aria-hidden="true" className="absolute left-[-9999px] top-0">
      <label>
        Jangan diisi
        <input
          ref={ref}
          type="text"
          name="extra_note"
          tabIndex={-1}
          autoComplete="off"
          data-1p-ignore
          data-lpignore="true"
        />
      </label>
    </div>
  );
});
