export default {
  setupFiles: ["<rootDir>/jest.setup.js"],
  testEnvironment: "jsdom",
  transform: {
    '^.+\\.mate$': '@getmate/jest-transformer'
  },
  extensionsToTreatAsEsm: ['.mate'],
  moduleFileExtensions: ['js', 'mate'],
  setupFilesAfterEnv: [
    "@testing-library/jest-dom"
  ]
};
