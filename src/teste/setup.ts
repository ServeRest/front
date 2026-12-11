import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Sem globals no Vitest, o Testing Library não desmonta sozinho o que cada teste renderizou.
afterEach(cleanup)
