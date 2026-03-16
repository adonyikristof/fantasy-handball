import { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { authApiRequest } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Zap, Users, Trophy, Clock } from "lucide-react";

function MatchStatusBadge({ status }: { status: string }) {
  if (status === "LIVE") {
    return (
      <Badge className="bg-destructive/20 text-destructive border-0 animate-pulse-live text-xs" data-testid="badge-live">
        🔴 {t("live.match.live")}
      </Badge>
    );
  }
  if (status === "FINISHED") {
    return <Badge variant="secondary" className="text-xs">VÉGE</Badge>;
  }
  return <Badge variant="outline" className="text-xs text-muted-foreground">TERVEZETT</Badge>;
}

export default function LivePage() {
  const { token } = useAuth();
  const { t } = useI18n();
  const [autoRefresh, setAutoRefresh] = useState(true);

  const { data: team, isLoading: teamLoading } = useQuery({
    queryKey: ["/api/fantasy/team"],
    queryFn: async () => {
      const res = await authApiRequest("GET", "/api/fantasy/team?seasonId=1", token);
      return res.json();
    },
  });

  const { data: matches, isLoading: matchesLoading } = useQuery({
    queryKey: ["/api/matches", "live"],
    queryFn: async () => {
      const res = await authApiRequest("GET", "/api/matches?gameweekId=1", token);
      return res.json();
    },
    refetchInterval: autoRefresh ? 30000 : false,
  });

  // Live points simulation for LIVE matches
  const [livePoints, setLivePoints] = useState<Record<number, number>>({});

  useEffect(() => {
    if (!team?.slots) return;
    // Initialise live points
    const initial: Record<number, number> = {};
    team.slots.forEach((s: any) => {
      initial[s.playerId] = Math.floor(Math.random() * 12);
    });
    setLivePoints(initial);

    const interval = setInterval(() => {
      setLivePoints(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(key => {
          const id = parseInt(key);
          // Randomly adjust points for "live" feel
          if (Math.random() < 0.3) {
            next[id] = Math.max(0, next[id] + (Math.random() < 0.7 ? 1 : -1));
          }
        });
        return next;
      });
    }, 30000);

    return () => clearInterval(interval);
  }, [team?.slots]);

  const totalLivePoints = Object.values(livePoints).reduce((a, b) => a + b, 0);
  const liveMatches = matches?.filter((m: any) => m.status === "LIVE") || [];

  if (teamLoading || matchesLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Zap className="h-5 w-5 text-secondary" /> {t("live.title")}
        </h1>
        <Badge variant="outline" className="text-xs">
          {t("live.autoRefresh")}: {autoRefresh ? t("live.autoRefresh.on") : t("live.autoRefresh.off")}
        </Badge>
      </div>

      {/* Live Match Ticker */}
      {liveMatches.length > 0 && (
        <div className="overflow-x-auto">
          <div className="flex gap-2 pb-2">
            {liveMatches.map((m: any) => (
              <div key={m.id} className="flex items-center gap-2 bg-card border border-destructive/30 rounded-lg px-3 py-2 whitespace-nowrap text-sm">
                <span className="font-medium">{m.homeClub?.name?.split(" ")[0]}</span>
                <span className="text-primary font-bold">{m.homeScore}-{m.awayScore}</span>
                <span className="font-medium">{m.awayClub?.name?.split(" ")[0]}</span>
                <Badge className="bg-destructive/20 text-destructive border-0 animate-pulse-live text-[10px]">LIVE</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Total Live Points */}
      <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
        <CardContent className="py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Trophy className="h-6 w-6 text-primary" />
            <div>
              <div className="text-sm text-muted-foreground">Forduló élő pontszám</div>
              <div className="text-2xl font-bold text-foreground" data-testid="text-live-total">{totalLivePoints}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Csapatnév</div>
            <div className="text-sm font-semibold text-foreground">{team?.name || "—"}</div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="team" className="w-full">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="team" data-testid="tab-my-team">
            <Users className="h-4 w-4 mr-1" /> {t("live.tabs.myTeam")}
          </TabsTrigger>
          <TabsTrigger value="matches" data-testid="tab-matches">
            <Zap className="h-4 w-4 mr-1" /> {t("live.tabs.matches")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="team">
          <Card className="bg-card border-border">
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-left py-3 px-4">Játékos</th>
                    <th className="text-left py-3 px-2">Klub</th>
                    <th className="text-center py-3 px-2">Pozíció</th>
                    <th className="text-center py-3 px-2">Pont</th>
                    <th className="text-center py-3 px-2">Státusz</th>
                  </tr>
                </thead>
                <tbody>
                  {team?.slots?.map((s: any) => {
                    const pts = livePoints[s.playerId] || 0;
                    const isLive = Math.random() > 0.5; // Simulate some being in LIVE matches
                    return (
                      <tr key={s.playerId} className="border-b border-border/50 hover:bg-muted/10" data-testid={`row-live-player-${s.playerId}`}>
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-2">
                            {s.isCaptain && <span className="text-yellow-400 text-xs font-bold">(C)</span>}
                            {s.isViceCaptain && <span className="text-secondary text-xs font-bold">(V)</span>}
                            <span className="font-medium">{s.player?.firstName} {s.player?.lastName}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-muted-foreground text-xs">{s.club?.name || "—"}</td>
                        <td className="py-2.5 px-2 text-center">
                          <Badge variant="outline" className="text-xs font-mono">{s.player?.position}</Badge>
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          <span className={`font-mono font-bold ${pts > 5 ? "text-green-400" : pts > 0 ? "text-foreground" : "text-muted-foreground"}`}>
                            {s.isCaptain ? pts * 2 : pts}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          {s.role === "BENCH" ? (
                            <Badge variant="outline" className="text-xs text-muted-foreground">Kispad</Badge>
                          ) : isLive ? (
                            <div className="flex items-center justify-center gap-1">
                              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                              <span className="text-xs text-green-400">Játékban</span>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-muted/20">
                    <td colSpan={3} className="py-3 px-4 text-sm font-semibold">Összesen</td>
                    <td className="py-3 px-2 text-center font-mono font-bold text-primary text-lg" data-testid="text-live-total-footer">
                      {totalLivePoints}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="matches">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matches?.map((m: any) => (
              <Card key={m.id} className={`bg-card border-border ${m.status === "LIVE" ? "border-destructive/30" : ""}`}>
                <CardContent className="py-4">
                  <div className="flex items-center justify-between mb-3">
                    <MatchStatusBadge status={m.status} />
                    {m.status === "SCHEDULED" && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(m.startTime).toLocaleDateString("hu-HU", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex-1 text-right">
                      <div className="font-semibold text-foreground text-sm">{m.homeClub?.name}</div>
                      <div className="text-xs text-muted-foreground">{m.homeClub?.country}</div>
                    </div>
                    <div className="mx-4 text-center min-w-[80px]">
                      {m.status !== "SCHEDULED" ? (
                        <div className="text-2xl font-bold text-foreground">
                          <span>{m.homeScore}</span>
                          <span className="text-muted-foreground mx-1">-</span>
                          <span>{m.awayScore}</span>
                        </div>
                      ) : (
                        <div className="text-lg text-muted-foreground font-semibold">vs</div>
                      )}
                    </div>
                    <div className="flex-1 text-left">
                      <div className="font-semibold text-foreground text-sm">{m.awayClub?.name}</div>
                      <div className="text-xs text-muted-foreground">{m.awayClub?.country}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
