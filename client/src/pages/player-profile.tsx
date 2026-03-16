import { useRoute } from "wouter";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { authApiRequest } from "@/lib/api";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import {
  Target, HandMetal, Shield, Star, AlertTriangle, UserPlus, ArrowLeft
} from "lucide-react";
import { Link } from "wouter";

const POS_COLORS: Record<string, string> = {
  GK: "bg-green-500/20 text-green-400",
  LW: "bg-blue-500/20 text-blue-400",
  RW: "bg-blue-500/20 text-blue-400",
  LB: "bg-purple-500/20 text-purple-400",
  RB: "bg-purple-500/20 text-purple-400",
  CB: "bg-yellow-500/20 text-yellow-400",
  PIVOT: "bg-red-500/20 text-red-400",
};

export default function PlayerProfilePage() {
  const [, params] = useRoute("/players/:id");
  const { token, isAuthenticated } = useAuth();
  const playerId = params?.id;

  const { data: playerData, isLoading } = useQuery({
    queryKey: ["/api/players", playerId],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/players/${playerId}`);
      return res.json();
    },
    enabled: !!playerId,
  });

  if (isLoading || !playerData) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <Skeleton className="h-48" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const player = playerData;
  const stats = player.stats || [];

  const totalGoals = stats.reduce((s: number, st: any) => s + (st.goals || 0), 0);
  const totalAssists = stats.reduce((s: number, st: any) => s + (st.assists || 0), 0);
  const totalSaves = stats.reduce((s: number, st: any) => s + (st.saves || 0), 0);
  const totalFantasyPts = stats.reduce((s: number, st: any) => s + (st.fantasyPoints || 0), 0);

  const formData = stats.slice(0, 5).map((s: any, i: number) => ({
    name: `M${i + 1}`,
    pont: s.fantasyPoints || 0,
  })).reverse();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back link */}
      <Link href="/squad">
        <Button variant="ghost" size="sm" className="text-muted-foreground" data-testid="link-back-squad">
          <ArrowLeft className="h-4 w-4 mr-1" /> Vissza a csapatépítőhöz
        </Button>
      </Link>

      {/* Hero */}
      <Card className="bg-card border-border overflow-hidden">
        <CardContent className="py-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                {player.firstName[0]}{player.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div className="text-center sm:text-left flex-1">
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-player-name">
                {player.firstName} {player.lastName}
              </h1>
              <div className="flex items-center gap-2 mt-2 justify-center sm:justify-start flex-wrap">
                <Badge className={`${POS_COLORS[player.position] || "bg-muted text-foreground"} border-0`}>
                  {player.position}
                </Badge>
                <span className="text-sm text-muted-foreground">{player.club?.name || "—"}</span>
                {player.injuryStatus && (
                  <Badge variant="destructive" className="text-xs">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    {player.injuryStatus === "OUT" ? "Kihagyja" : "Kérdéses"}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-4 mt-3 justify-center sm:justify-start">
                <div className="text-center">
                  <div className="text-lg font-bold text-primary">{player.price.toFixed(1)}M</div>
                  <div className="text-xs text-muted-foreground">Ár</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-foreground">{player.totalPoints}</div>
                  <div className="text-xs text-muted-foreground">Összpont</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-foreground">{(player.formPoints || 0).toFixed(1)}</div>
                  <div className="text-xs text-muted-foreground">Forma</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-foreground">{(player.selectedPercent || 0).toFixed(1)}%</div>
                  <div className="text-xs text-muted-foreground">Kiválasztás</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="pt-4 pb-3 text-center">
            <Target className="h-5 w-5 text-primary mx-auto mb-1" />
            <div className="text-xl font-bold text-foreground" data-testid="text-stat-goals">{totalGoals}</div>
            <div className="text-xs text-muted-foreground">Gólok</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-4 pb-3 text-center">
            <HandMetal className="h-5 w-5 text-secondary mx-auto mb-1" />
            <div className="text-xl font-bold text-foreground" data-testid="text-stat-assists">{totalAssists}</div>
            <div className="text-xs text-muted-foreground">Gólpasszok</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-4 pb-3 text-center">
            <Shield className="h-5 w-5 text-green-400 mx-auto mb-1" />
            <div className="text-xl font-bold text-foreground" data-testid="text-stat-saves">{totalSaves}</div>
            <div className="text-xs text-muted-foreground">Védések</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-4 pb-3 text-center">
            <Star className="h-5 w-5 text-yellow-400 mx-auto mb-1" />
            <div className="text-xl font-bold text-foreground" data-testid="text-stat-points">{totalFantasyPts}</div>
            <div className="text-xs text-muted-foreground">Fantasy pont</div>
          </CardContent>
        </Card>
      </div>

      {/* Form Chart */}
      {formData.length > 0 && (
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Forma - utolsó meccsek</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={formData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 17%)" />
                <XAxis dataKey="name" stroke="hsl(215 20% 65%)" fontSize={12} />
                <YAxis stroke="hsl(215 20% 65%)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(222 47% 9%)",
                    border: "1px solid hsl(217 33% 17%)",
                    borderRadius: "6px",
                    color: "hsl(210 40% 98%)",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="pont" fill="hsl(25 95% 53%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Match Log */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Meccsnapló</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="text-left py-2.5 px-4">Meccs</th>
                <th className="text-center py-2.5 px-2">Gól</th>
                <th className="text-center py-2.5 px-2">Passz</th>
                <th className="text-center py-2.5 px-2">Védés</th>
                <th className="text-center py-2.5 px-2">7m V.</th>
                <th className="text-center py-2.5 px-2">2p</th>
                <th className="text-center py-2.5 px-2">Perc</th>
                <th className="text-right py-2.5 px-4">FP</th>
              </tr>
            </thead>
            <tbody>
              {stats.length > 0 ? stats.map((s: any, i: number) => (
                <tr key={i} className="border-b border-border/50 hover:bg-muted/10">
                  <td className="py-2 px-4 text-xs">Meccs #{s.matchId}</td>
                  <td className="py-2 px-2 text-center font-mono">{s.goals}</td>
                  <td className="py-2 px-2 text-center font-mono">{s.assists}</td>
                  <td className="py-2 px-2 text-center font-mono">{s.saves}</td>
                  <td className="py-2 px-2 text-center font-mono">{s.sevenMeterSaves}</td>
                  <td className="py-2 px-2 text-center font-mono">{s.twoMinPenalties}</td>
                  <td className="py-2 px-2 text-center font-mono text-muted-foreground">{s.minutesPlayed}'</td>
                  <td className="py-2 px-4 text-right font-mono font-bold text-primary">{s.fantasyPoints}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-sm text-muted-foreground">
                    Nincs elérhető meccsstatisztika
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
