"use client";

import { Terminal, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useLocale } from "@/components/locale-provider";
import { cellEntrance } from "@/lib/animations";
import { resolveStackIcon, type StackItem } from "@/lib/stack";
import { translations } from "@/lib/translations";
import type { MethodologyStep, SiteSettings } from "@/lib/types";

/**
 * Brand colors near black (Next.js, Vercel, Express, Rust) vanish on the dark
 * flavors, so those icons fall back to the theme's foreground color.
 */
function iconColor(hex: string): string | undefined {
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance < 0.15 ? undefined : `#${hex}`;
}

function Stack({ items, title }: { items: StackItem[]; title?: string }) {
  const language = useLocale();
  const t = translations[language].stack;
  return (
    <div id="stack" className="space-y-6">
      <motion.div {...cellEntrance(0)} className="flex items-center gap-3">
        <Terminal className="h-5 w-5 text-primary" />
        <h2 className="text-2xl font-black tracking-tight text-foreground">{title || t.title}</h2>
      </motion.div>

      {items.length > 0 ? (
        <div className="grid grid-cols-3 gap-2 md:grid-cols-6 md:gap-3">
          {items.map((item, index) => {
            const icon = resolveStackIcon(item.slug);
            if (!icon) return null;
            return (
              <motion.div
                key={item.slug}
                {...cellEntrance(0.05 + index * 0.05)}
                className="group flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-2 py-4 shadow-sm transition-all hover:border-primary/40 md:p-6"
              >
                <div
                  style={{ color: iconColor(icon.hex) }}
                  className="mb-3 h-7 w-7 text-foreground transition-transform md:h-8 md:w-8 group-hover:scale-110 [&_svg]:h-full [&_svg]:w-full [&_path]:fill-current [&_text]:fill-current"
                  dangerouslySetInnerHTML={{ __html: icon.svg }}
                />
                <span className="text-center font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground md:text-xs">
                  {item.name}
                </span>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border py-12 flex flex-col items-center justify-center bg-card/50">
          <p className="text-muted-foreground font-mono text-sm italic">{t.empty}</p>
        </div>
      )}
    </div>
  );
}

function Process({ steps, title }: { steps: MethodologyStep[]; title?: string }) {
  const language = useLocale();
  const t = translations[language].process;

  const displaySteps =
    steps.length > 0
      ? steps
      : Object.entries(t.steps).map(([, value]) => ({
          title: value.title,
          duration: value.duration,
          description: value.description,
          order: 0,
        }));

  return (
    <div id="process" className="space-y-6">
      <motion.div {...cellEntrance(0.4)} className="flex items-center gap-3">
        <Zap className="h-5 w-5 text-primary" />
        <h2 className="text-2xl font-black tracking-tight text-foreground">{title || t.title}</h2>
      </motion.div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {displaySteps.map((step, index) => {
          return (
            <motion.div
              key={index}
              {...cellEntrance(0.45 + index * 0.05)}
              className="rounded-2xl border border-border bg-card p-8 shadow-sm transition-all hover:border-primary/40"
            >
              <div className="mb-6 font-mono text-5xl font-black leading-none text-accent/60">
                {String(index + 1).padStart(2, "0")}
              </div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xl font-bold text-foreground">{step.title}</h3>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {step.duration}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{step.description}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export function StackProcess({
  stack = [],
  methodology,
  settings,
}: {
  stack?: StackItem[];
  methodology: MethodologyStep[];
  settings?: SiteSettings | null;
}) {
  const current = settings ?? null;
  return (
    <section className="px-6 py-12">
      <div className="mx-auto max-w-7xl space-y-12">
        <Stack items={stack} title={current?.stackTitle} />
        <Process steps={methodology} title={current?.processTitle} />
      </div>
    </section>
  );
}
