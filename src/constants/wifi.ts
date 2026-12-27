export const WifiStatus = {
    WAITING_PEER: 'waitingPeer',
    CONNECTING: 'connecting',
    CONNECTED: 'connected',
    DISCONNECTED: 'disconnected',
    CONNECTION_ERROR: 'connectionError',
    VERIFY_PAIR: 'verifyPair',
} as const;

export type WifiStatusValue = (typeof WifiStatus)[keyof typeof WifiStatus];

export const SocketEvent = {
    ERROR: 'error',
    DATA: 'data',
    CLOSE: 'close',
} as const;

export const PeerStage = {
    HELLO: 'hello',
    PAIR: 'pair',
    PLAY: 'play',
} as const;

export type PeerStageValue = (typeof PeerStage)[keyof typeof PeerStage];

export const RoomCommand = {
    MOVE: 'move',
    BOARD: 'board',
    JOIN: 'join',
    PING: 'ping',
    AGAIN: 'again',
} as const;

export const PeerRole = {
    HOST: 'host',
    GUEST: 'guest',
} as const;

export const WifiLimits = {
    manualGreetingFields: 3,
    minimumFrameLength: 44,
    base64BlockLength: 4,
    connectTimeoutMs: 10000,
    confirmationTimeoutMs: 45000,
    idleTimeoutMs: 20000,
    heartbeatMs: 4000,
    attemptWindowMs: 10000,
    attempts: 8,
    pendingTasks: 12,
    messagesPerSecond: 16,
    maxChunkLength: 4096,
    maxLineLength: 896,
    verificationDigits: 6,
} as const;
