import { useId, type DetailedHTMLProps, type InputHTMLAttributes } from "react";
import { cn } from "../../utils/cn";

interface SliderProps extends Omit<DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>, 'type'> {
    label: string;
    value: number;
    min: number;
    max: number;
    unit: string;
    color?: "blue" | "emerald" | "rose" | "amber" | "purple";
}

const bgMap = {
    blue: "bg-blue-500",
    emerald: "bg-emerald-500",
    rose: "bg-rose-500",
    amber: "bg-amber-500",
    purple: "bg-purple-500",
};

const chipMap = {
    blue: "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-200",
    emerald: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200",
    rose: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200",
    amber: "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200",
    purple: "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-200",
};

export const Slider = ({ label, value, min, max, unit, color = "emerald", className, id, ...props }: SliderProps) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
    const formattedValue = `${value.toLocaleString("en-US")} ${unit}`;

    return (
        <div className={cn("flex flex-col gap-2 w-full", className)}>
            <div className="flex justify-between items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300">
                <label htmlFor={inputId} className="cursor-pointer">
                    {label}
                </label>
                <span dir="ltr" className={cn("shrink-0 px-2 py-1 rounded-md shadow-sm text-xs", chipMap[color])}>
                    {formattedValue}
                </span>
            </div>

            <div
                dir="ltr"
                className="relative w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-emerald-600 has-[input:focus-visible]:ring-offset-2 dark:has-[input:focus-visible]:ring-offset-slate-900"
            >
                <div
                    className={cn("absolute top-0 left-0 h-full rounded-full transition-all duration-300", bgMap[color])}
                    style={{ width: `${percentage}%` }}
                />
                <input
                    id={inputId}
                    type="range"
                    min={min}
                    max={max}
                    value={value}
                    aria-valuetext={formattedValue}
                    className="absolute inset-x-0 -top-2 h-6 w-full opacity-0 cursor-pointer"
                    {...props}
                />
                {/* Custom thumb */}
                <div
                    className={cn(
                        "absolute top-1/2 -mt-2.5 -ml-2.5 w-5 h-5 rounded-full shadow-md border-2 border-white pointer-events-none transition-transform duration-200",
                        bgMap[color]
                    )}
                    style={{ left: `calc(${percentage}%)`, transform: "translate(-50%, 0)" }}
                />
            </div>
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
                <span>{min}</span>
                <span>{max}</span>
            </div>
        </div>
    );
};
