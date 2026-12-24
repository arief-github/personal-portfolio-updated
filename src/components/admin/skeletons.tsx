import { cn } from "@/lib/utils";

function Block({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-muted motion-reduce:animate-none", className)} />;
}

function Page({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" aria-label="Memuat" data-skeleton>
      <Block className="mb-6 h-9 w-40" />
      {children}
    </div>
  );
}

function repeat(count: number, render: (index: number) => React.ReactNode) {
  return Array.from({ length: count }, (_, index) => render(index));
}

export function CardsSkeleton() {
  return (
    <Page>
      <Block className="mb-6 h-5 w-72 max-w-full" />
      <div className="grid gap-3 sm:grid-cols-2">
        {repeat(6, (index) => (
          <Block key={index} className="h-[74px] rounded-lg" />
        ))}
      </div>
    </Page>
  );
}

export function ListSkeleton() {
  return (
    <Page>
      <div className="divide-y rounded-lg border">
        {repeat(5, (index) => (
          <div key={index} className="space-y-2 p-4">
            <Block className="h-4 w-1/2" />
            <Block className="h-3 w-1/3" />
          </div>
        ))}
      </div>
    </Page>
  );
}

export function FormSkeleton() {
  return (
    <Page>
      <div className="space-y-5">
        {repeat(6, (index) => (
          <div key={index} className="space-y-1.5">
            <Block className="h-4 w-28" />
            <Block className="h-[38px]" />
          </div>
        ))}
      </div>
    </Page>
  );
}
