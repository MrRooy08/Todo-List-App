
import { configureStore } from "@reduxjs/toolkit";
import taskReducer from "../slice/TaskSlice";
import subjectReducer from "../slice/subjectSlice";
import typeReducer from "../slice/typeSlice";
import sessionReducer from "../slice/sessionSlice";
import storage from "redux-persist/lib/storage";
import { persistReducer, persistStore } from "redux-persist";
import { combineReducers } from "redux";

const taskPersistConfig = {
    key: "tasks",
    storage,
    whitelist: ['tasks']
};

const subjectPersistConfig = {
    key: 'subjects',
    storage,
    whitelist: ['subjects'],
    debug: true // Enable debug logging for Redux Persist
};
  
const typePersistConfig = {
    key: "types",
    storage,
    whitelist: ["types"],
};

const sessionPersistConfig = {
    key: 'session',
    storage,
    whitelist: ['completedSessions'],
};


const rootReducer = combineReducers({
    tasks: persistReducer(taskPersistConfig, taskReducer),
    subjects: persistReducer(subjectPersistConfig, subjectReducer),
    types: persistReducer(typePersistConfig, typeReducer),
    session: persistReducer(sessionPersistConfig, sessionReducer),
});

export const store = configureStore({
    reducer: rootReducer as unknown as typeof rootReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
                ignoredPaths: ["register"],
            },
        }),
        devTools: import.meta.env.MODE !== 'production',
});

export const persistor = persistStore(store);
// Define the root state type
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
