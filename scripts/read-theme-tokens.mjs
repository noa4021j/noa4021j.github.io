import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const css = readFileSync(require.resolve("@noa4021j/design-system/tokens.css"), "utf8");

/** @param {"light" | "dark"} theme */
export function readThemeTokens(theme) {
  const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const block = blocks.find(([, selector]) => selector.includes(`[data-theme="${theme}"]`));
  if (!block) throw new Error(`Design system theme not found: ${theme}`);
  const values = Object.fromEntries([...block[2].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)]
    .map(([, key, value]) => [key, value.trim()]));
  return {
    /** @param {string} name */
    color(name) {
      const value = values[name];
      if (!value || !/^#[0-9a-f]{6}$/i.test(value))
        throw new Error(`Expected a literal color token --${name} in ${theme}`);
      return value;
    },
  };
}
