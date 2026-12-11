import { MotionConfig } from 'motion/react'
import { RouterProvider } from 'react-router-dom'
import { ThemeProvider } from './providers/ThemeProvider'
import { router } from './router'

export function App() {
  return (
    <ThemeProvider>
      {/* Respeta prefers-reduced-motion en todas las animaciones */}
      <MotionConfig reducedMotion="user">
        <RouterProvider router={router} />
      </MotionConfig>
    </ThemeProvider>
  )
}
