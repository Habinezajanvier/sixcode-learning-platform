import { Card, CardContent } from "@/app/components/ui/card";
import { Reveal } from "@/app/components/ui/reveal";
import { Typography } from "@/app/components/ui/typography";

export function RevealShowcase() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {[0, 100, 200].map((delay) => (
        <Reveal key={delay} delay={delay}>
          <Card className="pt-6">
            <CardContent>
              <Typography variant="mono">delay {delay} ms</Typography>
            </CardContent>
          </Card>
        </Reveal>
      ))}
    </div>
  );
}
