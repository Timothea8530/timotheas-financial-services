export function CardHeader() {
  return (
    <header className="flex flex-col gap-4 px-8 pt-10 pb-7">
      <div className="h-0.5 w-12 bg-foreground" aria-hidden="true" />
      <h1 className="font-serif text-3xl font-bold leading-tight text-balance sm:text-4xl">
        Timothea&apos;s Financial Services
      </h1>
      <p className="text-base leading-relaxed text-muted-foreground text-pretty">
        Tax preparation, bookkeeping and client onboarding services
      </p>
    </header>
  )
}
