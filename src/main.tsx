import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import Task from "./pages/Task"
import NotFoundPage from "./_components/NotFoundPage"
import { store } from './store/store.tsx'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { persistor } from './store/store.tsx'
<<<<<<< Updated upstream
=======
import Setting from './pages/Setting.tsx'
import TimeTracker from './pages/TimeTracker.tsx'
import SmartSchedule from './pages/SmartSchedule.tsx'
>>>>>>> Stashed changes

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <NotFoundPage />
  },
  {
    path: "/task",
    element: <Task />,
    errorElement: <NotFoundPage />
<<<<<<< Updated upstream
=======
  },
  {
    path: "/setting",
    element: <Setting />,
    errorElement: <NotFoundPage />
  },
  {
    path: "/time-tracker",
    element: <TimeTracker />,
    errorElement: <NotFoundPage />
  },
  {
    path: "/smart-schedule",
    element: <SmartSchedule />,
    errorElement: <NotFoundPage />
>>>>>>> Stashed changes
  }
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <RouterProvider router={router} />
      </PersistGate>
    </Provider>
  </StrictMode>
)
