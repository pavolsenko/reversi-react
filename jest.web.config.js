module.exports = {
    preset: 'jest-expo/web',
    coverageDirectory: '<rootDir>/.coverage',
    setupFilesAfterEnv: ['<rootDir>/jest.web.setup.js'],
    testMatch: ['**/*.test.web.tsx'],
    moduleNameMapper: {
        '^react-native$': 'react-native-web',
        '^@/(.*)$': '<rootDir>/src/$1',
    },
    globals: { IS_REACT_ACT_ENVIRONMENT: true },
};
