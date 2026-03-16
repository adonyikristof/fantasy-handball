import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LogoFull } from "@/components/Logo";
import { Loader2, AlertCircle } from "lucide-react";
import { SiFacebook, SiGoogle } from "react-icons/si";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useI18n();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError(t("auth.login.error.required"));
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      setLocation("/dashboard");
    } catch (err: any) {
      setError(err.message?.includes("401") ? t("auth.login.error.invalid") : t("auth.login.error.generic"));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail("demo@fantasy.hu");
    setPassword("demo123");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md bg-card border-border">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <Link href="/">
              <LogoFull />
            </Link>
          </div>
          <CardTitle className="text-xl">{t("auth.login.title")}</CardTitle>
          <CardDescription>{t("auth.login.subtitle")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md" data-testid="text-login-error">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">{t("auth.login.email")}</Label>
              <Input
                id="email"
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                data-testid="input-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t("auth.login.password")}</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                data-testid="input-password"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-login">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("auth.login.button")}
            </Button>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-card px-2 text-muted-foreground">{t("auth.login.or")}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" type="button" disabled className="w-full">
                    <SiGoogle className="mr-2 h-4 w-4" /> {t("auth.login.google")}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t("auth.login.comingSoon")}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" type="button" disabled className="w-full">
                    <SiFacebook className="mr-2 h-4 w-4" /> {t("auth.login.facebook")}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t("auth.login.comingSoon")}</TooltipContent>
              </Tooltip>
            </div>

            <div className="text-center space-y-2 pt-2">
              <button
                type="button"
                onClick={fillDemo}
                className="text-xs text-secondary hover:underline"
                data-testid="button-demo-fill"
              >
                {t("auth.login.demo")}
              </button>
              <p className="text-sm text-muted-foreground">
                {t("auth.login.noAccount")}{" "}
                <Link href="/register" className="text-primary hover:underline" data-testid="link-to-register">
                  {t("auth.login.registerLink")}
                </Link>
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
