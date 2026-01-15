import { configureStore } from "@reduxjs/toolkit";
import StateGL from "./components/CanvasGL/StateGL"

export const store = configureStore({
    reducer: {
        StoreCanvacGL: StateGL
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredPaths: ["StoreCanvacGL.RenderState"],
                ignoredActions: ["StateGL/initGL"]
            },
        }),
})

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = ReturnType<typeof store.dispatch>;