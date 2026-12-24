import { findBestMoveForPlayer } from '@/helpers/game';
import { BLACK, Board, Difficulty } from '@/interfaces/game';

onmessage = ({ data }: MessageEvent<Board>) => {
    postMessage(findBestMoveForPlayer(data, BLACK, Difficulty.HARD));
};
