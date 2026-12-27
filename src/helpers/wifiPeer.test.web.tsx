import { resize } from '@/helpers/editor';
import { roomKey } from '@/helpers/roomKey';
import { wifiPeer } from '@/helpers/wifiPeer';

const net = jest.requireActual('node:net');

it('releases the seat when a partial greeting never completes', async () => {
    const key = await roomKey({ board: resize(4, 4) }, '10.0.0.1');
    const socket = new net.Socket();
    const lost = jest.fn();
    jest.useFakeTimers();
    try {
        wifiPeer(socket, key, false, jest.fn(), lost);
        jest.advanceTimersByTime(9000);
        socket.emit('data', 'partial');
        jest.advanceTimersByTime(1000);
        expect(socket.destroyed).toBe(true);
        expect(lost).toHaveBeenCalledTimes(1);
    } finally {
        socket.destroy();
        jest.useRealTimers();
    }
});
