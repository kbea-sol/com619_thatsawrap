const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './tests/active_tests',
    reporter: [['html', { open: 'never' }]],
    workers: 1,
    fullyParallel: false,

    use: {
        baseURL: process.env.BASE_URL ?? 'http://localhost:8002',

        trace: 'retain-on-failure',
        //screenshot: 'only-on-failure',
        //video: 'retain-on-failure'
    }
});