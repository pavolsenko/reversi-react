import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState, useRef } from 'react';
import { AppState } from 'react-native';

import { AppEvent } from '@/constants/platform';
import { dailyCode } from '@/helpers/daily';
import { serializeGame, Session } from '@/helpers/session';

const refreshIntervalMs = 30000;

const key = 'reversi.daily';

export type Progress = Record<string, { finished: boolean; saved?: string }>;

function today() {
    return dailyCode(new Date());
}

export function useDaily() {
    const [code, setCode] = useState(today);
    const [progress, setProgress] = useState<Progress | null>(null);
    const latest = useRef<Progress>({});

    useEffect(() => {
        AsyncStorage.getItem(key)
            .then((raw) => {
                const data = JSON.parse(raw ?? '{}');

                if (data && typeof data === 'object' && !Array.isArray(data)) {
                    latest.current = data;
                }
                setProgress(latest.current);
            })
            .catch(() => setProgress({}));
    }, []);

    useEffect(() => {
        function refresh() {
            setCode(today());
        }

        const subscription = AppState.addEventListener(
            AppEvent.CHANGE,
            refresh,
        );
        const timer = setInterval(refresh, refreshIntervalMs);

        return () => {
            subscription.remove();
            clearInterval(timer);
        };
    }, []);

    const save = useCallback((date: string, game: Session) => {
        const finished = !game.turn || latest.current[date]?.finished;
        const saved = game.turn ? serializeGame(game) : undefined;

        latest.current = { ...latest.current, [date]: { finished, saved } };
        setProgress(latest.current);
        AsyncStorage.setItem(key, JSON.stringify(latest.current)).catch(() =>
            console.warn('Unable to save daily progress'),
        );
    }, []);

    return { code, progress, save };
}
