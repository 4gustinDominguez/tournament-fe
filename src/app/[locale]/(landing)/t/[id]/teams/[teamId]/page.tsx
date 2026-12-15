"use client";

import { use, useEffect, useState } from "react";
import { ArrowLeft, Shield, Shirt, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { TeamCrest } from "@/components/TeamCrest";
import { PublicTeamProfile } from "@/modules/tournament/domain/public-team-profile";
import { Tournament } from "@/modules/tournament/domain/tournament";
import { useTournamentContext } from "@/sections/tournaments/tournaments-context";

interface PublicTeamData {
  tournament: Tournament;
  profile: PublicTeamProfile;
}

export default function PublicTeamPage(props: {
  params: Promise<{ id: string; teamId: string }>;
}) {
  const params = use(props.params);
  const t = useTranslations("PublicTeam");
  const { getTournamentBySlug, getTournamentById, getPublicTeamProfile } =
    useTournamentContext();
  const [data, setData] = useState<PublicTeamData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadTeam() {
      setLoading(true);
      try {
        const tournament =
          (await getTournamentBySlug(params.id)) ??
          (await getTournamentById(params.id));
        if (!tournament) {
          if (active) setData(null);
          return;
        }

        const profile = await getPublicTeamProfile(tournament.id, params.teamId);
        if (active) {
          setData(profile ? { tournament, profile } : null);
        }
      } catch (error) {
        console.error("Error loading public team profile:", error);
        if (active) setData(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTeam();
    return () => {
      active = false;
    };
  }, [
    getPublicTeamProfile,
    getTournamentById,
    getTournamentBySlug,
    params.id,
    params.teamId,
  ]);

  if (loading) {
    return (
      <main className="min-h-screen bg-neutral-50">
        <div className="bg-night-900 px-4 py-16">
          <Skeleton className="mx-auto h-52 max-w-5xl rounded-3xl bg-white/10" />
        </div>
        <div className="container mx-auto space-y-4 px-4 py-12">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="grid min-h-[65vh] place-items-center bg-neutral-50 px-4 text-center">
        <div>
          <Shield className="mx-auto mb-4 h-12 w-12 text-neutral-300" />
          <h1 className="font-display text-3xl font-black text-foreground">
            {t("notFoundTitle")}
          </h1>
          <p className="mt-2 text-muted-foreground">{t("notFoundText")}</p>
        </div>
      </main>
    );
  }

  const tournamentPath = data.tournament.slug || data.tournament.id;

  return (
    <main className="min-h-screen bg-neutral-50">
      <header className="relative overflow-hidden bg-night-900 px-4 pb-14 pt-8 text-white md:pb-20">
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="container relative mx-auto max-w-5xl">
          <Link
            href={`/t/${tournamentPath}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-bold text-night-100 transition-colors hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("backToTournament")}
          </Link>

          <div className="mt-12 flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
            <div className="grid h-24 w-24 shrink-0 place-items-center rounded-3xl border border-white/10 bg-white/5 p-3 shadow-elevated">
              <TeamCrest
                crestId={data.profile.team.crestUrl}
                teamName={data.profile.team.name}
                size={72}
              />
            </div>
            <div>
              <p className="eyebrow text-xs uppercase tracking-[0.22em] text-brand-300">
                {data.tournament.name}
              </p>
              <h1 className="mt-2 font-display text-4xl font-black tracking-tight md:text-6xl">
                {data.profile.team.name}
              </h1>
              <p className="mt-3 text-night-200">{t("teamProfile")}</p>
            </div>
          </div>
        </div>
      </header>

      <section className="container mx-auto max-w-5xl px-4 py-12 md:py-16">
        <div className="mb-6 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-xs uppercase tracking-[0.2em] text-brand-700">
              {t("rosterEyebrow")}
            </p>
            <h2 className="mt-2 font-display text-3xl font-black text-foreground">
              {t("rosterTitle")}
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full bg-brand-50 px-4 py-2 text-sm font-bold text-brand-800 sm:self-auto">
            <Users className="h-4 w-4" />
            {t("playerCount", { count: data.profile.players.length })}
          </div>
        </div>

        {data.profile.players.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-12 text-center text-muted-foreground">
            {t("emptyRoster")}
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {data.profile.players.map((player, index) => (
              <li
                key={`${player.displayName}-${index}`}
                className="flex items-center gap-4 rounded-2xl border border-border bg-white p-4 shadow-card transition-shadow hover:shadow-elevated"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-neutral-100 font-display text-lg font-black text-neutral-700">
                  {player.dorsal ?? <Shirt className="h-5 w-5" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold text-foreground">
                    {player.displayName}
                  </span>
                  {player.position && (
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {player.position}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
          {t("privacyNote")}
        </p>
      </section>
    </main>
  );
}
