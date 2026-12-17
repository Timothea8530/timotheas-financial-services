export function ContactFooter() {
  return (
    <footer className="flex flex-col gap-1 bg-background px-8 py-6">
      <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Email
      </span>
      <a
        href="mailto:timotheas.financial.services@gmail.com"
        className="break-all text-[15px] text-foreground underline underline-offset-4 hover:text-muted-foreground"
      >
        timotheas.financial.services@gmail.com
      </a>
    </footer>
  )
}
