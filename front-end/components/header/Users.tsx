import { CircleUserRound } from "lucide-react"
import Link from "next/link"
function Users() {
  return (
    <Link
      href="/login"
      className="group flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2"
    >
      <CircleUserRound
        size={38}
        strokeWidth={1.5}
        className="text-sidebar-foreground transition-colors duration-400 group-hover:text-red-500"
      />

      <div className="hidden flex-col text-left leading-5 md:flex">
        <span className="text-sm font-medium text-muted-foreground">
          Đăng nhập
        </span>
        <span className="text-sm font-medium text-muted-foreground">
          Đăng ký
        </span>
      </div>
    </Link>
  )
}

export default Users
