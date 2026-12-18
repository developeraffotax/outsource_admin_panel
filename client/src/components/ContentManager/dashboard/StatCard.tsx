import type { ReactNode } from "react";

interface Props {
  title: string;
  value: string;
  icon: ReactNode;
  /** Tailwind background class for the icon chip, e.g. "bg-teal-600". */
  iconBg: string;
  /** Line under the value, usually a <ChangeLabel />. */
  children?: ReactNode;
}

/** Headline-number tile shared by the Dashboard and Analytics pages. */
export default function StatCard({ title, value, icon, iconBg, children }: Props) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
        {children}
      </div>
      <div
        className={`rounded-full p-3 text-white ${iconBg}`}
        style={{ fontSize: 20, lineHeight: 1 }}
      >
        {icon}
      </div>
    </div>
  );
}
