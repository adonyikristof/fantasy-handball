import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LogoFull } from "@/components/Logo";
import { Loader2, AlertCircle } from "lucide-react";

export default function RegisterPage() {
  const { register } = useAuth();
  const { t } = useI18n();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [aszf, setAszf] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!email) errors.email = t("auth.register.error.email.required");
    else if (!email.includes("@")) errors.email = t("auth.register.error.email.invalid");
    if (!password) errors.password = t("auth.register.error.password.required");
    else if (password.length < 6) errors.password = t("auth.register.error.password.short");
    if (!displayName) errors.displayName = t("auth.register.error.displayName.required");
    if (!aszf) errors.aszf = t("auth.register.error.aszf");
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;
    setLoading(true);
    try {
      await register(email, password, displayName);
      setLocation("/dashboard");
    } catch (err: any) {
      setError(err.message?.includes("400") ? t("auth.register.error.emailTaken") : t("auth.register.error.generic"));
    } finally {
      setLoading(false);
    }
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
          <CardTitle className="text-xl">{t("auth.register.title")}</CardTitle>
          <CardDescription>{t("auth.register.subtitle")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md" data-testid="text-register-error">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="displayName">{t("auth.register.displayName")}</Label>
              <Input
                id="displayName"
                placeholder={t("auth.register.displayName.placeholder")}
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                data-testid="input-display-name"
              />
              {fieldErrors.displayName && <p className="text-xs text-destructive">{fieldErrors.displayName}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">{t("auth.register.email")}</Label>
              <Input
                id="email"
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                data-testid="input-email"
              />
              {fieldErrors.email && <p className="text-xs text-destructive">{fieldErrors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t("auth.register.password")}</Label>
              <Input
                id="password"
                type="password"
                placeholder={t("auth.register.password.placeholder")}
                value={password}
                onChange={e => setPassword(e.target.value)}
                data-testid="input-password"
              />
              {fieldErrors.password && <p className="text-xs text-destructive">{fieldErrors.password}</p>}
            </div>

            <div className="flex items-start gap-2">
              <Checkbox
                id="aszf"
                checked={aszf}
                onCheckedChange={(v) => setAszf(!!v)}
                data-testid="checkbox-aszf"
              />
              <label htmlFor="aszf" className="text-sm text-muted-foreground leading-none">
                {t("auth.register.aszf")}{" "}
                <span className="text-primary cursor-pointer hover:underline">
                  {t("auth.register.aszf.link")}
                </span>
              </label>
            </div>
            {fieldErrors.aszf && <p className="text-xs text-destructive">{fieldErrors.aszf}</p>}

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-register">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("auth.register.button")}
            </Button>

            <p className="text-center text-sm text-muted-foreground pt-2">
              {t("auth.register.hasAccount")}{" "}
              <Link href="/login" className="text-primary hover:underline" data-testid="link-to-login">
                {t("auth.register.loginLink")}
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
