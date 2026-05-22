export default {
  setupFiles: ["<rootDir>/jest.setup.js"],
  testEnvironment: "jsdom",
  testMatch: ["<rootDir>/src/**/*.test.js"],
  testPathIgnorePatterns: ["<rootDir>/e2e/"],
  transform: {
    '^.+\\.mate$': '@getmate/jest-transformer'
  },
  extensionsToTreatAsEsm: ['.mate'],
  moduleFileExtensions: ['js', 'mate'],
  setupFilesAfterEnv: [
    "@testing-library/jest-dom"
  ]
};
