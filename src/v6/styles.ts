// Loaded with the Universe and the resume, not from main.tsx: the desktop style must not inherit any
// of it. The order matters, and each page imports this file before its components' own styles.
import '@fontsource-variable/manrope'
import '../v3/style.css'
import '../v5/cinema.css'
import '../v5/universe.css'
import './engineering.css'
