import { cn } from "@repo/ui/lib/utils"

function PageBody({
  className,
  children,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section className={cn("max-w-container w-full", className)} {...props}>
        {children}
    </section>
  )
}

function PageHeader({
  className,
  children,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section className={cn("border-grid", className)} {...props}>
      <div className="max-w-container gap-5 multi-columns:px-0 flex flex-col pt-20 md:pt-10">
        <div className="flex flex-col gap-3">
          {children}
        </div>
      </div>
    </section>
  )
}

function PageHeaderContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn(
        "flex items-start justify-between",
        className
    )} {...props}>
        {children}
    </div>
  )
}

function PageHeaderHeading({
  className,
  ...props
}: React.ComponentProps<"h1">) {
  return (
    <h1
      className={cn(
        "text-primary font-semibold text-4xl sm:text-3xl xl:text-4xl tracking-tight xl:tracking-tighter",
        className
      )}
      {...props}
    />
  )
}

function PageHeaderDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "text-muted-foreground text-balance text-[1.05rem] sm:text-base",
        className
      )}
      {...props}
    />
  )
}

function PageActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex w-full items-center justify-center gap-2 pt-2 **:data-[slot=button]:shadow-none",
        className
      )}
      {...props}
    />
  )
}

export { PageBody, PageActions, PageHeaderContent, PageHeader, PageHeaderDescription, PageHeaderHeading }
