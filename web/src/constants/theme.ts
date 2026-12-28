export const THEME_KEY = "eternal-mint-theme";

/** Page backgrounds, for the browser's own bars. Same as in `globals.css`. */
export const THEME_COLORS = { light: "#ffffff", dark: "#14161a" } as const;

/** Runs before the first paint, so a dark page never flashes white. */
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}document.documentElement.dataset.theme=t==="light"||t==="dark"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"})()`;
