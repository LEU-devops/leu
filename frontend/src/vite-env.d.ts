/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_API_URL?: string
    readonly VITE_DATA_SOURCE?: 'mock' | 'api'
    readonly VITE_MOCK_LATENCY?: string
    readonly VITE_MOCK_FAIL?: string
    readonly VITE_MOCK_USER?: 'visitante' | 'socio' | 'diretor' | 'gestor'
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
