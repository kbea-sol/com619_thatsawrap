const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './tests',
    reporter: [['html', { open: 'never' }]],
<<<<<<< HEAD
=======
    workers: 1,
    fullyParallel: false,
>>>>>>> 052eb12cc6fd67ea9b3eb6e8c0cf59804bfaba12

    use: {
        baseURL: process.env.BASE_URL ?? 'http://localhost:8002',

        trace: 'retain-on-failure',
        //screenshot: 'only-on-failure',
        //video: 'retain-on-failure'
    }
});