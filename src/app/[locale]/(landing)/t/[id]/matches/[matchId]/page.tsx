"use client";

import { use, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowLeftRight,
  CalendarDays,
  CircleDot,
  Clock3,
  MapPin,
  Square,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { TeamCrest } from "@/components/TeamCrest";
import { PublicMatchDetails } from "@/modules/tournament/domain/public-match-details";
import { Tournament } from "@/modules/tournament/domain/tournament";
import { useTournamentContext } from "@/sections/tournaments/tournaments-context";

interface PublicMatchData {
  tournament: Tournament;
  match: PublicMatchDetails;
}

function formatElapsed(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export default function PublicMatchPage(props: {
  params: Promise<{ id: string; matchId: string }>;
}) {
  const params = use(props.params);
  const t = useTranslations("PublicMatch");
  const tCommon = useTranslations("Common.status");
  const {
    getTournamentBySlug,
    getTournamentById,
    getPublicMatchDetails,
  } = useTournamentContext();
  const [data, setData] = useState<PublicMatchData | null>(null);
  const [loading, setLoading] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadMatch() {
      setLoading(true);
      try {
        const tournament =
          (await getTournamentBySlug(params.id)) ??
          (await getTournamentById(params.id));
        if (!tournament) {
          if (active) setData(null);
          return;
        }

        const match = await getPublicMatchDetails(tournament.id, params.matchId);
        if (active) {
          setData(match ? { tournament, match } : null);
          setElapsedSeconds(match?.timerElapsedSeconds ?? 0);
        }
      } catch (error) {
        console.error("Error loading public match details:", error);
        if (active) setData(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMatch();
    return () => {
      active = false;
    };
  }, [
    getPublicMatchDetails,
    getTournamentById,
    getTournamentBySlug,
    params.id,
    params.matchId,
  ]);

  useEffect(() => {
    if (!data?.match.timerRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [data?.match.id, data?.match.timerRunning]);

  if (loading) {
    return (
      <main className="min-h-screen bg-neutral-50">
        <div className="bg-night-900 px-4 py-16">
          <Skeleton className="mx-auto h-64 max-w-5xl rounded-3xl bg-white/10" />
        </div>
        <div className="container mx-auto max-w-5xl space-y-4 px-4 py-12">
          <Skeleton className="h-10 w-72" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="grid min-h-[65vh] place-items-center bg-neutral-50 px-4 text-center">
        <div>
          <CircleDot className="mx-auto mb-4 h-12 w-12 text-neutral-300" />
          <h1 className="font-display text-3xl font-black text-foreground">
            {t("notFoundTitle")}
          </h1>
          <p className="mt-2 text-muted-foreground">{t("notFoundText")}</p>
        </div>
      </main>
    );
  }

  const { match, tournament } = data;
  const tournamentPath = tournament.slug || tournament.id;
  const statusLabel =
    match.status === "live"
      ? tCommon("live")
      : match.status === "completed"
        ? tCommon("completed")
        : tCommon("scheduled");
  const incidents = [...match.incidents].sort((a, b) => a.minute - b.minute);
  const showEmptyEvents = incidents.length === 0;

  return (
    <main className="min-h-screen bg-neutral-50">
      <header className="relative overflow-hidden bg-night-900 px-4 pb-16 pt-8 text-white md:pb-20">
        <div className="pointer-events-none absolute -left-24 -top-36 h-96 w-96 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="container relative mx-auto max-w-5xl">
          <Link
            href={`/t/${tournamentPath}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-bold text-night-100 transition-colors hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("backToTournament")}
          </Link>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-sm text-night-200">
            {match.roundName && (
              <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 font-bold">
                {match.roundName}
              </span>
            )}
            <span
              className={`rounded-full px-4 py-2 text-xs font-black uppercase tracking-[0.16em] ${
                match.status === "live"
                  ? "bg-red-500/15 text-red-200 ring-1 ring-red-400/30"
                  : match.status === "completed"
                    ? "bg-brand-500/15 text-brand-200 ring-1 ring-brand-400/30"
                    : "bg-white/10 text-night-100 ring-1 ring-white/15"
              }`}
            >
              {statusLabel}
            </span>
          </div>

          <div className="mt-10 grid grid-cols-[1fr,auto,1fr] items-center gap-3 md:gap-10">
            <Link
              href={`/t/${tournamentPath}/teams/${match.homeTeam.id}`}
              className="group flex min-w-0 flex-col items-center gap-3 text-center"
            >
              <span className="grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-white/5 p-2 transition-colors group-hover:bg-white/10 sm:h-20 sm:w-20">
                <TeamCrest
                  crestId={match.homeTeam.crestUrl}
                  teamName={match.homeTeam.name}
                  size={56}
                />
              </span>
              <span className="max-w-full truncate font-display text-lg font-black text-white group-hover:text-brand-200 sm:text-2xl md:text-3xl">
                {match.homeTeam.name}
              </span>
            </Link>

            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 sm:gap-5 sm:px-7 sm:py-4">
                <span className="font-display text-4xl font-black tabular-nums sm:text-6xl">
                  {match.result?.scoreA ?? "–"}
                </span>
                <span className="text-xs font-black tracking-[0.24em] text-night-300">
                  {t("versus")}
                </span>
                <span className="font-display text-4xl font-black tabular-nums sm:text-6xl">
                  {match.result?.scoreB ?? "–"}
                </span>
              </div>
              {match.status === "live" && match.timerRunning && (
                <span className="inline-flex items-center gap-2 font-mono text-sm font-bold text-red-200">
                  <Clock3 className="h-4 w-4" />
                  {formatElapsed(elapsedSeconds)}
                </span>
              )}
            </div>

            <Link
              href={`/t/${tournamentPath}/teams/${match.awayTeam.id}`}
              className="group flex min-w-0 flex-col items-center gap-3 text-center"
            >
              <span className="grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-white/5 p-2 transition-colors group-hover:bg-white/10 sm:h-20 sm:w-20">
                <TeamCrest
                  crestId={match.awayTeam.crestUrl}
                  teamName={match.awayTeam.name}
                  size={56}
                />
              </span>
              <span className="max-w-full truncate font-display text-lg font-black text-white group-hover:text-brand-200 sm:text-2xl md:text-3xl">
                {match.awayTeam.name}
              </span>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-night-200">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-brand-300" />
              {new Date(match.date).toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-amber-300" />
              {tournament.location || t("venueTbd")}
            </span>
          </div>
        </div>
      </header>

      <section className="container mx-auto max-w-4xl px-4 py-12 md:py-16">
        <div className="mb-6 border-b border-border pb-5">
          <p className="eyebrow text-xs uppercase tracking-[0.2em] text-brand-700">
            {t("eventsEyebrow")}
          </p>
          <h2 className="mt-2 font-display text-3xl font-black text-foreground">
            {t("eventsTitle")}
          </h2>
        </div>

        {showEmptyEvents ? (
          <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-12 text-center text-muted-foreground">
            {match.status === "scheduled"
              ? t("noEventsScheduled")
              : t("noEventsRecorded")}
          </div>
        ) : (
          <ol className="relative space-y-3 before:absolute before:bottom-4 before:left-[27px] before:top-4 before:w-px before:bg-border">
            {incidents.map((incident, index) => {
              const team =
                incident.team === "home" ? match.homeTeam : match.awayTeam;
              const icon =
                incident.type === "GOAL" ? (
                  <CircleDot className="h-4 w-4 text-brand-600" />
                ) : incident.type === "YELLOW_CARD" ? (
                  <Square className="h-4 w-4 rotate-45 fill-amber-400 text-amber-500" />
                ) : incident.type === "RED_CARD" ? (
                  <Square className="h-4 w-4 rotate-45 fill-red-500 text-red-600" />
                ) : (
                  <ArrowLeftRight className="h-4 w-4 text-sky-600" />
                );
              const eventLabel =
                incident.type === "GOAL"
                  ? t("goal")
                  : incident.type === "YELLOW_CARD"
                    ? t("yellowCard")
                    : incident.type === "RED_CARD"
                      ? t("redCard")
                      : t("substitution");

              return (
                <li
                  key={`${incident.minute}-${incident.team}-${index}`}
                  className="relative flex items-center gap-4 rounded-2xl border border-border bg-white p-4 shadow-card"
                >
                  <span className="relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-border bg-white">
                    {icon}
                  </span>
                  <span className="w-12 shrink-0 font-mono text-sm font-black tabular-nums text-muted-foreground">
                    {incident.minute}&apos;
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-foreground">
                      {incident.playerName || t("unknownPlayer")}
                    </span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">
                      {eventLabel} · {team.name}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </main>
  );
}
