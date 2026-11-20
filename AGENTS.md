 1. Tổng quan dự án & lệnh chạy/test/build chính của FE và BE.
    2. Quy tắc dùng graphify-out/ (chỉ đọc khi cần):
       - CHỈ truy vấn graphify-out/ khi cần hiểu kiến trúc tổng thể, tìm luồng gọi giữa nhiều module, hoặc refactor
       chéo nhiều file.
       - KHÔNG đọc graphify-out/ khi chỉ hỏi đáp đơn giản hoặc đã xác định rõ file cần sửa.
    3. Quy tắc dùng .specify/ và specs/ (chỉ đọc khi cần):
       - CHỈ đọc .specify/memory/constitution.md khi thiết kế tính năng mới, thêm module/API/schema mới, hoặc kiểm tra
       chuẩn dự án.
       - CHỈ đọc specs/<feature>/ (spec.md, plan.md, tasks.md) khi đang thực hiện tính năng có spec hoặc khi chạy lệnh
       /speckit.*.
       - Bỏ qua .specify/ và specs/ đối với các tác vụ fix bug nhỏ, sửa UI lặt vặt hoặc câu hỏi nhanh.
    4. Quy tắc làm việc song song (nếu dùng Orca worktree): chỉ sửa các file thuộc phạm vi được giao, không tự ý sửa
    code ngoài scope.