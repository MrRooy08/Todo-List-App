
import { configureStore } from "@reduxjs/toolkit";
import taskReducer from "../slice/TaskSlice";
import subjectReducer from "../slice/subjectSlice";
import typeReducer from "../slice/typeSlice";
import storage from "redux-persist/lib/storage";
import { persistReducer, persistStore } from "redux-persist";
import { combineReducers } from "redux";

const taskPersistConfig = {
    key: "tasks",
    storage,
    whitelist: ['tasks']
}

const subjectPersistConfig = {
    key: 'subjects',
    storage,
    whitelist: ['subjects'],
    debug: true // Enable debug logging for Redux Persist
}
  
  const typePersistConfig = {
    key: "types",
    storage,
    whitelist: ["types"],
  }


const rootReducer = combineReducers({
    tasks: persistReducer(taskPersistConfig, taskReducer),
    subjects: persistReducer(subjectPersistConfig, subjectReducer),
    types: persistReducer(typePersistConfig, typeReducer),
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
        devTools: import.meta.env.MODE !== 'production',
});

export const persistor = persistStore(store);
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
