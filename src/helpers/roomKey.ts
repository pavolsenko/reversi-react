import {
    AESEncryptionKey,
    AESKeySize,
    AESSealedData,
    aesDecryptAsync,
    aesEncryptAsync,
    getRandomBytesAsync,
    randomUUID,
} from 'expo-crypto';

import { WifiLimits, PeerRole } from '@/constants/wifi';
import { pairing } from '@/helpers/pairing';
import {
    Room,
    roomAddress,
    localHost,
    isShortCode,
    shortCode,
    hostCodeLength,
    roomCodeLength,
} from '@/helpers/room';

const protocolVersion = 'reversi-v1';

const keyEncoding = 'base64';

export async function roomKey(room: Room, address: string) {
    const hosting = 'board' in room;
    if (!hosting && isShortCode(room.code)) {
        return {
            code: room.code,
            manualCode: room.code,
            host: localHost(address, room.code),
            manual: true,
            channel: () => createChannel(false),
        };
    }
    const parsed = hosting ? null : roomAddress(room.code);
    if (!hosting && !parsed) {
        throw new Error();
    }
    const key = parsed
        ? await AESEncryptionKey.import(
              parsed.secret.replaceAll('-', '+').replaceAll('_', '/') + '==',
              keyEncoding,
          )
        : await AESEncryptionKey.generate(AESKeySize.AES128);
    const secret = (await key.encoded(keyEncoding))
        .replace(/==$/, '')
        .replaceAll('+', '-')
        .replaceAll('/', '_');
    const code = hosting ? address + '-' + secret : room.code;
    const endpoint = roomAddress(code);
    if (!endpoint || endpoint.secret !== secret) {
        throw new Error();
    }

    return {
        code,
        host: endpoint.host,
        manualCode: hosting
            ? shortCode(
                  address,
                  await getRandomBytesAsync(roomCodeLength - hostCodeLength),
              )
            : '',
        manual: false,
        channel: () => createChannel(hosting, key),
    };
}

function createChannel(hosting: boolean, key?: AESEncryptionKey) {
    let exchange: Awaited<ReturnType<typeof pairing>> | undefined;
    let commitment: string | undefined;
    const local = randomUUID();
    let remote = '';
    let sent = 0;
    let received = 0;

    async function offer() {
        exchange = await pairing();
        return exchange.commitment;
    }

    async function respond(value: string) {
        if (!hosting || !/^[a-f0-9]{128}$/.test(value)) {
            throw new Error();
        }
        commitment = value;
        exchange = await pairing();
        return exchange.publicKey;
    }

    async function agree(value: string) {
        if (!exchange) {
            throw new Error();
        }
        const result = await exchange.agree(value, commitment);
        key = result.key;
        return { digits: result.digits, publicKey: exchange.publicKey };
    }

    function greet(value: string) {
        if (
            remote ||
            value === local ||
            !/^([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/i.test(
                value,
            )
        ) {
            throw new Error();
        }
        remote = value;
    }

    function context(outgoing: boolean) {
        if (!remote) {
            throw new Error();
        }
        const sender = outgoing === hosting ? PeerRole.HOST : PeerRole.GUEST;
        const ids = hosting ? [local, remote] : [remote, local];
        const sequence = outgoing ? sent++ : received++;
        return new TextEncoder().encode(
            [protocolVersion, ...ids, sender, sequence].join(':'),
        );
    }

    async function seal(message: string) {
        if (!key) {
            throw new Error();
        }
        const sealed = await aesEncryptAsync(
            new TextEncoder().encode(message),
            key,
            { additionalData: context(true) },
        );
        return sealed.combined(keyEncoding);
    }

    async function open(frame: string) {
        if (
            frame.length < WifiLimits.minimumFrameLength ||
            frame.length % WifiLimits.base64BlockLength !== 0 ||
            !/^[a-zA-Z0-9+/]+={0,2}$/.test(frame)
        ) {
            throw new Error();
        }
        if (!key) {
            throw new Error();
        }
        const data = AESSealedData.fromCombined(frame);
        const bytes = await aesDecryptAsync(data, key, {
            additionalData: context(false),
        });
        return String.fromCharCode(...bytes);
    }

    return { local, greet, seal, open, offer, respond, agree };
}

export type RoomKey = Awaited<ReturnType<typeof roomKey>>;
