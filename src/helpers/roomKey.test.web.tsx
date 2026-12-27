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
