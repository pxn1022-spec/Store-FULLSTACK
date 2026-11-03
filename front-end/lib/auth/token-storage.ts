/**
 * Quản lý Access Token trong bộ nhớ JavaScript (In-Memory Storage)
 * - Tuyệt đối không lưu Access Token vào localStorage hoặc sessionStorage để tránh XSS.
 * - Khi người dùng F5 hoặc tắt trình duyệt, biến này sẽ được dọn dẹp tự nhiên và được
 *   khôi phục an toàn thông qua endpoint /refresh (HttpOnly Cookie).
 */

let inMemoryAccessToken: string | null = null

export const tokenStorage = {
  getAccessToken: (): string | null => inMemoryAccessToken,
  setAccessToken: (token: string | null): void => {
    inMemoryAccessToken = token
  },
  clearAccessToken: (): void => {
    inMemoryAccessToken = null
  },
}
