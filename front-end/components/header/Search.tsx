import { Search } from "lucide-react"

export default function SearchBar() {
  return (
    <>
      <div className="relative hidden flex-1 sm:block">
        <input
          type="text"
          placeholder="Search..."
          className="w-full rounded-lg border-2 border-transparent [background-image:linear-gradient(to_right,#ffffff,#ffffff),linear-gradient(to_right,#f87171,#f87171)] [background-clip:padding-box,_border-box] bg-origin-border py-3 pr-12 pl-5 text-gray-700 transition-[background-image] duration-300 outline-none placeholder:text-gray-400 focus:[background-image:linear-gradient(to_right,#ffffff,#ffffff),linear-gradient(to_right,rgb(255,0,0),rgb(255,127,0),rgb(255,255,0),rgb(0,255,0),rgb(0,0,255),rgb(75,0,130),rgb(148,0,211))]"
        />

        <button className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full bg-red-500 p-2 text-white transition-transform duration-100 ease-in-out hover:bg-red-600 active:scale-95 active:rotate-10">
          <Search size={20} />
        </button>
      </div>
    </>
  )
}
