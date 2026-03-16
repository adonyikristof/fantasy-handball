import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { authApiRequest } from "@/lib/api";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Trophy, Users, Target, Zap, Shield, Search, Settings, Activity
} from "lucide-react";

const SCORING_RULES = [
  { event: "GÓL", key: "GOAL", points: "+2 pt", note: "GK/PIVOT: +3 pt" },
  { event: "GÓLPASSZ", key: "ASSIST", points: "+1 pt", note: "" },
  { event: "VÉDÉS", key: "SAVE", points: "+1 pt", note: "Kapusnál" },
  { event: "7M VÉDÉS", key: "7M_SAVE", points: "+3 pt", note: "" },
  { event: "2 PERCES KIÁLLÍTÁS", key: "2MIN_PENALTY", points: "-1 pt", note: "" },
  { event: "PIROS LAP", key: "RED_CARD", points: "-3 pt", note: "" },
  { event: "CSAPAT GYŐZELEM", key: "TEAM_WIN", points: "+1 pt", note: "Játékosonként" },
  { event: "KAPITÁNY", key: "CAPTAIN", points: "×2", note: "Összes pont duplázódik" },
];

const LIVE_EVENTS = [
  { time: "43'", event: "GÓL", player: "Karabatić", team: "PSG", detail: "Ugródobás bal oldal" },
  { time: "41'", event: "VÉDÉS", player: "Wolff", team: "Kiel", detail: "7 méteres védés" },
  { time: "39'", event: "2 PERC", player: "Duvnjak", team: "Kiel", detail: "Szabálytalan védekezés" },
  { time: "37'", event: "GÓL", player: "Sagosen", team: "Kiel", detail: "Szélsőről" },
  { time: "35'", event: "GÓLPASSZ", player: "Lazarov", team: "Veszprém", detail: "Átlövés előkészítés" },
  { time: "33'", event: "GÓL", player: "Lékai", team: "Veszprém", detail: "Beállós akció" },
  { time: "30'", event: "VÉDÉS", player: "Palicka", team: "RN Löwen", detail: "Védés közeli lövésnél" },
  { time: "28'", event: "GÓL", player: "Hansen", team: "Barcelona", detail: "Gyorsindítás" },
];

export default function AdminPage() {
  const { t } = useI18n();
  const { token, isAdmin } = useAuth();
  const [playerSearch, setPlayerSearch] = useState("");

  const { data: competitions } = useQuery({
    queryKey: ["/api/competitions"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/competitions");
      return res.json();
    },
  });

  const { data: players, isLoading: playersLoading } = useQuery({
    queryKey: ["/api/players"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/players");
      return res.json();
    },
  });

  const { data: users } = useQuery({
    queryKey: ["/api/users"],
    queryFn: async () => {
      const res = await authApiRequest("GET", "/api/users", token);
      return res.json();
    },
  });

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="bg-card border-border max-w-md w-full">
          <CardContent className="py-12 text-center">
            <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-foreground mb-2">Hozzáférés megtagadva</h2>
            <p className="text-sm text-muted-foreground">Ez az oldal csak admin felhasználók számára elérhető.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const filteredPlayers = players?.filter((p: any) => {
    if (!playerSearch) return true;
    const q = playerSearch.toLowerCase();
    return p.firstName.toLowerCase().includes(q) || p.lastName.toLowerCase().includes(q);
  }) || [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
        <Settings className="h-5 w-5 text-primary" /> Admin Panel
      </h1>

      <Tabs defaultValue="competitions" className="w-full">
        <TabsList className="bg-muted/50 flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="competitions" data-testid="admin-tab-competitions">
            <Trophy className="h-4 w-4 mr-1" /> Versenyek
          </TabsTrigger>
          <TabsTrigger value="players" data-testid="admin-tab-players">
            <Users className="h-4 w-4 mr-1" /> Játékosok
          </TabsTrigger>
          <TabsTrigger value="scoring" data-testid="admin-tab-scoring">
            <Target className="h-4 w-4 mr-1" /> Pontozás
          </TabsTrigger>
          <TabsTrigger value="users" data-testid="admin-tab-users">
            <Shield className="h-4 w-4 mr-1" /> Felhasználók
          </TabsTrigger>
          <TabsTrigger value="livefeed" data-testid="admin-tab-livefeed">
            <Activity className="h-4 w-4 mr-1" /> Live Feed
          </TabsTrigger>
        </TabsList>

        {/* Competitions */}
        <TabsContent value="competitions">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Elérhető versenyek</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-left py-2.5 px-4">ID</th>
                    <th className="text-left py-2.5 px-2">Név</th>
                    <th className="text-left py-2.5 px-2">Típus</th>
                    <th className="text-left py-2.5 px-2">Régió</th>
                    <th className="text-center py-2.5 px-2">Aktív</th>
                  </tr>
                </thead>
                <tbody>
                  {competitions?.map((c: any) => (
                    <tr key={c.id} className="border-b border-border/50 hover:bg-muted/10">
                      <td className="py-2 px-4 font-mono text-xs">{c.id}</td>
                      <td className="py-2 px-2 font-medium">{c.name}</td>
                      <td className="py-2 px-2">
                        <Badge variant="outline" className="text-xs">{c.type}</Badge>
                      </td>
                      <td className="py-2 px-2 text-muted-foreground text-xs">{c.region}</td>
                      <td className="py-2 px-2 text-center">
                        {c.isActive ? (
                          <div className="w-2 h-2 rounded-full bg-green-500 mx-auto" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-muted-foreground mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Players */}
        <TabsContent value="players">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Játékosok ({players?.length || 0})</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Keresés..."
                    value={playerSearch}
                    onChange={e => setPlayerSearch(e.target.value)}
                    className="pl-8 h-8 text-sm"
                    data-testid="input-admin-player-search"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-[500px] overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-card">
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th className="text-left py-2.5 px-4">ID</th>
                      <th className="text-left py-2.5 px-2">Név</th>
                      <th className="text-center py-2.5 px-2">Poz.</th>
                      <th className="text-right py-2.5 px-2">Ár</th>
                      <th className="text-right py-2.5 px-2">Pont</th>
                      <th className="text-center py-2.5 px-2">Sérülés</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPlayers.slice(0, 50).map((p: any) => (
                      <tr key={p.id} className="border-b border-border/50 hover:bg-muted/10">
                        <td className="py-2 px-4 font-mono text-xs">{p.id}</td>
                        <td className="py-2 px-2 font-medium">{p.firstName} {p.lastName}</td>
                        <td className="py-2 px-2 text-center">
                          <Badge variant="outline" className="text-xs font-mono">{p.position}</Badge>
                        </td>
                        <td className="py-2 px-2 text-right font-mono text-xs">{p.price.toFixed(1)}</td>
                        <td className="py-2 px-2 text-right font-mono text-xs font-semibold">{p.totalPoints}</td>
                        <td className="py-2 px-2 text-center">
                          {p.injuryStatus ? (
                            <Badge variant={p.injuryStatus === "OUT" ? "destructive" : "outline"} className="text-xs">
                              {p.injuryStatus}
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scoring */}
        <TabsContent value="scoring">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Pontozási szabályok</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-left py-2.5 px-4">Esemény</th>
                    <th className="text-left py-2.5 px-2">Kód</th>
                    <th className="text-center py-2.5 px-2">Pont</th>
                    <th className="text-left py-2.5 px-4">Megjegyzés</th>
                  </tr>
                </thead>
                <tbody>
                  {SCORING_RULES.map((rule, i) => (
                    <tr key={i} className="border-b border-border/50">
                      <td className="py-2.5 px-4 font-medium">{rule.event}</td>
                      <td className="py-2.5 px-2">
                        <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">{rule.key}</code>
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <span className={`font-mono font-bold ${rule.points.startsWith("-") ? "text-destructive" : rule.points.startsWith("×") ? "text-yellow-400" : "text-green-400"}`}>
                          {rule.points}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-xs text-muted-foreground">{rule.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users */}
        <TabsContent value="users">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Felhasználók ({users?.length || 0})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-left py-2.5 px-4">ID</th>
                    <th className="text-left py-2.5 px-2">Név</th>
                    <th className="text-left py-2.5 px-2">Email</th>
                    <th className="text-center py-2.5 px-2">Szerep</th>
                    <th className="text-left py-2.5 px-2">Ország</th>
                  </tr>
                </thead>
                <tbody>
                  {users?.map((u: any) => (
                    <tr key={u.id} className="border-b border-border/50 hover:bg-muted/10">
                      <td className="py-2 px-4 font-mono text-xs">{u.id}</td>
                      <td className="py-2 px-2 font-medium">{u.displayName}</td>
                      <td className="py-2 px-2 text-muted-foreground text-xs">{u.email}</td>
                      <td className="py-2 px-2 text-center">
                        <Badge variant={u.role === "ADMIN" ? "default" : "outline"} className="text-xs">
                          {u.role}
                        </Badge>
                      </td>
                      <td className="py-2 px-2 text-xs">{u.country}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Live Feed */}
        <TabsContent value="livefeed">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="h-4 w-4 text-green-400" />
                  Szimulált eseménynapló
                </CardTitle>
                <Badge className="bg-green-500/20 text-green-400 border-0 animate-pulse text-xs">LIVE</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {LIVE_EVENTS.map((evt, i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-border/30 last:border-0">
                  <span className="font-mono text-xs text-muted-foreground w-8">{evt.time}</span>
                  <Badge
                    variant="outline"
                    className={`text-xs w-16 justify-center ${
                      evt.event === "GÓL" ? "border-primary text-primary" :
                      evt.event === "VÉDÉS" ? "border-green-400 text-green-400" :
                      evt.event === "2 PERC" ? "border-yellow-500 text-yellow-500" :
                      "border-secondary text-secondary"
                    }`}
                  >
                    {evt.event}
                  </Badge>
                  <span className="font-medium text-sm text-foreground">{evt.player}</span>
                  <span className="text-xs text-muted-foreground">({evt.team})</span>
                  <span className="text-xs text-muted-foreground ml-auto hidden sm:block">{evt.detail}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
