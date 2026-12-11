const AUTH_UNAUTHORIZED_EVENT = 'app:auth:unauthorized';

export function emitUnauthorized(): void {
  window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
}

export function onUnauthorized(handler: () => void): () => void {
  window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handler);
  return () => {
    window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handler);
  };
}
