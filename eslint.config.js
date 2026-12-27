const expo = require('eslint-config-expo/flat');

module.exports = [
    ...expo,
    {
        files: ['jest.web.setup.js'],
        languageOptions: { globals: { jest: 'readonly' } },
    },
    {
        rules: {
            curly: ['error', 'all'],
            'no-implicit-coercion': [
                'error',
                { boolean: true, number: false, string: false },
            ],
        },
    },
];
