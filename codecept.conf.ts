export const config: CodeceptJS.MainConfig = {
  tests: './tests/e2e/**/*_test.ts',
  output: './tests/output',
  helpers: {
    REST: {
      endpoint: process.env.E2E_BASE_URL || 'http://localhost:3000',
      defaultHeaders: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    },
    JSONResponse: {}
  },
  include: {
    I: './steps_file.ts'
  },
  noGlobals: true,
  plugins: {},
  name: 'RENTALMANAGEMENT-KCPM',
  require: ['tsx/esm']
}