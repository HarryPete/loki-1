"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSession } from "next-auth/react";
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  ClipboardList,
  FileText,
  GraduationCap,
  Group,
  Inbox,
  MessageSquare,
  Paperclip,
  PersonStanding,
  ScanSearch,
  ScreenShare,
  Users,
} from "lucide-react";

import {
  Badge,
  Button,
  EmptyState,
  IconTile,
  PageHero,
  SearchInput,
  Skeleton,
  SpotlightCard,
} from "../../components/fints/Index";
import WorkspaceLoader from "../../components/WorkspaceLoader";

const routes = [
  { id: 2, group: "Learning", title: "Courses", route: "/admin/courses", icon: BookOpen, roles: ["admin"], description: "Manage learning programs" },
  { id: 1, group: "Learning", title: "Batches", route: "/admin/batches", icon: Group, roles: ["admin"], description: "Manage training batches" },
  { id: 9, group: "Learning", title: "Mock Tests", route: "/admin/mock-tests", icon: FileText, roles: ["admin"], description: "Manage assessments" },
  { id: 11, group: "Learning", title: "Articles", route: "/admin/articles", icon: Paperclip, roles: ["admin", "maintainer"], description: "Manage compliance content" },
  { id: 4, group: "People", title: "Enrollments", route: "/admin/enrollments", icon: ClipboardList, roles: ["admin"], description: "Review student enrollments" },
  { id: 6, group: "People", title: "Graduates", route: "/admin/graduates", icon: GraduationCap, roles: ["admin"], description: "Manage graduate records" },
  { id: 10, group: "People", title: "Profiles", route: "/admin/profiles", icon: Users, roles: ["admin"], description: "Manage user profiles" },
  { id: 5, group: "Community and careers", title: "Forum", route: "/forum", icon: MessageSquare, roles: ["admin", "maintainer"], description: "Community activity" },
  { id: 7, group: "Community and careers", title: "Jobs", route: "/jobs", icon: Briefcase, roles: ["admin", "maintainer", "user"], description: "Career opportunities" },
  { id: 8, group: "Community and careers", title: "Post Job", route: "/admin/postJob", icon: PersonStanding, roles: ["admin", "maintainer"], description: "Publish new opportunities" },
  { id: 3, group: "Platform", title: "Display", route: "/admin/display", icon: ScreenShare, roles: ["admin"], description: "Manage platform display" },
  { id: 12, group: "Platform", title: "FINTS 360", route: "/tool", icon: ScanSearch, roles: ["admin"], description: "AML tool — screen, accounts & transactions" },
];

const ModuleCard = ({ item }) => {
  const Icon = item.icon;

  return (
    <SpotlightCard href={item.route} className="h-full min-h-44">
      <div className="flex h-full flex-col justify-between">
        
        <div className="flex items-start justify-between gap-4">
          <IconTile icon={Icon} />
          <ArrowUpRight className="size-5 text-subtle-foreground transition-transform duration-base group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-soft" strokeWidth={1.6}/>
        </div>

        <div className="mt-8">
          <h2 className="text-h4 text-foreground transition-colors duration-base group-hover:text-primary-soft">{item.title}</h2>
          <p className="mt-1.5 text-small text-muted-foreground">{item.description}</p>
        </div>

      </div>
    </SpotlightCard>
  );
};

const DashboardSkeleton = () => (
  <div className="grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {Array.from({ length: 8 }).map((_, index) => (
      <Skeleton key={index} className="h-44" />
    ))}
  </div>
);

const Dashboard = () => {
  const { data, status } = useSession();
  const [query, setQuery] = useState("");

  // Replace with data?.user?.role when role comes from the session.
  const role = "admin";
  const firstName = data?.user?.name?.split(" ")[0];
  const accessible = useMemo(
    () => routes.filter((item) => item.roles.includes(role)),
    [role]
  );

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accessible.filter(
      (item) =>
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [accessible, query]);

  if (status === "loading") return <WorkspaceLoader />;

  return (
    <div className="space-y-8">
      <PageHero
        pill={
          <>
            FINTS administration
            {role && <Badge variant="primary" className="ml-1 capitalize">{role}</Badge>}
          </>
        }
        title="Admin"
        highlight="workspace."
        description={
          firstName
            ? `Welcome back, ${firstName}. Manage the platform, content, assessments and community.`
            : "Manage the platform, content, assessments and community."
        }
        action={<SearchInput className="w-full lg:max-w-sm" value={query} onChange={setQuery} placeholder="Jump to a module" shortcut="/" />}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {filteredModules.map((item, index) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{
                duration: 0.4,
                delay: Math.min(index * 0.04, 0.3),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="h-full"
            >
              <ModuleCard item={item} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {!filteredModules.length && (
        <EmptyState
          icon={Inbox}
          title={accessible.length ? `No modules match "${query}".` : "No modules are available for your role."}
          description={query ? "Try a different search term or clear the current search." : "There are currently no modules available for this account."}
          action={
            query ? (
              <Button variant="secondary" onClick={() => setQuery("")}>
                Clear search
              </Button>
            ) : undefined
          }
        />
      )}

    </div>
  );
};

export default Dashboard;