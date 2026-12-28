import { WifiLimits } from '@/constants/wifi';
import { startGame } from '@/helpers/session';
import { Difficulty } from '@/interfaces/game';
import { resize } from '@/helpers/editor';
import {
    lineReader,
    localHost,
    shortCode,
    isShortCode,
    roomInvite,
    scanInvite,
    replay,
    roomAddress,
    snapshot,
    startRoom,
} from '@/helpers/room';

it('resolves five letters on the same local address prefix and scans only room invites', () => {
    for (let i = 0; i < 256; i++) {
        const host = '192.168.1.' + i;
        const code = shortCode(host, new Uint8Array([0, 1, 255]));
        expect(code).toHaveLength(5);
        expect(code.endsWith('ABT')).toBe(true);
        expect(localHost('192.168.1.' + ((i + 1) % 256), code)).toBe(host);
    }
    expect(isShortCode('IOABC')).toBe(false);
    expect(() => localHost('8.8.8.8', 'ABCDK')).toThrow();
    expect(() => localHost('10.0.0.1', 'ABCDK')).toThrow();
    const code = '10.1.1.1-ABCDEFGHIJKLMNOPQRSTUQ';
    expect(scanInvite(roomInvite(code))).toBe(code);
    expect(scanInvite(roomInvite('AB'))).toBeNull();
    expect(scanInvite('https://example.com')).toBeNull();
});

it('accepts private IPv4 room codes only', () => {
    expect(roomAddress('172.16.0.1-ABCDEFGHIJKLMNOPQRSTUQ')).toEqual({
        host: '172.16.0.1',
        secret: 'ABCDEFGHIJKLMNOPQRSTUQ',
    });
    for (const code of [
        '172.32.0.1-ABCDEFGHIJKLMNOPQRSTUQ',
        'localhost-ABCDEFGHIJKLMNOPQRSTUQ',
        '10.0.0.256-ABCDEFGHIJKLMNOPQRSTUQ',
        '192.168.01.2-ABCDEFGHIJKLMNOPQRSTUQ',
        '10.0.0.1-123',
        '8.8.8.8-ABCDEFGHIJKLMNOPQRSTUQ',
    ]) {
        expect(roomAddress(code)).toBeNull();
    }
});

it('frames fragmented and coalesced packets and limits incomplete lines', () => {
    const receive = jest.fn();
    const read = lineReader(receive);
    read('jo');
    read('in\nping\nmo');
    read('ve 0 2 4\n');
    expect(receive.mock.calls).toEqual([['join'], ['ping'], ['move 0 2 4']]);
    expect(() => read('a'.repeat(897))).toThrow();
});

it('rejects invalid boards and illegal history when joining', () => {
    expect(() => replay('board invalid ')).toThrow();
    const initial = snapshot(startRoom(resize(8, 8)));
    expect(() => replay(initial + 'ff')).toThrow();
    expect(() => replay(initial + '2424')).toThrow();
});

it('rejects invalid addresses, non-room snapshots and oversized messages', () => {
    expect(() => localHost('localhost', 'ABCDK')).toThrow();
    expect(() => snapshot(startGame(Difficulty.EASY))).toThrow();
    const receive = jest.fn();
    expect(() =>
        lineReader(receive)('x'.repeat(WifiLimits.maxChunkLength + 1)),
    ).toThrow();
    expect(() =>
        lineReader(receive)('x'.repeat(WifiLimits.maxLineLength + 1) + '\n'),
    ).toThrow();
    expect(receive).not.toHaveBeenCalled();
});
