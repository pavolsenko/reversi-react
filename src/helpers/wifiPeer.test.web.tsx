import { MS_PER_SECOND } from '@/constants/platform';
import { RoomCommand, SocketEvent, WifiLimits } from '@/constants/wifi';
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

function connection(verify?: (digits: string) => void, manual = false) {
    const socket = new net.Socket();
    const write = jest.fn();
    socket.write = write;
    const disconnect = jest.fn();
    const receive = jest.fn();
    const channel = {
        local: 'local',
        greet: jest.fn(),
        open: jest.fn().mockResolvedValue(RoomCommand.PING),
        seal: jest.fn().mockResolvedValue('frame'),
        agree: jest.fn().mockResolvedValue({ digits: '123456' }),
        respond: jest.fn(),
        offer: jest.fn(),
    };
    const key = {
        manual,
        channel: () => channel,
        manualCode: 'ABCDE',
        host: '10.0.0.1',
        code: 'test',
    };
    const peer = wifiPeer(socket, key, !manual, receive, disconnect, verify);
    const read = (value: string) => socket.emit(SocketEvent.DATA, value + '\n');
    return { socket, disconnect, receive, peer, read, channel, write };
}

async function flush() {
    await new Promise((resolve) => setTimeout(resolve, 0));
}

it('limits queued work before dispatch and drops data after close', async () => {
    const { read, disconnect, channel } = connection();
    read(
        Array(WifiLimits.pendingTasks + 2)
            .fill('pending')
            .join('\n'),
    );
    read('late');
    await flush();
    expect(channel.greet).not.toHaveBeenCalled();
    expect(disconnect).toHaveBeenCalledTimes(1);
});

it('resets the message counter each second and closes on excessive traffic', async () => {
    const clock = jest.spyOn(performance, 'now').mockReturnValue(0);
    try {
        const { read, disconnect, peer } = connection();
        read('hello');
        await flush();
        clock.mockReturnValue(MS_PER_SECOND);
        for (let count = 0; count < WifiLimits.messagesPerSecond; count++) {
            read('ping');
            await flush();
        }
        expect(disconnect).not.toHaveBeenCalled();
        read('extra');
        expect(disconnect).toHaveBeenCalledTimes(1);
        peer.close();
    } finally {
        clock.mockRestore();
    }
});

it('requires a confirmation handler for manual rooms', async () => {
    const { read, disconnect } = connection(undefined, true);
    read('hello');
    read('offer');
    await flush();
    expect(disconnect).toHaveBeenCalledTimes(1);
});

it('disconnects when the greeting cannot be written', async () => {
    const { write, disconnect } = connection();
    write.mockImplementationOnce(() => {
        throw new Error('closed');
    });
    await flush();
    expect(disconnect).toHaveBeenCalledTimes(1);
});

it.each(['seal', 'open', 'offer', 'respond', 'agree'] as const)(
    'does not deliver results after close during %s',
    async (operation) => {
        const verify = jest.fn();
        const { read, peer, channel, write, receive, disconnect } = connection(
            verify,
            operation === 'offer' || operation === 'agree',
        );
        await flush();
        channel[operation].mockImplementationOnce(async () => {
            peer.close();
            return 'late';
        });
        if (operation === 'agree' || operation === 'open') {
            read('hello');
            await flush();
        }
        write.mockClear();
        if (operation === 'seal') {
            peer.send(RoomCommand.PING);
        } else {
            read(operation === 'respond' ? 'hello request ABCDE' : 'hello');
        }
        await flush();
        expect(disconnect).toHaveBeenCalledTimes(1);
        expect(write).not.toHaveBeenCalled();
        expect(receive).not.toHaveBeenCalled();
        expect(verify).not.toHaveBeenCalled();
    },
);
