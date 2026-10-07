import { Search } from "lucide-react"
import { Input } from "../ui/input"

export default function SearchMobile() {
  return (
    <div className="relative mt-1 bg-background px-2 py-2 sm:hidden">
      <Input type="text" placeholder="Search..." className="h-12 w-full" />

      <button className="absolute top-1/2 right-4 -translate-y-1/2 rounded-full bg-red-500 p-2 text-white transition-transform duration-100 ease-in-out hover:bg-red-600 active:scale-95 active:rotate-10">
        <Search size={20} />
      </button>
    </div>
  )
}
