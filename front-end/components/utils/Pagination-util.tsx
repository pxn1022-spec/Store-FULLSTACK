/**
 * Tạo mảng số trang để hiển thị, có dấu "..." khi số trang nhiều.
 * Ví dụ với 60 trang, currentPage = 30:
 * [1, '...', 29, 30, 31, '...', 60]
 */
export function generatePagination(currentPage: number, totalPages: number) {
  // Nếu tổng số trang <= 7, hiển thị hết, không cần dấu "..."
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }

  // Nếu đang ở gần đầu (trang 1,2,3)
  if (currentPage <= 3) {
    return [1, 2, 3, 4, "...", totalPages - 1, totalPages]
  }

  // Nếu đang ở gần cuối
  if (currentPage >= totalPages - 2) {
    return [1, 2, "...", totalPages - 2, totalPages - 1, totalPages]
  }

  // Ở giữa
  return [
    1,
    "...",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "...",
    totalPages,
  ]
}
