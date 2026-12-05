import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

export function Input({ className, ...props }: InputPrimitive.Props) {
  return (
    <InputPrimitive
      {...props}
      className={(state) =>
        cn(
          "auth-input block h-11 w-full min-w-0 rounded-[5px] border px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-offset-1 aria-invalid:border-destructive",
          typeof className === "function" ? className(state) : className
        )
      }
    />
  )
}
