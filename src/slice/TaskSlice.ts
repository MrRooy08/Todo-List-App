
import { createSlice} from "@reduxjs/toolkit";
import type { PayloadAction } from '@reduxjs/toolkit';

export interface Task {
  id: number;
  title: string;
  dueDate: Date;
  priority: string;
  completed: boolean;
  type: string;
  subject: string;
  subjectName: string;
  estimatedHours: number;
  listStep: SubTask[];
}

export interface SubTask {
  id: number,
  title: string,
  completed: boolean,
  dueDate: Date,
  priority: string,
  estimatedHours: number,
}

interface TasksState {
  tasks: Task[];
}

const initialState: TasksState = {
  tasks: [
    {
      id: 1,
    title: "Học React",
    description: "Làm xong project quản lý task",
    dueDate: new Date("2025-09-15"),
    priority: "high",
    completed: false,
    type: "assignment",
    subject: "MATH101",
    subjectName: "Toán cao cấp",
    estimatedHours: 3,
    listStep: [
      {
        id: 1,
        title: "Học React",
        completed: false,
        dueDate: new Date("2025-09-15"),
        priority: "high",
        estimatedHours: 3,
      },
    ],
    } 
  ]
};

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    addTask: (state, action: PayloadAction<Task>) => {
      state.tasks.push(action.payload);
    },
    updateTask: (state, action: PayloadAction<Task>) => {
      const index = state.tasks.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        const newTasks = [...state.tasks];
        newTasks[index] = action.payload;
        state.tasks = newTasks;
      }
    },
    deleteTask: (state, action: PayloadAction<number>) => {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
    },
    toggleComplete: (state, action: PayloadAction<number>) => {
      const task = state.tasks.find((t) => t.id === action.payload);
      if (task) task.completed = !task.completed;
    },
  },
});

export const { addTask, updateTask, deleteTask, toggleComplete } =
  taskSlice.actions;
export default taskSlice.reducer;
