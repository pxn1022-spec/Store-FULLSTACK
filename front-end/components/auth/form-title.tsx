import { CardHeader, CardTitle } from "@/components/ui/card"

export function FormTitle({ children }: { children: string }) {
  return (
    <CardHeader className="gap-3 text-center">
      <CardTitle className="text-xl font-extrabold tracking-wide uppercase">
        {children}
      </CardTitle>
      <div aria-hidden="true" className="mx-auto h-0.5 w-10 bg-destructive" />
    </CardHeader>
  )
}
