import { searchMoves, searchScore } from '@/helpers/game';

function finish<T>(search: Generator<void, T>): T {
    let result = search.next();

    while (!result.done) result = search.next();

    return result.value;
}

export function negamax(...args: Parameters<typeof searchScore>) {
    return finish(searchScore(...args));
}

export function findBestMoveForPlayer(...args: Parameters<typeof searchMoves>) {
    return finish(searchMoves(...args));
}
