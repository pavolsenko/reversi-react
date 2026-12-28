import { RoomCommand } from '@/constants/wifi';
import { resize } from '@/helpers/editor';
import { roomKey } from '@/helpers/roomKey';

it('authenticates messages and rejects replay across connections', async () => {
    const key = await roomKey({ board: resize(4, 4) }, '10.0.0.1');
    const peer = await roomKey({ code: key.code }, '');
    const host = key.channel();
    const guest = peer.channel();
    host.greet(guest.local);
    guest.greet(host.local);
    const frame = await guest.seal('join');
    await expect(guest.open(frame)).rejects.toThrow();
    expect(await host.open(frame)).toBe('join');
    await expect(host.open(frame)).rejects.toThrow();
    const next = key.channel();
    next.greet(guest.local);
    await expect(next.open(frame)).rejects.toThrow();
});

it('rejects a modified packet even if its framing remains valid', async () => {
    const key = await roomKey({ board: resize(4, 4) }, '10.0.0.1');
    const host = key.channel();
    const guest = (await roomKey({ code: key.code }, '')).channel();
    host.greet(guest.local);
    guest.greet(host.local);
    const frame = await guest.seal('join');
    const changed =
        frame.slice(0, 16) + (frame[16] === 'A' ? 'B' : 'A') + frame.slice(17);
    await expect(host.open(changed)).rejects.toThrow();
});

it('requires valid endpoints and a completed channel setup before use', async () => {
    const board = resize(4, 4);
    const address = '10.0.0.1';
    await expect(roomKey({ code: 'invalid' }, address)).rejects.toThrow();
    await expect(roomKey({ board }, '127.0.0.1')).rejects.toThrow();
    const key = await roomKey({ board }, address);
    const host = key.channel();
    const guest = (
        await roomKey({ code: key.manualCode }, '10.0.0.2')
    ).channel();
    await expect(host.respond('')).rejects.toThrow();
    await expect(guest.respond('')).rejects.toThrow();
    await expect(guest.agree(host.local)).rejects.toThrow();
    expect(() => host.greet(host.local)).toThrow();
    expect(() => host.greet('')).toThrow();
    await expect(host.seal(RoomCommand.JOIN)).rejects.toThrow();
    host.greet(guest.local);
    expect(() => host.greet(guest.local)).toThrow();
    const frame = await host.seal(RoomCommand.PING);
    await expect(guest.seal(RoomCommand.JOIN)).rejects.toThrow();
    await expect(guest.open(frame)).rejects.toThrow();
    for (const invalid of ['', frame + 'A', '!' + frame.slice(1)]) {
        await expect(host.open(invalid)).rejects.toThrow();
    }
});
