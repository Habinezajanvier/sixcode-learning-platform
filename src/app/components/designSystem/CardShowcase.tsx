import { ArrowRight, BookOpen } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { StatGridCard } from "@/app/components/ui/stat-grid-card";
import { Typography } from "@/app/components/ui/typography";
import { LEARNER_STATS } from "@/stubs/learners";

export function CardShowcase() {
  return (
    <div className="space-y-6">
      <StatGridCard stats={LEARNER_STATS} />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Basic card</CardTitle>
            <CardDescription>Header, content and footer slots.</CardDescription>
          </CardHeader>
          <CardContent>
            <Typography variant="small" className="text-muted-foreground">
              Use a card for any surface container instead of hand-rolled
              borders and backgrounds.
            </Typography>
          </CardContent>
          <CardFooter className="border-t">
            <Button variant="link" className="px-0">
              Learn more <ArrowRight />
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>With action</CardTitle>
            <CardDescription>A slot pinned to the top right.</CardDescription>
            <CardAction>
              <Badge variant="secondary">New</Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <Typography variant="small" className="text-muted-foreground">
              Good for status badges or an overflow menu.
            </Typography>
          </CardContent>
        </Card>

        <Card className="border-brand/40 bg-secondary">
          <CardHeader>
            <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <BookOpen className="size-5" />
            </span>
          </CardHeader>
          <CardContent className="space-y-1">
            <CardTitle>Highlighted</CardTitle>
            <CardDescription>Tinted with the secondary token.</CardDescription>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
