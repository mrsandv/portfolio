"use client";

import { ExternalLink, Filter, Globe, Layers, Lock, Terminal } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { FaGithub } from "react-icons/fa6";
import { useLocale } from "@/components/locale-provider";
import { Badge } from "@/components/ui/badge";
import { cellEntrance } from "@/lib/animations";
import type { HighlightedProject } from "@/lib/highlight";
import type { ProjectKind } from "@/lib/projects";
import { type Translations, translations } from "@/lib/translations";
import type { SiteSettings } from "@/lib/types";

const projectVariants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 },
  transition: { duration: 0.3, ease: "easeOut" as const },
};

const KIND_FILTERS: ("all" | ProjectKind)[] = ["all", "snippet", "client", "open"];

export function BentoPortfolio({
  projects,
  settings,
}: {
  projects: HighlightedProject[];
  settings?: SiteSettings | null;
}) {
  const language = useLocale();
  const t = translations[language].portfolio;
  const common = translations[language].common;
  const [activeKind, setActiveKind] = useState<"all" | ProjectKind>("all");

  const current = settings ?? null;
  const sectionTitle = current?.portfolioTitle || t.title;
  const sectionDescription = current?.portfolioDescription || t.description;

  const filteredProjects = projects.filter(
    (p: HighlightedProject) => activeKind === "all" || p.kind === activeKind,
  );

  return (
    <section id="work" className="px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <motion.div
            {...cellEntrance(0)}
            className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm md:col-span-4 md:flex-row md:items-center md:p-8"
          >
            <div className="rounded-xl bg-primary/10 p-3 text-primary">
              <Layers className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
                {sectionTitle}
              </h2>
              <p className="text-muted-foreground">{sectionDescription}</p>
            </div>
          </motion.div>

          <motion.div
            {...cellEntrance(0.05)}
            className="rounded-2xl border border-border bg-card p-4 shadow-sm md:col-span-4"
          >
            <FilterRow
              icon={<Filter className="h-3 w-3" />}
              label={t.filterByKind}
              options={KIND_FILTERS}
              active={activeKind}
              onSelect={setActiveKind}
              renderLabel={(kind) => t.kinds[kind as keyof typeof t.kinds]}
            />
          </motion.div>

          <AnimatePresence mode="popLayout">
            {filteredProjects.length > 0 ? (
              filteredProjects.map((project, index) => (
                <ProjectCell
                  key={project.id}
                  project={project}
                  index={index}
                  t={t}
                  common={common}
                />
              ))
            ) : (
              <motion.div
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="md:col-span-4 flex flex-col items-center justify-center py-20 rounded-2xl border border-dashed border-border"
              >
                <div className="rounded-full bg-secondary p-4 mb-4">
                  <Terminal className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground font-mono text-sm">{t.empty}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function FilterRow<T extends string>({
  icon,
  label,
  options,
  active,
  onSelect,
  renderLabel,
}: {
  icon: React.ReactNode;
  label: string;
  options: readonly T[];
  active: T;
  onSelect: (value: T) => void;
  renderLabel: (value: T) => string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="mr-1 flex items-center gap-2 px-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      {options.map((option) => (
        <button
          type="button"
          key={option}
          onClick={() => onSelect(option)}
          className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all ${
            active === option
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
          }`}
        >
          {renderLabel(option)}
        </button>
      ))}
    </div>
  );
}

function ProjectCell({
  project,
  index,
  t,
  common,
}: {
  project: HighlightedProject;
  index: number;
  t: Translations["portfolio"];
  common: Translations["common"];
}) {
  const [showCli, setShowCli] = useState(false);
  const baseDelay = 0.1 + index * 0.05;
  const isLarge = project.size === "large";
  const isMedium = project.size === "medium";

  return (
    <motion.div
      layout
      {...projectVariants}
      transition={{ ...projectVariants.transition, delay: baseDelay }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:border-primary/40 ${
        isLarge ? "md:col-span-2 md:row-span-2" : isMedium ? "md:col-span-2" : "md:col-span-1"
      }`}
    >
      <ProjectMedia project={project} t={t} showCli={showCli} />

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="text-xl font-bold text-foreground">{project.title}</h3>
          <Badge variant="secondary" className="font-mono text-[10px] shrink-0">
            {project.status}
          </Badge>
        </div>
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">{project.description}</p>

        <div className="mb-6 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-secondary/50 px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-auto">
          <ProjectActions
            project={project}
            t={t}
            common={common}
            showCli={showCli}
            onToggleCli={() => setShowCli((s) => !s)}
          />
        </div>
      </div>
    </motion.div>
  );
}

function ProjectMedia({
  project,
  t,
  showCli = false,
}: {
  project: HighlightedProject;
  t: Translations["portfolio"];
  showCli?: boolean;
}) {
  if (project.kind === "snippet") {
    return (
      <div className="overflow-hidden bg-card">
        <div className="flex items-center justify-between border-b border-border px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          <span>{project.language}</span>
          <span>{t.labels.snippet}</span>
        </div>
        <div
          className="overflow-x-auto p-4 text-[12px] leading-relaxed [&_pre]:!bg-transparent [&_pre]:!p-0 max-md:[&_pre]:whitespace-pre-wrap max-md:[&_pre]:break-all"
          dangerouslySetInnerHTML={{ __html: project.codeHtml }}
        />
        {project.output && (
          <div className="border-t border-border bg-black/20 px-4 py-2 font-mono text-[11px] text-emerald-300">
            <span className="text-muted-foreground">▶ {t.labels.output}: </span>
            {project.output}
          </div>
        )}
      </div>
    );
  }

  if (project.kind === "client") {
    return (
      <div className="relative aspect-video w-full bg-secondary">
        <Image
          src={project.screenshot}
          alt={project.title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        <div className="absolute top-3 left-3">
          <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm text-[10px]">
            <Lock className="mr-1 h-3 w-3" />
            {t.labels.privateRepo}
          </Badge>
        </div>
      </div>
    );
  }

  if (project.kind === "open") {
    if (showCli && project.cliHtml) {
      return (
        <div className="overflow-hidden bg-card">
          <div className="flex items-center gap-2 border-b border-border px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            <Terminal className="h-3 w-3" />
            <span>{t.labels.install}</span>
          </div>
          <div
            className="overflow-x-auto p-4 text-[12px] leading-relaxed [&_pre]:!bg-transparent [&_pre]:!p-0 max-md:[&_pre]:whitespace-pre-wrap max-md:[&_pre]:break-all"
            dangerouslySetInnerHTML={{ __html: project.cliHtml }}
          />
        </div>
      );
    }
    if (project.screenshot) {
      return (
        <div className="relative aspect-video w-full bg-secondary">
          <Image
            src={project.screenshot}
            alt={project.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      );
    }
    if (project.cliHtml) {
      return (
        <div className="overflow-hidden bg-card">
          <div className="flex items-center gap-2 border-b border-border px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            <Terminal className="h-3 w-3" />
            <span>{t.labels.install}</span>
          </div>
          <div
            className="overflow-x-auto p-4 text-[12px] leading-relaxed [&_pre]:!bg-transparent [&_pre]:!p-0 max-md:[&_pre]:whitespace-pre-wrap max-md:[&_pre]:break-all"
            dangerouslySetInnerHTML={{ __html: project.cliHtml }}
          />
        </div>
      );
    }
  }

  return null;
}

function ProjectActions({
  project,
  t,
  common,
  showCli = false,
  onToggleCli,
}: {
  project: HighlightedProject;
  t: Translations["portfolio"];
  common: Translations["common"];
  showCli?: boolean;
  onToggleCli?: () => void;
}) {
  if (project.isComingSoon) {
    return (
      <div className="flex items-center gap-2 text-sm font-bold text-accent">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
        </span>
        <span>{t.comingSoon}</span>
      </div>
    );
  }

  if (project.kind === "client") {
    return (
      <a
        href={project.liveUrl}
        data-umami-event="project-click"
        data-umami-event-project={project.id}
        data-umami-event-target="live"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 text-sm font-bold text-accent transition-colors hover:text-accent/80"
      >
        <Globe className="h-4 w-4" />
        <span>{t.labels.viewLive}</span>
        <ExternalLink className="h-3 w-3" />
      </a>
    );
  }

  if (project.kind === "open") {
    const showInstallToggle = !project.demoUrl && project.cliHtml && onToggleCli;
    return (
      <div className="flex flex-wrap items-center gap-4">
        {project.demoUrl && (
          <a
            href={project.demoUrl}
            data-umami-event="project-click"
            data-umami-event-project={project.id}
            data-umami-event-target="demo"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm font-bold text-accent transition-colors hover:text-accent/80"
          >
            <Globe className="h-4 w-4" />
            <span>{t.labels.viewDemo}</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
        {showInstallToggle && (
          <button
            type="button"
            onClick={onToggleCli}
            data-umami-event="project-click"
            data-umami-event-project={project.id}
            data-umami-event-target="install"
            className={`flex cursor-pointer items-center gap-1.5 text-sm font-bold transition-colors ${
              showCli ? "text-foreground" : "text-accent hover:text-accent/80"
            }`}
          >
            <Terminal className="h-4 w-4" />
            <span>{t.labels.install}</span>
          </button>
        )}
        <a
          href={project.repoUrl}
          data-umami-event="project-click"
          data-umami-event-project={project.id}
          data-umami-event-target="repo"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
        >
          <FaGithub className="h-4 w-4" />
          <span>{t.labels.viewRepo}</span>
        </a>
      </div>
    );
  }

  return (
    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
      {common.source}
    </span>
  );
}
