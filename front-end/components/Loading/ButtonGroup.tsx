import { Button } from "@/components/ui/button"
import { PlusIcon, Minus } from "lucide-react"
import { ButtonGroup } from "@/components/ui/button-group"
export function ButtonGroupSize(quantity: number) {
  return (
    <div className="flex flex-col items-start gap-8">
      <ButtonGroup>
        <Button variant="outline" size="sm">
          <Minus />
        </Button>
        <Button variant="outline" size="icon-sm">
          {quantity}
        </Button>

        <Button variant="outline" size="icon-sm">
          <PlusIcon />
        </Button>
      </ButtonGroup>
    </div>
  )
}
