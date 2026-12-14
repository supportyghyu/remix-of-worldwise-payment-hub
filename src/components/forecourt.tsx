import type { ReactNode } from "react";
import { ArrowDown, ArrowLeftRight, Cloud, Fuel, Gauge, MonitorSmartphone, Signpost, Smartphone, Tag, type LucideIcon } from "lucide-react";
import controllerAsset from "@/assets/pts2-forecourt-controller.png.asset.json";

export function ControllerPhoto({ className = "", eager = false }: { className?: string; eager?: boolean }) {
  return <img src={controllerAsset.url} alt="PTS-2 forecourt controller board" width={333} height={321} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} className={`h-auto w-full ${className}`} />;
}

const PAY: [LucideIcon, string, string][] = [
  [MonitorSmartphone, "Livra counter terminal", "The cashier picks the pump and takes payment."],
  [Smartphone, "Handheld POS machine", "The attendant takes payment at the car."],
];
const SITE: [LucideIcon, string, string][] = [
  [Fuel, "Fuel dispensers", "Petrol, diesel, LPG and CNG pumps."],
  [Gauge, "Tank gauges", "Fuel level in every tank."],
  [Signpost, "Price signs", "Prices on the sign follow your price list."],
  [Tag, "Attendant and vehicle tags", "Shows who served each sale."],
];

function Tiles({ title, items }: { title: string; items: [LucideIcon, string, string][] }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">{title}</p>
      <ul className="mt-3 grid gap-3">
        {items.map(([Icon, name, text]) => (
          <li key={name} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl bg-secondary p-4">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-card text-primary"><Icon className="h-5 w-5" /></span>
            <span className="min-w-0"><span className="block font-semibold">{name}</span><span className="block text-sm text-muted-foreground">{text}</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Join({ children }: { children: ReactNode }) {
  return <div aria-hidden className="grid place-items-center text-primary">{children}</div>;
}

/** How a Livra petrol station is wired: payments on one side, forecourt equipment on the other, the controller between them. */
export function ForecourtDiagram() {
  return (
    <div className="rounded-[2rem] border border-border bg-card p-6 sm:p-10">
      <h2 className="text-2xl font-semibold">How the station is connected</h2>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">One PTS-2 forecourt controller sits between your Livra payment terminals and the equipment on your forecourt, so a paid sale and the fuel that left the pump are always the same record.</p>
      <div className="mt-8 grid items-center gap-5 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,0.9fr)_auto_minmax(0,1fr)]">
        <Tiles title="Payments" items={PAY} />
        <Join><ArrowLeftRight className="hidden h-6 w-6 lg:block" /><ArrowDown className="h-6 w-6 lg:hidden" /></Join>
        <div className="min-w-0 rounded-3xl bg-hero p-5 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-card/80 px-3 py-1.5 text-xs font-semibold"><Cloud className="h-4 w-4 text-primary" />Your Livra dashboard</span>
          <ArrowDown aria-hidden className="mx-auto mt-2 h-5 w-5 rotate-180 text-primary" />
          <ControllerPhoto className="mx-auto max-w-[13rem]" />
          <p className="mt-2 font-semibold">PTS-2 forecourt controller</p>
          <p className="text-sm text-secondary-foreground">About the size of a bank card. Sends every sale and tank reading to your dashboard over an encrypted connection.</p>
        </div>
        <Join><ArrowLeftRight className="hidden h-6 w-6 lg:block" /><ArrowDown className="h-6 w-6 lg:hidden" /></Join>
        <Tiles title="On the forecourt" items={SITE} />
      </div>
    </div>
  );
}
