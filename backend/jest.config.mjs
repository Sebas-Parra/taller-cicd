export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testRegex: '.*\\.spec\\.ts$',
  extensionsToTreatAsEsm: ['.ts'],
  // Las importaciones relativas terminan en .js (ESM); Jest debe resolverlas al .ts.
  moduleNameMapper: { '^(\\.{1,2}/.*)\\.js$': '$1' },
  // Con isolatedModules desactivado, los decoradores no generan ramas artificiales.
  transform: { '^.+\\.ts$': ['ts-jest', { useESM: true, tsconfig: { isolatedModules: false } }] },
  // main.ts y app.module.ts solo arrancan la app y la conexión real a PostgreSQL.
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.spec.ts', '!src/main.ts', '!src/app.module.ts'],
  coverageDirectory: 'coverage',
};
