import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { authApiRequest } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Trophy, Users, Zap, Clock, AlertTriangle, Star, ArrowRight,
  Calendar, TrendingUp
} from "lucide-react";

function CountdownTimer({ deadline }: { deadline: string }) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const calc = () => {
      const now = new Date().getTime();
      const target = new Date(deadline).getTime();
      const diff = target - now;
      if (diff <= 0) {
        setTimeLeft(t("dashboard.expired"));
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft(`${days}n ${hours}ó ${mins}p ${secs}mp`);
    };
    calc();
    const timer = setInterval(calc, 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  return (
    <span className="text-primary font-mono font-semibold" data-testid="text-countdown">{timeLeft}</span>
  );
}

export default function DashboardPage() {
  const { token } = useAuth();
  const { t } = useI18n();

  const { data: gameweek, isLoading: gwLoading } = useQuery({
    queryKey: ["/api/gameweeks/active"],
    queryFn: async () => {
      const res = await authApiRequest("GET", "/api/gameweeks/active", token);
      return res.json();
    },
  });

  const { data: team, isLoading: teamLoading } = useQuery({
    queryKey: ["/api/fantasy/team"],
    queryFn: async () => {
      const res = await authApiRequest("GET", "/api/fantasy/team?seasonId=1", token);
      return res.json();
    },
  });

  const { data: matches } = useQuery({
    queryKey: ["/api/matches", "dashboard"],
    queryFn: async () => {
      const res = await authApiRequest("GET", "/api/matches?gameweekId=1", token);
      return res.json();
    },
  });

  const notifications = [
    { icon: AlertTriangle, text: t("dashboard.notif.injury"), type: "warning" },
    { icon: Clock, text: t("dashboard.notif.deadline"), type: "info" },
    { icon: Star, text: t("dashboard.notif.rank"), type: "success" },
  ];

  if (gwLoading || teamLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32" />)}
        </div>
      </div>
    );
  }

  const captain = team?.slots?.find((s: any) => s.isCaptain);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground" data-testid="text-dashboard-title">
            {gameweek?.name || t("dashboard.currentRound")}
          </h1>
          <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            {t("dashboard.deadline")}: {gameweek && <CountdownTimer deadline={gameweek.deadline} />}
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/squad">
            <Button size="sm" data-testid="link-squad-builder">
              <Users className="h-4 w-4 mr-2" /> {t("dashboard.squadBuilder")}
            </Button>
          </Link>
          <Link href="/live">
            <Button size="sm" variant="secondary" data-testid="link-live-center">
              <Zap className="h-4 w-4 mr-2" /> {t("dashboard.liveCenter")}
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="pt-5 pb-4">
            <div className="text-xs text-muted-foreground mb-1">{t("dashboard.totalPoints")}</div>
            <div className="text-2xl font-bold text-foreground" data-testid="text-total-points">
              {team?.totalPoints || 0}
            </div>
            <div className="text-xs text-muted-foreground mt-1">{t("dashboard.points")}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-5 pb-4">
            <div className="text-xs text-muted-foreground mb-1">{t("dashboard.roundPoints")}</div>
            <div className="text-2xl font-bold text-secondary" data-testid="text-gw-points">47</div>
            <div className="text-xs text-muted-foreground mt-1">{t("dashboard.live")}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-5 pb-4">
            <div className="text-xs text-muted-foreground mb-1">{t("dashboard.rank")}</div>
            <div className="text-2xl font-bold text-foreground" data-testid="text-rank">
              <TrendingUp className="inline h-5 w-5 text-green-500 mr-1" />3.
            </div>
            <div className="text-xs text-muted-foreground mt-1">{t("dashboard.place")}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-5 pb-4">
            <div className="text-xs text-muted-foreground mb-1">{t("dashboard.transfers")}</div>
            <div className="text-2xl font-bold text-foreground" data-testid="text-transfers">2</div>
            <div className="text-xs text-muted-foreground mt-1">{t("dashboard.remaining")}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team Card */}
        <Card className="bg-card border-border lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Trophy className="h-4 w-4 text-primary" />
              {t("dashboard.myTeam")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("dashboard.teamName")}</span>
              <span className="font-medium" data-testid="text-team-name">{team?.name || "—"}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("dashboard.totalPts")}</span>
              <span className="font-medium">{team?.totalPoints || 0}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("dashboard.budget")}</span>
              <span className="font-medium">{team?.budget?.toFixed(1) || "100.0"}M</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("dashboard.captain")}</span>
              <span className="font-medium text-primary" data-testid="text-captain">
                {captain?.player ? `${captain.player.firstName} ${captain.player.lastName}` : "—"}
              </span>
            </div>
            <Link href="/squad">
              <Button variant="outline" size="sm" className="w-full mt-2" data-testid="link-manage-team">
                {t("dashboard.manageTeam")} <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Upcoming Matches */}
        <Card className="bg-card border-border lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4 text-secondary" />
              {t("dashboard.upcomingMatches")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {matches?.slice(0, 4).map((m: any) => (
              <div key={m.id} className="flex items-center justify-between text-sm py-1.5 border-b border-border last:border-0">
                <div className="flex-1">
                  <span className="font-medium text-foreground">{m.homeClub?.name?.split(" ")[0]}</span>
                  <span className="text-muted-foreground mx-1">vs</span>
                  <span className="font-medium text-foreground">{m.awayClub?.name?.split(" ")[0]}</span>
                </div>
                {m.status === "LIVE" ? (
                  <Badge className="bg-destructive/20 text-destructive border-0 animate-pulse-live text-xs">
                    🔴 {m.homeScore}-{m.awayScore}
                  </Badge>
                ) : m.status === "FINISHED" ? (
                  <Badge variant="secondary" className="text-xs">
                    {m.homeScore}-{m.awayScore}
                  </Badge>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    {new Date(m.startTime).toLocaleDateString("hu-HU", { month: "short", day: "numeric" })}
                  </span>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="bg-card border-border lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              {t("dashboard.notifications")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {notifications.map((n, i) => (
              <div key={i} className="flex items-start gap-3 text-sm py-1.5 border-b border-border last:border-0">
                <n.icon className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                  n.type === "warning" ? "text-yellow-500" : n.type === "success" ? "text-green-500" : "text-secondary"
                }`} />
                <span className="text-muted-foreground">{n.text}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
