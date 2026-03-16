import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LogoFull } from "@/components/Logo";
import { useI18n } from "@/lib/i18n";
import { UserPlus, Users, Trophy, Zap, Shield, Globe } from "lucide-react";

export default function LandingPage() {
  const { t } = useI18n();

  const steps = [
    { icon: UserPlus, title: t("landing.step1.title"), desc: t("landing.step1.desc"), label: t("landing.step1.label") },
    { icon: Users, title: t("landing.step2.title"), desc: t("landing.step2.desc"), label: t("landing.step2.label") },
    { icon: Trophy, title: t("landing.step3.title"), desc: t("landing.step3.desc"), label: t("landing.step3.label") },
  ];

  const leagueCards = [
    { name: "EHF Champions League", type: "CUP", icon: Globe, desc: t("landing.ehfcl.desc") },
    { name: "Bundesliga", type: "LEAGUE", icon: Shield, desc: t("landing.bundesliga.desc") },
    { name: "Magyar NB I", type: "NATIONAL", icon: Zap, desc: t("landing.nbi.desc") },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Court texture background */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            background: "repeating-linear-gradient(0deg, transparent, transparent 40px, hsl(25 95% 53% / 0.1) 40px, hsl(25 95% 53% / 0.1) 41px), repeating-linear-gradient(90deg, transparent, transparent 40px, hsl(25 95% 53% / 0.1) 40px, hsl(25 95% 53% / 0.1) 41px)",
          }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full border border-orange-500/20" />
          <div className="absolute top-1/2 left-0 w-[150px] h-[200px] border-r border-orange-500/20 rounded-r-full" />
          <div className="absolute top-1/2 right-0 w-[150px] h-[200px] border-l border-orange-500/20 rounded-l-full -translate-y-1/2" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 py-24 sm:py-32 text-center">
          <div className="flex justify-center mb-8">
            <LogoFull className="scale-150" />
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground mb-4">
            {t("landing.hero.title1")}{" "}
            <span className="text-primary">{t("landing.hero.title2")}</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            {t("landing.hero.subtitle")}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/register">
              <Button size="lg" className="text-base font-semibold px-8" data-testid="cta-register">
                {t("landing.hero.cta.register")}
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="text-base font-semibold px-8" data-testid="cta-demo">
                {t("landing.hero.cta.demo")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 sm:py-20 border-t border-border">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-xl font-bold text-center text-foreground mb-10">
            {t("landing.howItWorks.title")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {steps.map((step, i) => (
              <Card key={i} className="bg-card border-border text-center">
                <CardContent className="pt-8 pb-6 px-6">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
                    <step.icon className="h-6 w-6" />
                  </div>
                  <div className="text-xs font-semibold text-primary mb-1">{step.label}</div>
                  <h3 className="text-base font-semibold text-foreground mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Leagues coverage */}
      <section className="py-16 sm:py-20 border-t border-border bg-card/30">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-xl font-bold text-center text-foreground mb-2">
            {t("landing.competitions.title")}
          </h2>
          <p className="text-sm text-muted-foreground text-center mb-10">
            {t("landing.competitions.subtitle")}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {leagueCards.map((league, i) => (
              <Card key={i} className="bg-card border-border hover:border-primary/30 transition-colors">
                <CardContent className="pt-6 pb-6 px-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                      <league.icon className="h-5 w-5 text-secondary" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">{league.name}</h3>
                      <span className="text-xs text-muted-foreground">{league.type}</span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{league.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <LogoFull />
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>{t("landing.footer.copy")}</span>
            <a
              href="https://www.perplexity.ai/computer"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              {t("landing.footer.madeWith")}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
