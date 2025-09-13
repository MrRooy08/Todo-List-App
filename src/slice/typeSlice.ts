// typeSlice.ts
import { createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"

export interface Type {
    id: number
    value: string
    label: string
    color: string
}   

interface TypeState {
    types: Type[]
}

const initialState: TypeState = {
    types: [{
        id: 1,
        value: "assignment",
        label: "Bài tập",
        color: "#FF0000"
    }],
}

const typeSlice = createSlice({
    name: "type",
    initialState,
    reducers: {
        addType: (state, action: PayloadAction<Type>) => {
            state.types.push(action.payload)
        },
        updateType: (state, action: PayloadAction<Type>) => {
            const index = state.types.findIndex((t) => t.id === action.payload.id)
            if (index !== -1) state.types[index] = action.payload
        },
        removeType: (state, action: PayloadAction<number>) => {
            state.types = state.types.filter((t) => t.id !== action.payload)
        },
    },
})

export const { addType, updateType, removeType } = typeSlice.actions
export default typeSlice.reducer
