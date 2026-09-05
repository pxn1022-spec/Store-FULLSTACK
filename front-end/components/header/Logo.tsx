import Link from "next/link"
export default function Logo() {
  return (
    <>
      <Link href="/" className="flex-shrink-0">
        <h1 className="text-4xl font-bold text-red-500">PC Store</h1>
      </Link>
    </>
  )
}
