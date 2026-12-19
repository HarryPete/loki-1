"use client";

// Visual check of the whole library. Drop it at app/design/page.jsx and open /design.
import { useState } from "react";
import { BookOpen, Globe2, Inbox, Plus, Trophy, Users } from "lucide-react";
import {
  Accordion,
  Badge,
  Button,
  Chip,
  CountUp,
  EmptyState,
  ErrorState,
  IconTile,
  ListRow,
  PageShell,
  ProgressRing,
  Reveal,
  SearchInput,
  SectionHeading,
  SegmentedTabs,
  Section,
  Skeleton,
  SpotlightCard,
  StatCard,
  StatusDot,
  Surface,
  ToggleChip,
  DialogShell,
} from "@/components/fints";

const Block = ({ title, children }) => (
  <div className="space-y-4">
    <h3 className="text-h4 text-foreground">{title}</h3>
    {children}
  </div>
);

export default function DesignPage() {
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [on, setOn] = useState(true);
  const [open, setOpen] = useState(false);

  return (
    <PageShell>
      <SectionHeading
        size="page"
        pill="Design system"
        title="Component"
        highlight="library."
        description="Every piece is built from tokens, so changing a token restyles the whole site."
        actions={
          <>
            <Button arrow>Primary</Button>
            <Button variant="secondary">Secondary</Button>
          </>
        }
      />

      <div className="mt-16 space-y-16">
        <Block title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="soft">Soft</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Delete</Button>
            <Button icon={Plus}>With icon</Button>
            <Button loading>Saving</Button>
            <Button size="sm">Small</Button>
            <Button size="lg" arrow>Large</Button>
          </div>
        </Block>

        <Block title="Badges, chips and status">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="primary">Primary</Badge>
            <Badge>Neutral</Badge>
            <Badge variant="success">Completed</Badge>
            <Badge variant="warning">Unsaved</Badge>
            <Badge variant="destructive">Failed</Badge>
            <Badge variant="solid">Recommended</Badge>
            <Chip>Sanctions</Chip>
            <Chip active>KYC</Chip>
            <span className="flex items-center gap-2 text-small text-muted-foreground">
              <StatusDot tone="success" pulse /> Live
            </span>
          </div>
        </Block>

        <Block title="Controls">
          <div className="flex flex-wrap items-center gap-4">
            <SegmentedTabs
              value={tab}
              onChange={setTab}
              items={[
                { value: "all", label: "All", count: 12 },
                { value: "cams", label: "CAMS", count: 8 },
                { value: "cgss", label: "CGSS", count: 4 },
              ]}
            />
            <SearchInput value={query} onChange={setQuery} placeholder="Search modules" shortcut="/" className="w-72" />
            <ToggleChip label="Access" checked={on} onChange={setOn} />
            <Button variant="secondary" onClick={() => setOpen(true)}>Open dialog</Button>
          </div>
        </Block>

        <Block title="Cards">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SpotlightCard href="#">
              <IconTile icon={BookOpen} />
              <h3 className="mt-8 text-h4 text-foreground">Courses</h3>
              <p className="mt-1.5 text-small text-muted-foreground">Manage learning programs</p>
            </SpotlightCard>
            <StatCard icon={Globe2} value={40} label="Countries" />
            <StatCard icon={Users} value={2000} label="Achievers" index={1} />
            <StatCard icon={Trophy} value={93} suffix="%" label="Success rate" progress={93} index={2} />
          </div>
        </Block>

        <Block title="Rows, ring, accordion">
          <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
            <div className="space-y-3">
              <ListRow title="Karanvir Chouhan" subtitle="karan@example.com" edge="primary" meta={<Badge variant="primary">Access</Badge>} />
              <ListRow title="Duplicate enrollment" subtitle="Same user, twice" tone="danger" edge="strong" />
              <Accordion
                numbered
                defaultOpenId="a"
                items={[
                  { id: "a", title: "What is CAMS?", subtitle: "3 modules", content: <p>The global gold standard in AML certification.</p> },
                  { id: "b", title: "What is CGSS?", content: <p>Certified Global Sanctions Specialist.</p> },
                ]}
              />
            </div>
            <ProgressRing value={72} label="sessions done" />
          </div>
        </Block>

        <Block title="States">
          <div className="grid gap-4 lg:grid-cols-2">
            <EmptyState icon={Inbox} title="No batches yet" description="Create your first batch to get started." action={<Button icon={Plus}>New batch</Button>} />
            <ErrorState title="Couldn't load batches" onRetry={() => {}} />
          </div>
          <div className="flex items-center gap-4">
            <Skeleton className="size-12 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-48 rounded-full" />
              <Skeleton className="h-3 w-32 rounded-full" />
            </div>
          </div>
        </Block>

        <Section container={false}>
          <Reveal>
            <Surface variant="featured" radius="panel" padded="lg">
              <p className="text-stat text-foreground"><CountUp value={5000} suffix="+" /></p>
              <p className="mt-2 text-lead text-muted-foreground">Training sessions delivered.</p>
            </Surface>
          </Reveal>
        </Section>
      </div>

      <DialogShell open={open} onOpenChange={setOpen} title="Dialog shell" description="Themed dialog with an accent line."
        footer={<Button onClick={() => setOpen(false)}>Done</Button>}>
        <p className="text-small text-muted-foreground">Content goes here.</p>
      </DialogShell>
    </PageShell>
  );
}