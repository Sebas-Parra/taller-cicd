export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testRegex: '.*\\.spec\\.ts$',
  moduleFileExtensions: ['js', 'json', 'ts'],
  // Con isolatedModules desactivado, los decoradores no generan ramas artificiales.
  transform: { '^.+\\.ts$': ['ts-jest', { tsconfig: { isolatedModules: false } }] },
  // main.ts y app.module.ts solo arrancan la app y la conexión real a PostgreSQL.
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.spec.ts', '!src/main.ts', '!src/app.module.ts'],
  coverageDirectory: 'coverage',
};
