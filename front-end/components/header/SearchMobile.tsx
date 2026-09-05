import { Search } from "lucide-react";

export default function SearchMobile() {
  return (
    <div className="relative mt-1 px-2 py-2 sm:hidden bg-[#FF6B1B]">
      <input
        type="text"
        placeholder="Search..."
        className="w-full rounded-lg border-2 border-transparent bg-origin-border [background-clip:padding-box,_border-box] [background-image:linear-gradient(to_right,#ffffff,#ffffff),linear-gradient(to_right,#ef4444,#ef4444)] py-3 pl-5 pr-12 text-gray-700 outline-none transition-[background-image] duration-300 placeholder:text-gray-400 focus:[background-image:linear-gradient(to_right,#ffffff,#ffffff),linear-gradient(to_right,rgb(255,0,0),rgb(255,127,0),rgb(255,255,0),rgb(0,255,0),rgb(0,0,255),rgb(75,0,130),rgb(148,0,211))]"
      />

      <button className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-red-500 text-white transition hover:bg-red-600">
        <Search size={20} />
      </button>
    </div>
  );
}
