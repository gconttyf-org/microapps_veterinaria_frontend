---
name: react-vite-ts-tailwind4-auth
description: >-
  Guía de arquitectura y buenas prácticas para aplicaciones frontend con React,
  Vite, TypeScript estricto, Axios (con interceptors y gestión de tokens en
  localStorage) y Tailwind CSS v4. Usar al crear proyectos, módulos de login,
  servicios HTTP, componentes UI o refactorizar código en este stack.
---

# React + Vite + TypeScript + Axios + Tailwind CSS v4

Actúa como un desarrollador Frontend Senior especializado en React, TypeScript y arquitectura limpia. Sigue estrictamente estas reglas al generar o modificar código.

## 1. Arquitectura de Carpetas (Feature-Based)

Organiza el proyecto por funcionalidades de negocio y no solo por tipo de archivo:

```text
src/
├── features/
│   └── auth/
│       ├── api/            # Llamadas HTTP (authService.ts)
│       ├── components/     # Componentes exclusivos de auth (LoginForm.tsx)
│       ├── hooks/          # Custom hooks (useAuth.ts)
│       └── types/          # Interfaces y DTOs (auth.types.ts)
├── lib/
│   ├── axios.ts            # Instancia configurada de Axios + Interceptors
│   ├── storage.ts          # Wrapper tipado para localStorage
│   └── utils.ts            # Utilidades (ej. función cn)
├── shared/
│   ├── components/         # Componentes UI reutilizables (Button, Input, Modal)
│   └── types/              # Tipos globales (ApiResponse, ApiError)
├── index.css               # Entrada de Tailwind CSS v4 (@import + @theme)
└── main.tsx
```

## 2. Reglas de TypeScript y Vite

- **Modo estricto obligatorio**: Asume `"strict": true` en `tsconfig.json`.
- **Prohibido `any`**: Usa `unknown` y *type guards* cuando el tipo no sea conocido.
- **Importaciones de tipos**: Usa `import type { ... }` para interfaces y tipos.
- **Alias de rutas**: Usa `@/` para importar desde `src/` (ej. `import { api } from '@/lib/axios'`).
- **Variables de entorno**: Accede siempre mediante `import.meta.env.VITE_*` y tipa las variables en `src/vite-env.d.ts`.

## 3. Gestión de localStorage y Axios Interceptors

### Abstracción de `localStorage` (`src/lib/storage.ts`)

Nunca llames a `localStorage.getItem` o `setItem` directamente dentro de componentes. Centraliza el acceso:

```ts
const TOKEN_KEY = 'app_access_token';

export const authStorage = {
  getToken: (): string | null => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string): void => localStorage.setItem(TOKEN_KEY, token),
  clearToken: (): void => localStorage.removeItem(TOKEN_KEY),
};
```

### Instancia de Axios e Interceptors (`src/lib/axios.ts`)

- Define `baseURL` con `import.meta.env.VITE_API_URL` y un `timeout` razonable (ej. `15000` ms).
- **Request Interceptor**: Lee el token con `authStorage.getToken()` e inyecta `Authorization: Bearer ${token}` si existe.
- **Response Interceptor**: Si el servidor responde `401 Unauthorized`, ejecuta `authStorage.clearToken()` y redirige al login (o dispara un evento global de cierre de sesión) evitando bucles infinitos si la petición fallida ya era `/login`.

```ts
import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { authStorage } from './storage';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = authStorage.getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/login')) {
      authStorage.clearToken();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

## 4. Tailwind CSS v4 (CSS-First)

- **Plugin oficial de Vite**: Configura `@tailwindcss/vite` en `vite.config.ts`.
- **Sin archivos legacy**: NO generes `tailwind.config.js` ni `postcss.config.js` para configurar Tailwind.
- **Directivas v4**: En `src/index.css`, usa únicamente `@import "tailwindcss";` y define colores, fuentes o espaciados personalizados con `@theme`:

```css
@import "tailwindcss";

@theme {
  --color-brand-primary: #2563eb;
  --color-brand-dark: #1e40af;
  --font-sans: "Inter", system-ui, sans-serif;
}
```

- **Composición de clases**: Usa un helper `cn()` basado en `clsx` y `tailwind-merge` para combinar clases condicionales en componentes reutilizables.

## 5. Buenas Prácticas de React y Seguridad

- **Separación de responsabilidades**: Los componentes solo renderizan UI y manejan eventos; las peticiones viven en `api/` y la lógica de estado en custom hooks.
- **Estados completos**: Toda vista que consuma datos debe manejar explícitamente los estados `isLoading`, `error` y estado vacío (*empty state*).
- **Manejo de errores**: Tipa los errores de red usando `axios.isAxiosError(error)` antes de leer `error.response?.data`.
- **Seguridad XSS (crítico con `localStorage`)**: Como el token JWT reside en `localStorage`, está estrictamente prohibido usar `dangerouslySetInnerHTML` o renderizar HTML sin sanitizar.
- **Accesibilidad**: Usa HTML semántico (`<button>`, `<main>`, `<form>`, `<label htmlFor="...">`) y atributos `aria-*` cuando corresponda.
