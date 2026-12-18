import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/ui/BackLink";
import { h1 } from "@/components/ui/styles";
import { Screen } from "@/components/ui/Screen";
import { getOpportunity, sampleOpportunities } from "@/lib/sample-data";
import { DetailStatus } from "./DetailStatus";

export function generateStaticParams() {
  return sampleOpportunities.map((o) => ({ id: o.id }));
}

export async function generateMetadata({ params }: PageProps<"/opportunities/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getOpportunity(id)?.name ?? "Opportunity" };
}

// B · Opportunity detail
export default async function OpportunityPage({ params }: PageProps<"/opportunities/[id]">) {
  const { id } = await params;
  const opp = getOpportunity(id);
  if (!opp) notFound();

  return (
    <Screen className="px-4 pt-3 pb-6">
      <div className="flex items-center justify-between">
        <BackLink href={opp.applied ? "/applied" : "/tracker"}>{opp.applied ? "Applied" : "Tracker"}</BackLink>
        <Link href="/add/confirm" className="flex h-11 items-center px-2 font-bold text-ink hover:text-accent-press">
          Edit
        </Link>
      </div>
      <h1 className={`mt-4 ${h1}`}>{opp.name}</h1>
      <p className="mt-2 text-muted">
        {opp.type}, {opp.source}
      </p>
      <DetailStatus opp={opp} />
    </Screen>
  );
}
