import { BoardId, boardIds, collections } from '@/constants/boards';
import { randomIndex } from '@/helpers/board';
import { Career, readCareer } from '@/helpers/statistics';
import type { Statistics } from '@/helpers/session';
import { Difficulty } from '@/interfaces/game';

export type BoardFilter =
    'all' | 'favorites' | 'recent' | keyof typeof collections;

export interface Collection {
    career: Career;
    favorites: BoardId[];
    recent: BoardId[];
    records: Partial<Record<BoardId, Statistics & { medal?: Difficulty }>>;
}

export function readCollection(raw?: Partial<Collection> | null): Collection {
    function ids(list?: BoardId[]) {
        return Array.isArray(list)
            ? Array.from(new Set(list.filter((id) => boardIds.includes(id))))
            : [];
    }

    const records: Collection['records'] = {};

    for (const id of boardIds) {
        const record = raw?.records?.[id];

        if (
            !record ||
            ![record.wins, record.losses, record.draws].every(
                (n) => Number.isSafeInteger(n) && n >= 0,
            )
        )
            continue;

        const { wins, losses, draws, medal } = record;
        records[id] = { wins, losses, draws };
        if (
            wins &&
            medal !== undefined &&
            [Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD].includes(
                medal,
            )
        )
            records[id].medal = medal;
    }

    return {
        career: readCareer(raw?.career),
        favorites: ids(raw?.favorites),
        recent: ids(raw?.recent).slice(0, 8),
        records,
    };
}

export function visibleBoards(collection: Collection, filter: BoardFilter) {
    const { favorites, recent } = collection;

    if (filter === 'recent') return recent;
    if (filter === 'favorites') return favorites;

    const ids: readonly BoardId[] =
        filter === 'all' ? boardIds : collections[filter];

    return [...ids].sort(
        (a, b) => Number(favorites.includes(b)) - Number(favorites.includes(a)),
    );
}

export function toggleFavorite(
    collection: Collection,
    id: BoardId,
): Collection {
    const favorites = collection.favorites;

    return {
        ...collection,
        favorites: favorites.includes(id)
            ? favorites.filter((item) => item !== id)
            : [...favorites, id],
    };
}

export function visitBoard(collection: Collection, id: BoardId): Collection {
    return {
        ...collection,
        recent: [id, ...collection.recent.filter((item) => item !== id)].slice(
            0,
            8,
        ),
    };
}

export function randomBoard(collection: Collection) {
    const candidates = boardIds.filter((id) => id !== collection.recent[0]);
    const unplayed = candidates.filter(
        (id) => !collection.records[id] && !collection.recent.includes(id),
    );
    const pool = unplayed.length && Math.random() < 0.5 ? unplayed : candidates;

    return pool[randomIndex(pool)];
}
