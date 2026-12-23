export default {
    resetMocks: true,
    transform: { "\\.ts$": "@swc/jest" },
    moduleNameMapper: { "^(\\..*)\\.js$": "$1" },
};