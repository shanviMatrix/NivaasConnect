import { createContext } from 'react'

// Kept in its own file so AuthProvider.jsx only exports a component
// (required for Vite fast refresh).
export const AuthContext = createContext(null)
