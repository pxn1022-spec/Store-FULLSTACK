import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
export default function SearchBar() {
  return (
    <>
      <div className="relative hidden flex-1 sm:block">
        <Input type="text" placeholder="Search..." className="h-12 w-full" />

        <button className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full bg-red-500 p-2 text-white transition-transform duration-100 ease-in-out hover:bg-red-600 active:scale-95 active:rotate-10">
          <Search size={20} />
        </button>
      </div>
    </>
  )
}
