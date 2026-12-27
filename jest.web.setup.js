process.env.NODE_ENV = 'development';

global.ResizeObserver = jest.fn(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
}));

globalThis.ArrayBuffer = jest
    .requireActual('node:buffer')
    .Buffer.alloc(1).buffer.constructor;
Object.defineProperty(globalThis, 'crypto', {
    value: jest.requireActual('node:crypto').webcrypto,
    configurable: true,
});
globalThis.TextEncoder = jest.requireActual('node:util').TextEncoder;
