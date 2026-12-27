import { aesDecryptAsync, aesEncryptAsync } from 'expo-crypto';

import { pairing } from '@/helpers/pairing';

it('gives both players matching six-digit codes and interoperable keys', async () => {
    const host = await pairing();
    const guest = await pairing();
    const white = await host.agree(guest.publicKey, guest.commitment);
    const black = await guest.agree(host.publicKey);

    expect(white.digits).toMatch(/^\d{6}$/);
    expect(black.digits).toBe(white.digits);

    const message = new TextEncoder().encode('join');
    const sealed = await aesEncryptAsync(message, black.key);
    const opened = await aesDecryptAsync(sealed, white.key);
    expect(Array.from(opened)).toEqual(Array.from(message));
});

it('rejects a public key that does not match the commitment', async () => {
    const host = await pairing();
    const guest = await pairing();

    await expect(
        host.agree(guest.publicKey, host.commitment),
    ).rejects.toThrow();
});

it('rejects its own public key', async () => {
    const host = await pairing();
    await expect(host.agree(host.publicKey)).rejects.toThrow();
});

it.each(['', 'abc', 'g'.repeat(64), '0'.repeat(64)])(
    'rejects invalid peer key %s',
    async (value) => {
        const host = await pairing();
        await expect(host.agree(value)).rejects.toThrow();
    },
);
