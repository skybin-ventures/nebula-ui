import * as React from "react"
import { DayPicker } from "react-day-picker"
import { cn } from "@/utils/cn"
import { buttonVariants } from "./button"
import { ChevronLeft, ChevronRight } from "lucide-react"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        root: cn("w-fit"),
        months: "flex flex-col sm:flex-row gap-4",
        month: "space-y-4",
        month_caption: "flex items-center justify-between px-1",
        caption_label: "hidden",
        dropdowns: "flex items-center gap-2",
        dropdown: cn(
          "h-8 rounded-md border border-input bg-background px-2 text-sm font-medium text-foreground shadow-sm",
          "focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
        ),
        dropdown_root: "relative",
        nav: "flex items-center gap-0",
        button_previous: cn(
          buttonVariants({ variant: "ghost" }),
          "absolute left-1 top-2 h-8 w-8 rounded-full p-0 opacity-70 hover:opacity-100 hover:bg-accent"
        ),
        button_next: cn(
          buttonVariants({ variant: "ghost" }),
          "absolute right-1 top-2 h-8 w-8 rounded-full p-0 opacity-70 hover:opacity-100 hover:bg-accent"
        ),
        month_grid: "w-full border-collapse",
        weekdays: "flex w-full",
        weekday: "text-muted-foreground w-9 font-normal text-xs",
        week: "flex w-full mt-1",
        day: "h-9 w-9 text-center text-sm p-0 relative rounded-md",
        day_button: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 rounded-full p-0 font-normal aria-selected:bg-primary aria-selected:text-primary-foreground aria-selected:opacity-100 hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
        ),
        range_end: "day-range-end",
        selected: "",
        today: "font-semibold",
        outside: "text-muted-foreground/50 aria-selected:bg-accent/50 aria-selected:text-muted-foreground aria-selected:opacity-50",
        disabled: "text-muted-foreground/50",
        range_middle: "aria-selected:bg-accent aria-selected:text-accent-foreground",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left"
            ? <ChevronLeft className="h-4 w-4" />
            : <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
