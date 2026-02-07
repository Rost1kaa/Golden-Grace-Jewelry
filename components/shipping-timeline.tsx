type TimelineStep = {
  title: string;
  description: string;
};

type Props = {
  steps: TimelineStep[];
};

export function ShippingTimeline({ steps }: Props) {
  return (
    <ol className="space-y-4">
      {steps.map((step, index) => (
        <li key={step.title} className="grid grid-cols-[32px_1fr] gap-3">
          <div className="flex flex-col items-center">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
              {index + 1}
            </div>
            {index < steps.length - 1 ? <div className="mt-2 h-full w-px bg-border" /> : null}
          </div>
          <div className="pb-4">
            <h3 className="font-medium">{step.title}</h3>
            <p className="mt-1 text-sm text-foreground/75">{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
