import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction, ThunkDispatch, AnyAction } from '@reduxjs/toolkit';
import type { RootState } from "@/store/store";

interface SessionState {
    completedSessions: CompletedSession[];
    currentSession: null | Session; // We're not using currentSession in Redux anymore
}

export type AppDispatch = ThunkDispatch<RootState, unknown, AnyAction>;

interface Session {
    id: string;
    startTime: number;
    endTime: number | null;
    totalDuration: number; // in seconds
    pauseCount: number;
    totalPauseDuration: number; // in seconds
    breakTime: number; // in seconds
    listTaskId: number[];
}

export interface CompletedSession extends Session {
    listTaskId: number[];
}

const initialState: SessionState = {
    completedSessions: [],
    currentSession: null,
};

const calculateBreakTime = (workTime: number): number => {
    // 5 seconds break for every 20 seconds of work
    return Math.floor(workTime / 20) * 5;
};

const sessionSlice = createSlice({
    name: 'session',
    initialState,
    reducers: {
        // These actions are no longer used but kept for backwards compatibility
        startSession: () => { },
        pauseSession: () => { },
        resumeSession: () => { },
        updateSessionDuration: () => { },
        endSession: (state, action: PayloadAction<CompletedSession>) => {
            state.completedSessions.push({
                ...action.payload,
                // Ensure all required fields are present
                breakTime: action.payload.breakTime || calculateBreakTime(action.payload.totalDuration)
            });
        },
        clearSessions: (state) => {
            state.completedSessions = [];
        },
    },
});

export const {
    startSession,
    pauseSession,
    resumeSession,
    updateSessionDuration,
    endSession,
    clearSessions,
} = sessionSlice.actions;

export default sessionSlice.reducer;

// Selectors
export const selectCurrentSession = (state: { session: SessionState }) =>
    state.session.currentSession;
export const selectCompletedSessions = (state: { session: SessionState }) =>
    state.session.completedSessions;
export const selectTotalSessionTime = (state: { session: SessionState }) =>
    state.session.completedSessions.reduce((total, session) => total + session.totalDuration, 0);