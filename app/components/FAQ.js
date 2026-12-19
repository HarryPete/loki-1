"use client";

import { useMemo, useState } from "react";
import { Reveal } from "@/app/components/fints/Reveal";
import { Pill } from "@/app/components/fints/Pill";
import { SectionHeading } from "@/app/components/fints/SectionHeading";
import { Accordion } from "@/app/components/fints/Accordion";
import { SearchInput } from "@/app/components/fints/SearchInput";
import { SegmentedTabs } from "@/app/components/fints/SegmentedTabs";
import { Button } from "@/app/components/fints/Button";

const faqs = [
  {
    question: "What is CAMS certification?",
    answer:
      "CAMS (Certified Anti-Money Laundering Specialist) is the global gold standard in AML certifications. It demonstrates your ability to detect and prevent money laundering and terrorist financing activities. The certification is awarded by ACAMS (Association of Certified Anti-Money Laundering Specialists).",
    category: "CAMS",
  },
  {
    question: "What are the CAMS exam requirements?",
    answer:
      "To qualify for the CAMS exam, you need: a bachelor's degree and 40 qualifying credits from work experience, or 3 years of relevant work experience in financial crime prevention. The exam consists of 120 multiple-choice questions to be completed in 3.5 hours.",
    category: "CAMS",
  },
  {
    question: "How much does CAMS certification cost?",
    answer:
      "CAMS certification costs include ACAMS membership ($295) and the CAMS Package ($1,695). This includes the exam fee, study materials, and one year of ACAMS membership. Prices may vary by region and promotional offers.",
    category: "CAMS",
  },
  {
    question: "What is CGSS certification?",
    answer:
      "CGSS (Certified Global Sanctions Specialist) is a professional certification that demonstrates expertise in global sanctions compliance. It focuses on sanctions screening, risk assessment, and regulatory requirements across different jurisdictions.",
    category: "CGSS",
  },
];

const ALL = "All";
const categories = [ALL, ...new Set(faqs.map((f) => f.category))];

const FAQ = () => {
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState("");

  const counts = useMemo(
    () =>
      Object.fromEntries(
        categories.map((c) => [c, c === ALL ? faqs.length : faqs.filter((f) => f.category === c).length])
      ),
    []
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter(
      (f) =>
        (category === ALL || f.category === category) &&
        (!q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q))
    );
  }, [category, query]);

  const tabItems = categories.map((c) => ({ value: c, label: c, count: counts[c] }));

  const accordionItems = visible.map((f) => ({
    id: f.question,
    title: f.question,
    subtitle: f.category,
    content: <p className="text-small leading-7 text-muted-foreground sm:text-body">{f.answer}</p>,
  }));

  return (
    <section className="relative overflow-hidden py-12 sm:py-16 md:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(40% 40% at 15% 20%, hsl(var(--primary) / 0.09), transparent 70%)",
        }}
      />

      <div className="page-container relative">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          {/* sidebar */}
          <Reveal className="self-start lg:sticky lg:top-28">
            <SectionHeading
              pill={<Pill>FAQ</Pill>}
              title="Questions,"
              highlight="answered."
              description="Everything you need to know about FINTS certifications and learning programs."
            />

            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Search questions"
              className="mt-8"
            />

            <SegmentedTabs
              items={tabItems}
              value={category}
              onChange={setCategory}
              ariaLabel="Filter by category"
              className="mt-4"
            />
          </Reveal>

          {/* accordion */}
          <div>
            {accordionItems.length > 0 ? (
              <Accordion
                items={accordionItems}
                defaultOpenId={faqs[0].question}
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-border p-10 text-center">
                <p className="text-base text-muted-foreground">No questions match &ldquo;{query}&rdquo;.</p>
                <Button
                  variant="primary"
                  className="mt-4"
                  onClick={() => { setQuery(""); setCategory(ALL); }}
                >
                  Show all questions
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
