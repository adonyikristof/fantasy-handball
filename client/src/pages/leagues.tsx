import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { authApiRequest } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import {
  Trophy, Plus, UserPlus, Copy, Users, Medal, Crown
} from "lucide-react";

function MedalIcon({ rank }: { rank: number }) {
  if (rank === 1) return <Crown className="h-4 w-4 text-yellow-400 fill-yellow-400" />;
  if (rank === 2) return <Medal className="h-4 w-4 text-gray-300" />;
  if (rank === 3) return <Medal className="h-4 w-4 text-amber-600" />;
  return <span className="text-xs text-muted-foreground font-mono w-4 text-center">{rank}</span>;
}

export default function LeaguesPage() {
  const { token, user } = useAuth();
  const { t } = useI18n();
  const { toast } = useToast();
  const [newLeagueName, setNewLeagueName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);

  const { data: leaderboard, isLoading: lbLoading } = useQuery({
    queryKey: ["/api/leaderboard"],
    queryFn: async () => {
      const res = await authApiRequest("GET", "/api/leaderboard?seasonId=1", token);
      return res.json();
    },
  });

  const { data: leagues, isLoading: lgLoading } = useQuery({
    queryKey: ["/api/leagues"],
    queryFn: async () => {
      const res = await authApiRequest("GET", "/api/leagues?seasonId=1", token);
      return res.json();
    },
  });

  const createLeagueMutation = useMutation({
    mutationFn: async () => {
      const res = await authApiRequest("POST", "/api/leagues", token, {
        name: newLeagueName,
        seasonId: 1,
      });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/leagues"] });
      toast({ title: t("leagues.created"), description: `${t("leagues.created.desc")} ${data.inviteCode}` });
      setCreateOpen(false);
      setNewLeagueName("");
    },
    onError: (err: any) => {
      toast({ title: t("leagues.error"), description: err.message, variant: "destructive" });
    },
  });

  const joinLeagueMutation = useMutation({
    mutationFn: async () => {
      const res = await authApiRequest("POST", "/api/leagues/join", token, { inviteCode });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leagues"] });
      toast({ title: t("leagues.joined"), description: t("leagues.joined.desc") });
      setJoinOpen(false);
      setInviteCode("");
    },
    onError: (err: any) => {
      toast({ title: t("leagues.error"), description: err.message, variant: "destructive" });
    },
  });

  const copyInviteCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    toast({ title: t("leagues.copied"), description: `${t("leagues.copied.desc")} ${code}` });
  };

  if (lbLoading || lgLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" /> Ligák & Ranglista
        </h1>
        <div className="flex gap-2">
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button size="sm" data-testid="button-create-league">
                <Plus className="h-4 w-4 mr-1" /> Liga létrehozása
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Új liga létrehozása</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label>Liga neve</Label>
                  <Input
                    value={newLeagueName}
                    onChange={e => setNewLeagueName(e.target.value)}
                    placeholder="pl. Iroda Liga 2026"
                    data-testid="input-league-name"
                  />
                </div>
                <Button
                  onClick={() => createLeagueMutation.mutate()}
                  disabled={!newLeagueName || createLeagueMutation.isPending}
                  className="w-full"
                  data-testid="button-submit-create-league"
                >
                  Létrehozás
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={joinOpen} onOpenChange={setJoinOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" data-testid="button-join-league">
                <UserPlus className="h-4 w-4 mr-1" /> Csatlakozás
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Csatlakozás ligához</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label>Meghívókód</Label>
                  <Input
                    value={inviteCode}
                    onChange={e => setInviteCode(e.target.value)}
                    placeholder="pl. HAND2026"
                    data-testid="input-invite-code"
                  />
                </div>
                <Button
                  onClick={() => joinLeagueMutation.mutate()}
                  disabled={!inviteCode || joinLeagueMutation.isPending}
                  className="w-full"
                  data-testid="button-submit-join-league"
                >
                  Csatlakozás
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="global" className="w-full">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="global" data-testid="tab-global">Globális liga</TabsTrigger>
          <TabsTrigger value="private" data-testid="tab-private">Privát ligák</TabsTrigger>
          <TabsTrigger value="ranking" data-testid="tab-ranking">Ranglista</TabsTrigger>
        </TabsList>

        <TabsContent value="global">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Globális ranglista - EHF CL 2025/26</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-center py-3 px-3 w-12">#</th>
                    <th className="text-left py-3 px-2">Csapatnév</th>
                    <th className="text-left py-3 px-2 hidden sm:table-cell">Felhasználó</th>
                    <th className="text-right py-3 px-3">Összpont</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard?.map((entry: any) => {
                    const isMe = entry.user?.id === user?.id;
                    return (
                      <tr
                        key={entry.fantasyTeam.id}
                        className={`border-b border-border/50 ${isMe ? "bg-primary/5 border-primary/20" : "hover:bg-muted/10"}`}
                        data-testid={`row-leaderboard-${entry.rank}`}
                      >
                        <td className="py-3 px-3 text-center">
                          <MedalIcon rank={entry.rank} />
                        </td>
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-[10px] bg-muted">
                                {entry.user?.displayName?.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                            <span className={`font-medium ${isMe ? "text-primary" : "text-foreground"}`}>
                              {entry.fantasyTeam.name}
                            </span>
                            {isMe && <Badge className="text-[10px] h-4 px-1 bg-primary/20 text-primary border-0">Te</Badge>}
                          </div>
                        </td>
                        <td className="py-3 px-2 text-muted-foreground text-xs hidden sm:table-cell">
                          {entry.user?.displayName}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold">
                          {entry.fantasyTeam.totalPoints}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="private">
          {leagues && leagues.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {leagues.map((l: any) => (
                <Card key={l.id} className="bg-card border-border hover:border-primary/30 transition-colors">
                  <CardContent className="pt-5 pb-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-foreground text-sm">{l.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Users className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{l.memberCount || 0} tag</span>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">Privát</Badge>
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground">Meghívókód:</span>
                        <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">{l.inviteCode}</code>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 px-2"
                        onClick={() => copyInviteCode(l.inviteCode)}
                        data-testid={`button-copy-invite-${l.id}`}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="bg-card border-border">
              <CardContent className="py-12 text-center">
                <Trophy className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-foreground mb-1">Nincs privát ligád</h3>
                <p className="text-xs text-muted-foreground mb-4">Hozz létre egyet vagy csatlakozz meghívókóddal!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="ranking">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Részletes ranglista</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="text-center py-3 px-3 w-12">#</th>
                    <th className="text-left py-3 px-2">Csapat</th>
                    <th className="text-left py-3 px-2">Menedzser</th>
                    <th className="text-right py-3 px-2">Költségkeret</th>
                    <th className="text-right py-3 px-3">Összpont</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard?.map((entry: any) => {
                    const isMe = entry.user?.id === user?.id;
                    return (
                      <tr
                        key={entry.fantasyTeam.id}
                        className={`border-b border-border/50 ${isMe ? "bg-primary/5" : "hover:bg-muted/10"}`}
                      >
                        <td className="py-2.5 px-3 text-center">
                          <MedalIcon rank={entry.rank} />
                        </td>
                        <td className="py-2.5 px-2 font-medium text-foreground">{entry.fantasyTeam.name}</td>
                        <td className="py-2.5 px-2 text-muted-foreground text-xs">{entry.user?.displayName}</td>
                        <td className="py-2.5 px-2 text-right text-xs font-mono">
                          {(entry.fantasyTeam.budget || 0).toFixed(1)}M
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-primary">
                          {entry.fantasyTeam.totalPoints}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
