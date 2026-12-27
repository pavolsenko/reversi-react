import { AESEncryptionKey, getRandomBytesAsync } from 'expo-crypto';
import nacl from 'tweetnacl';

import { WifiLimits } from '@/constants/wifi';

const hexRadix = 16;

const hexDigitsPerByte = 2;

const pairingContext = 'reversi-pair-v1:';

function hex(bytes: Uint8Array) {
    return Array.from(bytes, (b) =>
        b.toString(hexRadix).padStart(hexDigitsPerByte, '0'),
    ).join('');
}

export async function pairing() {
    const pair = nacl.box.keyPair.fromSecretKey(
        await getRandomBytesAsync(nacl.box.secretKeyLength),
    );
    const publicKey = hex(pair.publicKey);
    const commitment = hex(nacl.hash(pair.publicKey));

    async function agree(value: string, expected?: string) {
        if (!/^[a-f0-9]{64}$/.test(value) || value === publicKey) {
            throw new Error();
        }
        const remote = Uint8Array.from(value.match(/../g)!, (part) =>
            parseInt(part, hexRadix),
        );
        if (expected && hex(nacl.hash(remote)) !== expected) {
            throw new Error();
        }
        if (!nacl.scalarMult(pair.secretKey, remote).some(Boolean)) {
            throw new Error();
        }

        const shared = nacl.box.before(remote, pair.secretKey);
        pair.secretKey.fill(0);
        const key = await AESEncryptionKey.import(shared);
        shared.fill(0);
        const transcript = expected ? publicKey + value : value + publicKey;
        const hash = nacl.hash(
            new Uint8Array(
                new TextEncoder().encode(pairingContext + transcript),
            ),
        );
        const digits =
            new DataView(hash.buffer, hash.byteOffset).getUint32(0) %
            10 ** WifiLimits.verificationDigits;
        return {
            key,
            digits: String(digits).padStart(WifiLimits.verificationDigits, '0'),
        };
    }

    return { publicKey, commitment, agree };
}
