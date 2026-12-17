import type { Config } from '@jest/types';

export default async (): Promise<Config.InitialOptions> => {
    return {
        verbose: true,
        modulePathIgnorePatterns: ['<rootDir>/dist/'],
        preset: 'ts-jest',
        testEnvironment: 'node',
        moduleNameMapper: {
            '^@designliquido/portugues-puro-llvm$': '<rootDir>/../portugues-puro-llvm/dist/index',
            '^@designliquido/portugues-puro-llvm/(.*)$': '<rootDir>/../portugues-puro-llvm/dist/$1'
        },
        coverageReporters: ['json-summary', 'lcov', 'text', 'text-summary'],
        coveragePathIgnorePatterns: []
    };
};
