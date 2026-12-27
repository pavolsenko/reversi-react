import { resize } from '@/helpers/editor';
import {
    lineReader,
    replay,
    roomAddress,
    snapshot,
    startRoom,
} from '@/helpers/room';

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
    ])
        expect(roomAddress(code)).toBeNull();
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
