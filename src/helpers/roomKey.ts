import {
    AESEncryptionKey,
    AESKeySize,
    AESSealedData,
    aesDecryptAsync,
    aesEncryptAsync,
    randomUUID,
} from 'expo-crypto';

import { Room, roomAddress } from '@/helpers/room';

export async function roomKey(room: Room, address: string) {
    const hosting = 'board' in room;
    const parsed = hosting ? null : roomAddress(room.code);
    if (!hosting && !parsed) throw new Error();
    const key = parsed
        ? await AESEncryptionKey.import(
              parsed.secret.replaceAll('-', '+').replaceAll('_', '/') + '==',
              'base64',
          )
        : await AESEncryptionKey.generate(AESKeySize.AES128);
    const secret = (await key.encoded('base64'))
        .replace(/==$/, '')
        .replaceAll('+', '-')
        .replaceAll('/', '_');
    const code = hosting ? address + '-' + secret : room.code;
    const endpoint = roomAddress(code);
    if (!endpoint || endpoint.secret !== secret) throw new Error();

    function channel() {
        const local = randomUUID();
        let remote = '';
        let sent = 0;
        let received = 0;

        function greet(value: string) {
            if (
                remote ||
                value === local ||
                !/^([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/i.test(
                    value,
                )
            )
                throw new Error();
            remote = value;
        }

        function context(outgoing: boolean) {
            if (!remote) throw new Error();
            const sender = outgoing === hosting ? 'host' : 'guest';
            const ids = hosting ? [local, remote] : [remote, local];
            const sequence = outgoing ? sent++ : received++;
            return new TextEncoder().encode(
                ['reversi-v1', ...ids, sender, sequence].join(':'),
            );
        }

        async function seal(message: string) {
            const sealed = await aesEncryptAsync(
                new TextEncoder().encode(message),
                key,
                { additionalData: context(true) },
            );
            return sealed.combined('base64');
        }

        async function open(frame: string) {
            if (
                frame.length < 44 ||
                frame.length % 4 !== 0 ||
                !/^[a-zA-Z0-9+/]+={0,2}$/.test(frame)
            )
                throw new Error();
            const data = AESSealedData.fromCombined(frame);
            const bytes = await aesDecryptAsync(data, key, {
                additionalData: context(false),
            });
            return String.fromCharCode(...bytes);
        }

        return { local, greet, seal, open };
    }

    return { code, host: endpoint.host, channel };
}

export type RoomKey = Awaited<ReturnType<typeof roomKey>>;
