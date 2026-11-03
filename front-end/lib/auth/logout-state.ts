const LOGOUT_PENDING_KEY = "auth.logout-pending"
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
