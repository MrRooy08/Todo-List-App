// subjectSlice.ts
import { createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"

export interface Subject {
  id: number
  code: string
  name: string
  color: string
}

interface SubjectState {
  subjects: Subject[]
}

const initialState: SubjectState = {
  subjects: [
    {
        id: 1,
        code: "MATH101",
        name: "Toán cao cấp",
        color: "#FF0000"
    }
  ],
}

const subjectSlice = createSlice({
  name: "subjects",
  initialState,
  reducers: {
    addSubject: (state, action: PayloadAction<Subject>) => {
      state.subjects.push(action.payload)
    },
    updateSubject: (state, action: PayloadAction<Subject>) => {
      const index = state.subjects.findIndex((s) => s.id === action.payload.id)
      if (index !== -1) state.subjects[index] = action.payload
    },
    removeSubject: (state, action: PayloadAction<number>) => {
      state.subjects = state.subjects.filter((s) => s.id !== action.payload)
    },
  },
})

export const { addSubject, updateSubject, removeSubject } = subjectSlice.actions
export default subjectSlice.reducer
