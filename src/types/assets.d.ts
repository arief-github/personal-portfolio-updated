/**
 * Ambient declarations for non-code imports handled by the bundler.
 *
 * Without these, a side-effect import such as `import "./globals.css"` has no
 * type declaration to resolve to. The default `tsc` run stays silent, but any
 * checker that validates side-effect imports (VS Code's bundled TypeScript, or
 * `noUncheckedSideEffectImports`) reports TS2882/TS2307 on it.
 */

declare module "*.css";

declare module "*.module.css" {
  const classes: { readonly [key: string]: string };
  export default classes;
}
