import { useState, useMemo } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { authApiRequest } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import {
  Search, Save, X, Star, Shield, UserPlus, AlertTriangle, Crown, Award
} from "lucide-react";

const POSITIONS = ["ALL", "GK", "LW", "RW", "LB", "RB", "CB", "PIVOT"];
const MAX_FROM_SAME_CLUB = 3;

export default function SquadPage() {
  const { token } = useAuth();
  const { t } = useI18n();
  const { toast } = useToast();
  const [posFilter, setPosFilter] = useState("ALL");
  const [clubFilter, setClubFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [localSlots, setLocalSlots] = useState<any[] | null>(null);

  const { data: team, isLoading: teamLoading } = useQuery({
    queryKey: ["/api/fantasy/team"],
    queryFn: async () => {
      const res = await authApiRequest("GET", "/api/fantasy/team?seasonId=1", token);
      return res.json();
    },
  });

  const { data: players, isLoading: playersLoading } = useQuery({
    queryKey: ["/api/players"],
    queryFn: async () => {
      const res = await authApiRequest("GET", "/api/players", token);
      return res.json();
    },
  });

  const { data: clubs } = useQuery({
    queryKey: ["/api/clubs"],
    queryFn: async () => {
      const res = await authApiRequest("GET", "/api/clubs", token);
      return res.json();
    },
  });

  const slots = localSlots ?? (team?.slots || []);
  const selectedPlayerIds = new Set(slots.map((s: any) => s.playerId));
  const totalCost = slots.reduce((sum: number, s: any) => sum + (s.player?.price || 0), 0);
  const budgetUsed = totalCost;
  const budgetTotal = 100;
  const budgetLeft = Math.round((budgetTotal - budgetUsed) * 10) / 10;

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!team?.id) throw new Error("Nincs csapat");
      const payload = slots.map((s: any) => ({
        playerId: s.playerId,
        role: s.role,
        isCaptain: s.isCaptain || false,
        isViceCaptain: s.isViceCaptain || false,
      }));
      await authApiRequest("POST", `/api/fantasy/team/${team.id}/lineup`, token, { slots: payload });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fantasy/team"] });
      toast({ title: t("squad.saved"), description: t("squad.saved.desc") });
      setLocalSlots(null);
    },
    onError: (err: any) => {
      toast({ title: t("squad.error"), description: err.message, variant: "destructive" });
    },
  });

  const filteredPlayers = useMemo(() => {
    if (!players) return [];
    let result = players;
    if (posFilter !== "ALL") result = result.filter((p: any) => p.position === posFilter);
    if (clubFilter && clubFilter !== "all") result = result.filter((p: any) => p.clubId === parseInt(clubFilter));
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((p: any) =>
        p.firstName.toLowerCase().includes(q) || p.lastName.toLowerCase().includes(q)
      );
    }
    return result.sort((a: any, b: any) => (b.totalPoints || 0) - (a.totalPoints || 0));
  }, [players, posFilter, clubFilter, search]);

  const addPlayer = (player: any) => {
    const current = localSlots ?? [...(team?.slots || [])];
    if (selectedPlayerIds.has(player.id)) return;

    // Club limit check
    const sameClubCount = current.filter((s: any) =>
      (s.player?.clubId || (players?.find((p: any) => p.id === s.playerId)?.clubId)) === player.clubId
    ).length;
    if (sameClubCount >= MAX_FROM_SAME_CLUB) {
      toast({ title: t("squad.error.clubLimit"), description: t("squad.error.clubLimit.desc"), variant: "destructive" });
      return;
    }

    // Budget check
    if (budgetUsed + player.price > budgetTotal) {
      toast({ title: t("squad.error.budget"), description: t("squad.error.budget.desc"), variant: "destructive" });
      return;
    }

    // Max 14 players
    if (current.length >= 14) {
      toast({ title: t("squad.error.maxPlayers"), description: t("squad.error.maxPlayers.desc"), variant: "destructive" });
      return;
    }

    const club = clubs?.find((c: any) => c.id === player.clubId);
    const role = current.filter((s: any) => s.role === "STARTER").length < 11 ? "STARTER" : "BENCH";
    const newSlot = {
      playerId: player.id,
      player,
      club,
      role,
      isCaptain: false,
      isViceCaptain: false,
    };
    setLocalSlots([...current, newSlot]);
  };

  const removePlayer = (playerId: number) => {
    const current = localSlots ?? [...(team?.slots || [])];
    setLocalSlots(current.filter((s: any) => s.playerId !== playerId));
  };

  const toggleCaptain = (playerId: number) => {
    const current = localSlots ?? [...(team?.slots || [])];
    setLocalSlots(current.map((s: any) => ({
      ...s,
      isCaptain: s.playerId === playerId ? !s.isCaptain : false,
    })));
  };

  const toggleViceCaptain = (playerId: number) => {
    const current = localSlots ?? [...(team?.slots || [])];
    setLocalSlots(current.map((s: any) => ({
      ...s,
      isViceCaptain: s.playerId === playerId ? !s.isViceCaptain : false,
    })));
  };

  if (teamLoading || playersLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <Skeleton className="lg:col-span-2 h-96" />
          <Skeleton className="lg:col-span-3 h-96" />
        </div>
      </div>
    );
  }

  const starters = slots.filter((s: any) => s.role === "STARTER");
  const bench = slots.filter((s: any) => s.role === "BENCH");

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h1 className="text-xl font-bold text-foreground">{t("squad.title")}</h1>
        <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} data-testid="button-save-lineup">
          <Save className="h-4 w-4 mr-2" />
          {saveMutation.isPending ? t("squad.saving") : t("squad.save")}
        </Button>
      </div>

      {/* Budget Bar */}
      <Card className="bg-card border-border">
        <CardContent className="py-3 flex items-center gap-4">
          <span className="text-sm text-muted-foreground">{t("squad.budget")}:</span>
          <Progress value={(budgetUsed / budgetTotal) * 100} className="flex-1 h-2" />
          <span className="text-sm font-mono font-semibold" data-testid="text-budget">
            {budgetUsed.toFixed(1)} / {budgetTotal}.0M
          </span>
          <Badge variant={budgetLeft >= 0 ? "secondary" : "destructive"}>
            {budgetLeft >= 0 ? `${budgetLeft.toFixed(1)}M ${t("squad.budgetLeft")}` : t("squad.error.budget")}
          </Badge>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Court Panel */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-card border-border overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{t("squad.court")}</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Court visualization */}
              <div className="court-gradient rounded-lg p-4 relative" style={{ minHeight: 380 }}>
                {/* GK */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                  <CourtSlot slot={starters.find((s: any) => s.player?.position === "GK")} label="GK" onRemove={removePlayer} onCaptain={toggleCaptain} />
                </div>
                {/* Wings */}
                <div className="absolute top-1/3 left-2">
                  <CourtSlot slot={starters.find((s: any) => s.player?.position === "LW")} label="LW" onRemove={removePlayer} onCaptain={toggleCaptain} />
                </div>
                <div className="absolute top-1/3 right-2">
                  <CourtSlot slot={starters.find((s: any) => s.player?.position === "RW")} label="RW" onRemove={removePlayer} onCaptain={toggleCaptain} />
                </div>
                {/* Backcourt */}
                <div className="absolute top-1/2 left-[15%]">
                  <CourtSlot slot={starters.find((s: any) => s.player?.position === "LB")} label="LB" onRemove={removePlayer} onCaptain={toggleCaptain} />
                </div>
                <div className="absolute top-1/2 right-[15%]">
                  <CourtSlot slot={starters.find((s: any) => s.player?.position === "RB")} label="RB" onRemove={removePlayer} onCaptain={toggleCaptain} />
                </div>
                {/* Center */}
                <div className="absolute top-[40%] left-1/2 -translate-x-1/2">
                  <CourtSlot slot={starters.find((s: any) => s.player?.position === "CB")} label="CB" onRemove={removePlayer} onCaptain={toggleCaptain} />
                </div>
                {/* Pivot */}
                <div className="absolute top-[20%] left-1/2 -translate-x-1/2">
                  <CourtSlot slot={starters.find((s: any) => s.player?.position === "PIVOT")} label="PIV" onRemove={removePlayer} onCaptain={toggleCaptain} />
                </div>
              </div>

              {/* Bench */}
              <div className="mt-3 p-3 bg-muted/30 rounded-lg">
                <div className="text-xs text-muted-foreground mb-2 font-medium">{t("squad.benchLabel")}</div>
                <div className="flex gap-2 flex-wrap">
                  {bench.length > 0 ? bench.map((s: any) => (
                    <div key={s.playerId} className="bg-card rounded px-2 py-1 text-xs flex items-center gap-1 border border-border">
                      <span className="font-medium">{s.player?.lastName}</span>
                      <button onClick={() => removePlayer(s.playerId)} className="text-muted-foreground hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )) : (
                    <span className="text-xs text-muted-foreground">{t("squad.emptySlot")}</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Player List Panel */}
        <div className="lg:col-span-3 space-y-3">
          {/* Filters */}
          <Card className="bg-card border-border">
            <CardContent className="pt-4 pb-3 space-y-3">
              <div className="flex gap-2 flex-wrap">
                {POSITIONS.map(pos => (
                  <Button
                    key={pos}
                    size="sm"
                    variant={posFilter === pos ? "default" : "outline"}
                    onClick={() => setPosFilter(pos)}
                    className="text-xs h-7 px-2"
                    data-testid={`button-filter-${pos.toLowerCase()}`}
                  >
                    {t(`squad.position.${pos}` as any)}
                  </Button>
                ))}
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={t("squad.search")}
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="pl-8 h-8 text-sm"
                    data-testid="input-player-search"
                  />
                </div>
                <Select value={clubFilter} onValueChange={setClubFilter}>
                  <SelectTrigger className="w-44 h-8 text-sm" data-testid="select-club-filter">
                    <SelectValue placeholder="Klub szűrő" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("squad.allClubs")}</SelectItem>
                    {clubs?.map((c: any) => (
                      <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Player Table */}
          <Card className="bg-card border-border">
            <CardContent className="p-0">
              <div className="max-h-[500px] overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-card z-10">
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th className="text-left py-2 px-3">{t("squad.columns.player")}</th>
                      <th className="text-left py-2 px-2">{t("squad.columns.pos")}</th>
                      <th className="text-right py-2 px-2">{t("squad.columns.price")}</th>
                      <th className="text-right py-2 px-2">{t("squad.columns.pts")}</th>
                      <th className="text-right py-2 px-2">{t("squad.columns.form")}</th>
                      <th className="text-right py-2 px-2">{t("squad.columns.sel")}</th>
                      <th className="py-2 px-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPlayers.map((p: any) => {
                      const selected = selectedPlayerIds.has(p.id);
                      const club = clubs?.find((c: any) => c.id === p.clubId);
                      return (
                        <tr
                          key={p.id}
                          className={`border-b border-border/50 hover:bg-muted/20 transition-colors ${selected ? "opacity-40" : ""}`}
                          data-testid={`row-player-${p.id}`}
                        >
                          <td className="py-2 px-3">
                            <Link href={`/players/${p.id}`}>
                              <div className="cursor-pointer">
                                <div className="font-medium text-foreground">{p.firstName} {p.lastName}</div>
                                <div className="text-xs text-muted-foreground">{club?.name || "—"}</div>
                              </div>
                            </Link>
                          </td>
                          <td className="py-2 px-2">
                            <Badge variant="outline" className="text-xs font-mono">{p.position}</Badge>
                          </td>
                          <td className="text-right py-2 px-2 font-mono text-xs">{p.price.toFixed(1)}</td>
                          <td className="text-right py-2 px-2 font-mono text-xs font-semibold">{p.totalPoints}</td>
                          <td className="text-right py-2 px-2 font-mono text-xs">{(p.formPoints || 0).toFixed(1)}</td>
                          <td className="text-right py-2 px-2 font-mono text-xs text-muted-foreground">{(p.selectedPercent || 0).toFixed(1)}%</td>
                          <td className="py-2 px-2">
                            {p.injuryStatus && (
                              <AlertTriangle className={`inline h-3 w-3 mr-1 ${p.injuryStatus === "OUT" ? "text-destructive" : "text-yellow-500"}`} />
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 px-2 text-xs"
                              disabled={selected}
                              onClick={() => addPlayer(p)}
                              data-testid={`button-add-player-${p.id}`}
                            >
                              <UserPlus className="h-3 w-3" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function CourtSlot({ slot, label, onRemove, onCaptain }: {
  slot: any;
  label: string;
  onRemove: (id: number) => void;
  onCaptain: (id: number) => void;
}) {
  if (!slot?.player) {
    return (
      <div className="w-16 h-16 rounded-full border-2 border-dashed border-white/20 flex items-center justify-center">
        <span className="text-xs text-white/40 font-semibold">{label}</span>
      </div>
    );
  }

  return (
    <div className="relative group">
      <div
        className="w-16 h-16 rounded-full bg-background/90 border-2 border-primary/60 flex flex-col items-center justify-center cursor-pointer"
        onClick={() => onCaptain(slot.playerId)}
      >
        {slot.isCaptain && (
          <Crown className="absolute -top-2 -right-1 h-4 w-4 text-yellow-400 fill-yellow-400" />
        )}
        {slot.isViceCaptain && (
          <Award className="absolute -top-2 -right-1 h-4 w-4 text-secondary" />
        )}
        <span className="text-[10px] font-bold text-foreground leading-none">{slot.player.lastName.slice(0, 7)}</span>
        <span className="text-[8px] text-muted-foreground">{slot.player.price.toFixed(1)}M</span>
      </div>
      <button
        onClick={() => onRemove(slot.playerId)}
        className="absolute -top-1 -left-1 bg-destructive rounded-full w-4 h-4 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <X className="h-2 w-2 text-white" />
      </button>
    </div>
  );
}
