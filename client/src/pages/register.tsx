import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LogoFull } from "@/components/Logo";
import { Loader2, AlertCircle } from "lucide-react";

export default function RegisterPage() {
  const { register } = useAuth();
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
    if (!email) errors.email = "Email cím megadása kötelező";
    else if (!email.includes("@")) errors.email = "Érvénytelen email cím";
    if (!password) errors.password = "Jelszó megadása kötelező";
    else if (password.length < 6) errors.password = "A jelszónak legalább 6 karakter hosszúnak kell lennie";
    if (!displayName) errors.displayName = "Megjelenítési név megadása kötelező";
    if (!aszf) errors.aszf = "Az ÁSZF elfogadása kötelező";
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
      setError(err.message?.includes("400") ? "Ez az email cím már regisztrálva van" : "Hiba történt a regisztráció során");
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
          <CardTitle className="text-xl">Regisztráció</CardTitle>
          <CardDescription>Hozd létre ingyenes Fantasy Handball fiókodat</CardDescription>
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
              <Label htmlFor="displayName">Megjelenítési név</Label>
              <Input
                id="displayName"
                placeholder="pl. Magyar Sólymok"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                data-testid="input-display-name"
              />
              {fieldErrors.displayName && <p className="text-xs text-destructive">{fieldErrors.displayName}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email cím</Label>
              <Input
                id="email"
                type="email"
                placeholder="pelda@email.hu"
                value={email}
                onChange={e => setEmail(e.target.value)}
                data-testid="input-email"
              />
              {fieldErrors.email && <p className="text-xs text-destructive">{fieldErrors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Jelszó</Label>
              <Input
                id="password"
                type="password"
                placeholder="Legalább 6 karakter"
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
                Elfogadom az{" "}
                <span className="text-primary cursor-pointer hover:underline">
                  Általános Szerződési Feltételeket
                </span>
              </label>
            </div>
            {fieldErrors.aszf && <p className="text-xs text-destructive">{fieldErrors.aszf}</p>}

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-register">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Regisztráció
            </Button>

            <p className="text-center text-sm text-muted-foreground pt-2">
              Már van fiókod?{" "}
              <Link href="/login" className="text-primary hover:underline" data-testid="link-to-login">
                Jelentkezz be
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
