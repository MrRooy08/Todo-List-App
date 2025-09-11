
import { configureStore } from "@reduxjs/toolkit";
import taskReducer from "../slice/TaskSlice";
import storage from "redux-persist/lib/storage";
import { persistReducer, persistStore } from "redux-persist";
import { combineReducers } from "redux";

const taskPersistConfig = {
    key: "tasks",
    storage,
    whitelist: ['tasks']
}

const rootReducer = combineReducers({
    tasks: persistReducer(taskPersistConfig, taskReducer),
});

export const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
                ignoredPaths: ["register"],
            },
        }),
});

export const persistor = persistStore(store);
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
