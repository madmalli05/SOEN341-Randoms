module.exports = {
  preset: "ts-jest/presets/default-esm",
  testEnvironment: "node",
  roots: ["<rootDir>/test"],
  setupFiles: ["<rootDir>/test/env.ts"],
  setupFilesAfterEnv: ["<rootDir>/test/setup.ts"],
  extensionsToTreatAsEsm: [".ts"],
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
    // US-13: run the real PDF parser in a child process; see test/support/unpdf-subprocess.cjs.
    "^unpdf$": "<rootDir>/test/support/unpdf-subprocess.cjs"
  },
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { useESM: true, tsconfig: { module: "ESNext", moduleResolution: "Bundler" } }]
  }
};
