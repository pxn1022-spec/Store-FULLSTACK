const LOGOUT_PENDING_KEY = "auth.logout-pending"
const SESSION_HINT_KEY = "auth.session-hint"
let sessionRefreshBlocked = false
let sessionRefreshGeneration = 0

export function readLogoutPending(): {
  available: boolean
  pending: boolean
} {
  try {
    return {
      available: true,
      pending: window.localStorage.getItem(LOGOUT_PENDING_KEY) === "1",
    }
  } catch {
    return { available: false, pending: false }
  }
} // đọc dữ liệu ở localStorage

export function readSessionHint(): {
  available: boolean
  hasSession: boolean
} {
  try {
    return {
      available: true,
      hasSession: window.localStorage.getItem(SESSION_HINT_KEY) === "1",
    }
  } catch {
    return { available: false, hasSession: false }
  }
}

export function writeSessionHint(hasSession: boolean): boolean {
  try {
    if (hasSession) {
      window.localStorage.setItem(SESSION_HINT_KEY, "1")
    } else {
      window.localStorage.removeItem(SESSION_HINT_KEY)
    }
    return true
  } catch {
    return false
  }
}

export function writeLogoutPending(pending: boolean): boolean {
  try {
    window.localStorage.setItem(LOGOUT_PENDING_KEY, pending ? "1" : "0")
    return true
  } catch {
    return false
  }
} //ghi trạng thái đăng xuất vào localStorage

export function blockSessionRefresh(): void {
  if (!sessionRefreshBlocked) {
    sessionRefreshBlocked = true // true = block RefreshTK
    sessionRefreshGeneration += 1
  }
} //Kiểm tra xem Refresh Token đã bị chặn chưa.

export function allowSessionRefresh(): void {
  if (sessionRefreshBlocked) {
    sessionRefreshBlocked = false // false = đang trong trạng thái đăng nhập thì có thể RFTK
    sessionRefreshGeneration += 1
  }
} //mở lại quyền Refresh Token.

export function getSessionRefreshGeneration(): number {
  return sessionRefreshGeneration
}

export function canRefreshSession(): boolean {
  const logoutState = readLogoutPending()
  return !sessionRefreshBlocked && logoutState.available && !logoutState.pending
}
