// localStorage / sessionStorage 는 막혀 있을 수 있으므로 늘 try/catch 로 감싼다.

export function loadItem(key: string, session = false): string | null {
  try {
    return (session ? window.sessionStorage : window.localStorage).getItem(key);
  } catch {
    return null;
  }
}

export function saveItem(key: string, value: string, session = false): void {
  try {
    (session ? window.sessionStorage : window.localStorage).setItem(key, value);
  } catch {
    /* 저장할 수 없어도 앱은 계속 쓴다 */
  }
}

export function removeItem(key: string, session = false): void {
  try {
    (session ? window.sessionStorage : window.localStorage).removeItem(key);
  } catch {
    /* 무시 */
  }
}
