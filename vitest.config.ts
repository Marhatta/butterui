import path from "node:path";
import { defineConfig } from "vitest/config";

// The tests run twice: on React 19 (the repo's version) and on React 18,
// because components promise to work on both. React 18 comes from the small
// package in tests/react-18, and is swapped in here.
const react18 = path.resolve("tests/react-18/node_modules");
const useReact18 = [
  { find: /^react(-dom)?(\/.*)?$/, replacement: `${react18}/react$1$2` },
  // These load React themselves, so they come from tests/react-18 too.
  {
    find: /^(@testing-library\/react|lucide-react)$/,
    replacement: `${react18}/$1`,
  },
];

const shared = {
  environment: "jsdom",
  setupFiles: "./tests/setup.ts",
};

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    projects: [
      { extends: true, test: { ...shared, name: "react-19" } },
      {
        extends: true,
        resolve: { alias: useReact18 },
        test: {
          ...shared,
          name: "react-18",
          // Only component tests. The website itself runs on React 19.
          include: ["components/**/*.test.tsx"],
          // Packages that use React must load the swapped-in copy too.
          server: {
            deps: {
              inline: [/motion/],
            },
          },
        },
      },
    ],
  },
});
