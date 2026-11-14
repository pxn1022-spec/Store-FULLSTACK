"use client"

import { useRouter } from "next/navigation"
import { Mascot } from "page-mascot"
import catDirections from "../assets/avatar/cat-directions.webp"
import catReactions from "../assets/avatar/cat-reactions.webp"

const getAssetSrc = (asset: string | { src: string }) =>
  typeof asset === "string" ? asset : asset.src

export default function Logo() {
  const router = useRouter()

  return (
    <div
      onClick={() => router.push("/")}
      className="flex flex-shrink-0 items-center gap-2"
    >
      <Mascot
        directions={getAssetSrc(catDirections)}
        reactions={getAssetSrc(catReactions)}
        size={80}
        label="PC Store mascot"
      />
    </div>
  )
}
