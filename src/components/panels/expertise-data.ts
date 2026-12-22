/*
 * How each tool in the locales' `expertise.groups` looks. `mark` is a symbol in public/tools.svg
 * (logos from Simple Icons, CC0; ideas without a logo are drawn by hand). "ink" follows the theme.
 * `stack`: what the tool is called in the projects' `stack`, when it has another name there.
 */
export const TOOLS: Record<string, { mark: string; colour: string; stack?: string[] }> = {
  // Everything built with Next.js is built with React.
  React: { mark: "react", colour: "#26b8dc", stack: ["React", "Next.js"] },
  "Next.js": { mark: "nextdotjs", colour: "ink" },
  TypeScript: { mark: "typescript", colour: "#3178c6" },
  "JavaScript (ES6+)": { mark: "javascript", colour: "#f2cf1d", stack: ["JavaScript"] },
  HTML5: { mark: "html5", colour: "#e8562f", stack: ["HTML"] },
  CSS3: { mark: "css", colour: "#8045bd", stack: ["CSS"] },
  "Ant Design": { mark: "antdesign", colour: "#1677ff" },
  "Material UI": { mark: "mui", colour: "#1590ff" },
  Tailwind: { mark: "tailwindcss", colour: "#06b6d4" },
  "SCSS/SASS (BEM)": { mark: "sass", colour: "#d1699c", stack: ["SCSS"] },
  "Styled-components": { mark: "styledcomponents", colour: "#db7093" },
  Figma: { mark: "figma", colour: "#f24e1e" },
  "Micro Frontend": { mark: "parts", colour: "#3f51ff" },
  "Webpack 5 Module Federation": { mark: "webpack", colour: "#4fa8dc" },
  Redux: { mark: "redux", colour: "#8557c9" },
  "Redux Toolkit": { mark: "redux", colour: "#a678e6" },
  "Context API": { mark: "react", colour: "#26b8dc" },
  "REST API": { mark: "braces", colour: "#00b383" },
  Axios: { mark: "axios", colour: "#7a3cf0" },
  "Core Web Vitals": { mark: "gauge", colour: "#00b383" },
  Lighthouse: { mark: "lighthouse", colour: "#f44b21" },
  "SSR / SSG": { mark: "server", colour: "#64727e" },
  ECharts: { mark: "apacheecharts", colour: "#d23a50" },
  i18next: { mark: "i18next", colour: "#26a69a" },
  Git: { mark: "git", colour: "#f05033" },
  GitHub: { mark: "github", colour: "ink" },
  ESLint: { mark: "eslint", colour: "#5a43d6" },
  Jenkins: { mark: "jenkins", colour: "#d24939" },
  "CI/CD": { mark: "loop", colour: "#f0a30a" },
  Cursor: { mark: "cursor", colour: "ink" },
  Gemini: { mark: "googlegemini", colour: "#7f8cf5" },
  Lovable: { mark: "lovable", colour: "#ff5f7a" },
  ChatGPT: { mark: "openai", colour: "#10a37f" },
  "Google Stitch": { mark: "frame", colour: "#4285f4" },
  // Only in projects
  "ASP.Net": { mark: "dotnet", colour: "#7a5cf0" },
  Bootstrap: { mark: "bootstrap", colour: "#8a4dff" },
  jQuery: { mark: "jquery", colour: "#1f8fd6" },
  AngularJS: { mark: "angular", colour: "#e23237" },
  Ophelia: { mark: "parts", colour: "#ff8fc0" },
};
