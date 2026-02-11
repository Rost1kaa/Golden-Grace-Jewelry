type TimelineStep = {
  title: string;
  description: string;
};

type Props = {
  steps: TimelineStep[];
};

export function ShippingTimeline({ steps }: Props) {
  return (
    <ol className="space-y-3 sm:space-y-4">
      {steps.map((step, index) => (
        <li key={step.title} className="grid grid-cols-[30px_1fr] gap-2.5 sm:grid-cols-[32px_1fr] sm:gap-3">
          <div className="flex flex-col items-center">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary sm:h-8 sm:w-8 sm:text-sm">
              {index + 1}
            </div>
            {index < steps.length - 1 ? <div className="mt-2 h-full w-px bg-border" /> : null}
          </div>
          <div className="pb-3 sm:pb-4">
            <h3 className="text-sm font-medium sm:text-base">{step.title}</h3>
            <p className="mt-1 text-sm text-foreground/75">{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
