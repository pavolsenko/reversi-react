import type Tcp from 'react-native-tcp-socket';

import {
    RoomCommand,
    SocketEvent,
    WifiLimits,
    WifiStatus,
} from '@/constants/wifi';
import { resize } from '@/helpers/editor';
import type { RoomKey } from '@/helpers/roomKey';
import { openRoom } from '@/helpers/wifi';
import { wifiPeer } from '@/helpers/wifiPeer';

jest.mock('@/helpers/wifiPeer', () => ({ wifiPeer: jest.fn() }));

const room = { board: resize(6, 6) };

const key = { host: '10.0.0.1', manualCode: 'ABCDK', code: 'test' } as RoomKey;

function setup() {
    const notify = jest.fn();
    const on = jest.fn();
    const listen = jest.fn();
    const server = { listen, on, listening: true, close: jest.fn() };
    const createServer = jest.fn<typeof server, [(socket: unknown) => void]>(
        () => server,
    );
    const peer = { close: jest.fn(), confirm: jest.fn(), send: jest.fn() };
    jest.mocked(wifiPeer).mockReturnValue(peer);
    const host = openRoom(
        { createServer } as unknown as typeof Tcp,
        room,
        key,
        notify,
    );
    const [attach] = createServer.mock.calls[0];
    const socket = { destroy: jest.fn() };
    attach(socket);
    const [, , , receive, disconnect, verify] =
        jest.mocked(wifiPeer).mock.calls[0];
    return {
        notify,
        server,
        host,
        peer,
        attach,
        socket,
        receive,
        disconnect,
        verify,
    };
}

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
});

it('ignores premature actions and handles malformed commands without changing the game', () => {
    const { host, peer, receive, notify, verify } = setup();
    host.move(0, 0, 0);
    host.rematch();
    host.reject();
    verify!('123456');
    host.confirm('000000');
    expect(peer.confirm).not.toHaveBeenCalled();
    expect(peer.send).not.toHaveBeenCalled();
    expect(() => receive(RoomCommand.PING)).toThrow();
    receive(RoomCommand.JOIN);
    host.rematch();
    expect(() => receive(RoomCommand.AGAIN)).toThrow();
    expect(() => receive(RoomCommand.MOVE + ' 0 0 0')).toThrow();
    expect(notify).toHaveBeenCalledTimes(2);
    expect(peer.send).toHaveBeenCalledTimes(1);
    host.close();
});

it('refreshes heartbeat on ping and releases a silent peer', () => {
    const { host, receive, peer } = setup();
    receive(RoomCommand.JOIN);
    jest.advanceTimersByTime(WifiLimits.heartbeatMs);
    expect(peer.send).toHaveBeenLastCalledWith(RoomCommand.PING);
    receive(RoomCommand.PING);
    jest.advanceTimersByTime(WifiLimits.idleTimeoutMs);
    expect(peer.close).not.toHaveBeenCalled();
    jest.advanceTimersByTime(WifiLimits.heartbeatMs);
    expect(peer.close).toHaveBeenCalledTimes(1);
    host.close();
});

it('rejects duplicate seats, allows later attempts and ignores late callbacks after a server error', () => {
    const { server, notify, attach, host, disconnect, socket } = setup();
    attach(socket);
    expect(socket.destroy).toHaveBeenCalledTimes(1);
    disconnect();
    jest.advanceTimersByTime(WifiLimits.attemptWindowMs);
    attach(socket);
    expect(wifiPeer).toHaveBeenCalledTimes(2);
    expect(server.on.mock.calls[0][0]).toBe(SocketEvent.ERROR);
    server.on.mock.calls[0][1]();
    expect(notify).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: WifiStatus.CONNECTION_ERROR }),
    );
    host.close();
    expect(server.close).toHaveBeenCalledTimes(1);
    server.listen.mock.calls[0][1]();
    expect(server.close).toHaveBeenCalledTimes(2);
    attach(socket);
    expect(socket.destroy).toHaveBeenCalledTimes(2);
});

it('propagates native startup failures', () => {
    const failure = new Error('socket unavailable');
    const tcp = {
        createServer: () => {
            throw failure;
        },
    } as unknown as typeof Tcp;
    expect(() => openRoom(tcp, room, key, jest.fn())).toThrow(failure);
});
