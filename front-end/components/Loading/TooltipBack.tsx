import { Button } from "@/components/ui/button"
import { ArrowBigLeftDash } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { link } from "fs"

export function TooltipBack() {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button>
            <ArrowBigLeftDash size={30} />
          </button>
        }
      />
      <TooltipContent side="right">
        <p>Quay về trang chủ</p>
      </TooltipContent>
    </Tooltip>
  )
}
