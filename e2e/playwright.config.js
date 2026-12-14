const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './tests',
    reporter: [['html', { open: 'never' }]],
    workers: 1,
    fullyParallel: false,

    use: {
        browserName: 'chromium',

        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',

        baseURL: process.env.BASE_URL ?? 'http://localhost:8002',

        trace: 'retain-on-failure',
        //screenshot: 'only-on-failure',
        //video: 'retain-on-failure'
    }
});