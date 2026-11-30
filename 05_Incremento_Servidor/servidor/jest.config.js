module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/test/dominio'],
  testRegex: '\.spec\.ts$',
  transform: { '^.+\.ts$': ['ts-jest', { tsconfig: 'tsconfig.json' }] },
  setupFiles: ['<rootDir>/test/entorno.ts'],
};
