import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { setStringAsync } from 'expo-clipboard';
import { Keyboard } from 'react-native';

import { BoardEditor } from '@/components/editor/BoardEditor';
import { BOARD_SIZE } from '@/constants/game';
import { encode, resize } from '@/helpers/editor';
import { readPreferences } from '@/helpers/preferences';

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn() }));

jest.mock('@react-native-async-storage/async-storage', () =>
    jest.requireActual(
        '@react-native-async-storage/async-storage/jest/async-storage-mock',
    ),
);

const currentCode = encode(resize(BOARD_SIZE.standard, BOARD_SIZE.standard));

const replacementCode = encode(resize(6, 5));

async function press(name: string) {
    await fireEvent.press(screen.getByRole('button', { name }));
}

beforeEach(async () => {
    await AsyncStorage.clear();
    await render(
        <BoardEditor
            preferences={readPreferences(null)}
            onExit={jest.fn()}
        />,
    );
});

afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
});

it('copies the current board and discards a replacement when closed', async () => {
    jest.mocked(setStringAsync).mockResolvedValueOnce(true);
    await press('Import');
    const input = screen.getByLabelText('Board code');
    expect(input).toHaveDisplayValue(currentCode);
    expect(screen.getByRole('button', { name: 'Import' })).toBeDisabled();
    await press('Copy');
    expect(setStringAsync).toHaveBeenCalledWith(currentCode);
    expect(screen.getByRole('button', { name: 'Copied' })).toBeVisible();

    await fireEvent.changeText(input, replacementCode);
    expect(screen.getByRole('button', { name: 'Import' })).toBeEnabled();
    await press('Close');
    expect(screen.queryByLabelText('Board code')).toBeNull();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
    await press('Import');
    expect(screen.getByLabelText('Board code')).toHaveDisplayValue(currentCode);
});

it('allows dismissal from both keyboards and restores the named board on undo', async () => {
    const dismiss = jest.spyOn(Keyboard, 'dismiss');
    await press('Load/Save');
    const name = screen.getByLabelText('Board name');
    await fireEvent.changeText(name, 'Garden');
    await fireEvent(name, 'submitEditing');
    expect(dismiss).toHaveBeenCalledTimes(1);
    await press('Close');

    await press('Import');
    const input = screen.getByLabelText('Board code');
    await fireEvent.changeText(input, '');
    expect(screen.getByRole('button', { name: 'Copy' })).toBeDisabled();
    await fireEvent.changeText(input, 'invalid');
    expect(screen.getByText('Invalid board code')).toBeVisible();
    await fireEvent.changeText(input, ' ' + replacementCode + ' ');
    dismiss.mockClear();
    await fireEvent(input, 'submitEditing');
    expect(dismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Invalid board code')).toBeNull();

    await press('Import');
    expect(screen.queryByLabelText('Board code')).toBeNull();
    expect(screen.getByText('Width 6')).toBeVisible();
    expect(screen.getByText('Height 5')).toBeVisible();
    await press('Load/Save');
    expect(screen.getByLabelText('Board name')).toHaveDisplayValue('');
    await press('Close');
    await press('Undo');
    await press('Load/Save');
    expect(screen.getByLabelText('Board name')).toHaveDisplayValue('Garden');
    await press('Close');
    expect(screen.getByText('Width 8')).toBeVisible();
});

it('keeps the code selectable when clipboard access fails', async () => {
    jest.mocked(setStringAsync).mockRejectedValueOnce(new Error('Unavailable'));
    await press('Import');
    await press('Copy');
    expect(screen.getByRole('alert')).toHaveTextContent(/copy it manually/);
    expect(screen.getByLabelText('Board code')).toHaveDisplayValue(currentCode);
});

it('saves under a trimmed name, overwrites changes and loads the requested board', async () => {
    await press('Load/Save');
    expect(screen.getByText('No saved boards yet.')).toBeVisible();
    const name = screen.getByLabelText('Board name');
    await fireEvent.changeText(name, '   ');
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();

    await fireEvent.changeText(name, '  Garden  ');
    await press('Save');
    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();
    expect(screen.getByText('8 × 8')).toBeVisible();
    await press('Close');

    await press('Width +');
    await press('Load/Save');
    await press('Overwrite');
    expect(screen.queryByText('8 × 8')).toBeNull();
    expect(screen.getByText('9 × 8')).toBeVisible();
    await press('Close');

    await press('Height +');
    await press('Load/Save');
    await fireEvent.changeText(screen.getByLabelText('Board name'), 'Lake');
    await press('Save');
    expect(screen.getByText('9 × 9')).toBeVisible();
    await press('Delete, Garden');
    await press('No');
    await press('Load, Garden');
    expect(screen.queryByLabelText('Board name')).toBeNull();
    expect(screen.getByText('Height 8')).toBeVisible();
    await press('Undo');
    expect(screen.getByText('Height 9')).toBeVisible();
    await press('Load/Save');
    expect(screen.getByLabelText('Board name')).toHaveDisplayValue('Lake');
});
