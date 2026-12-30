"use client";

import {
  ArrowUpRight,
  BellRing,
  ChevronDown,
  CircleAlert,
  MoreHorizontal,
  Plus,
  Settings,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const MOCK_TRADES = [
  { id: "T-1042", symbol: "EURUSD", direction: "Long", r: "+2.3R", pnl: "+$612", result: "win" },
  { id: "T-1041", symbol: "NQ", direction: "Short", r: "-1.0R", pnl: "-$280", result: "loss" },
  { id: "T-1040", symbol: "BTCUSD", direction: "Long", r: "+1.4R", pnl: "+$390", result: "win" },
  { id: "T-1039", symbol: "AAPL", direction: "Long", r: "0.0R", pnl: "$0", result: "be" },
] as const;

export default function PlaygroundPage() {
  return (
    <main className="container mx-auto max-w-6xl px-6 py-12">
      <header className="mb-12">
        <Badge variant="secondary" className="mb-3">
          <Sparkles className="size-3" /> internal
        </Badge>
        <h1 className="text-4xl font-semibold tracking-tight">Component playground</h1>
        <p className="text-muted-foreground mt-3 max-w-2xl text-lg">
          Visual reference for the design system. This route is for development only and will
          be removed before launch.
        </p>
      </header>

      <Section title="Stat cards" description="The visual primitive the dashboard is built on.">
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard
            label="Total P&L"
            value="$8,420"
            delta="+12.4% MTD"
            trend="up"
          />
          <StatCard
            label="Win rate"
            value="58.6%"
            delta="124 trades"
            trend="neutral"
          />
          <StatCard
            label="Average R"
            value="+0.74R"
            delta="-0.12 vs last month"
            trend="down"
          />
        </div>
      </Section>

      <Section title="Buttons" description="Variants and sizes from the base-nova preset.">
        <Card>
          <CardContent className="flex flex-col gap-6">
            <Row label="Variants">
              <Button>Default</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="link">Link</Button>
            </Row>
            <Separator />
            <Row label="Sizes">
              <Button size="xs">Extra small</Button>
              <Button size="sm">Small</Button>
              <Button>Default</Button>
              <Button size="lg">Large</Button>
              <Button size="icon" aria-label="Icon">
                <Plus />
              </Button>
            </Row>
            <Separator />
            <Row label="With icon">
              <Button>
                <Plus /> New trade
              </Button>
              <Button variant="outline">
                Open dashboard <ArrowUpRight />
              </Button>
              <Button variant="secondary">
                <Settings /> Settings
              </Button>
            </Row>
          </CardContent>
        </Card>
      </Section>

      <Section title="Form fields" description="Input, Label, Select.">
        <Card>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="symbol">Symbol</Label>
              <Input id="symbol" placeholder="EURUSD" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="market">Market type</Label>
              <Select
                defaultValue="forex"
                items={{
                  forex: "Forex",
                  stocks: "Stocks",
                  crypto: "Crypto",
                  futures: "Futures",
                  options: "Options",
                }}
              >
                <SelectTrigger id="market">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="forex">Forex</SelectItem>
                  <SelectItem value="stocks">Stocks</SelectItem>
                  <SelectItem value="crypto">Crypto</SelectItem>
                  <SelectItem value="futures">Futures</SelectItem>
                  <SelectItem value="options">Options</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="entry">Entry price</Label>
              <Input id="entry" type="number" placeholder="1.0832" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="exit">Exit price</Label>
              <Input id="exit" type="number" placeholder="1.0855" />
            </div>
          </CardContent>
        </Card>
      </Section>

      <Section title="Badges" description="Status pills.">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Loss</Badge>
          <Badge className="bg-success/15 text-success border-success/20 border">
            Win
          </Badge>
          <Badge variant="outline">Breakeven</Badge>
        </div>
      </Section>

      <Section title="Interactive surfaces" description="Dialog, Sheet, Dropdown, Tooltip, Toast.">
        <div className="flex flex-wrap gap-3">
          <Dialog>
            <DialogTrigger render={<Button variant="outline">Open dialog</Button>} />
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Use Anthropic API credits?</DialogTitle>
                <DialogDescription>
                  This will send the trade to Claude for analysis. You can review the saved
                  result anytime — only regenerate when you actually want a fresh take.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="ghost">Cancel</Button>
                <Button>Continue</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Sheet>
            <SheetTrigger render={<Button variant="outline">Open sheet</Button>} />
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription>
                  Narrow the trade list by date, strategy, symbol, or emotion.
                </SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="outline">
                  Actions <ChevronDown />
                </Button>
              }
            />
            <DropdownMenuContent align="start">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Trade T-1042</DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Sparkles /> Analyze with AI
              </DropdownMenuItem>
              <DropdownMenuItem>Edit trade</DropdownMenuItem>
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Tooltip>
            <TooltipTrigger render={<Button variant="ghost">Hover me</Button>} />
            <TooltipContent>Tooltip from Base UI</TooltipContent>
          </Tooltip>

          <Button
            variant="secondary"
            onClick={() => toast.success("Trade T-1042 saved")}
          >
            <BellRing /> Toast: success
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast.error("AI request failed", { description: "401 — check ANTHROPIC_API_KEY" })
            }
          >
            <CircleAlert /> Toast: error
          </Button>
        </div>
      </Section>

      <Section title="Tabs" description="Used for the trade form sections later.">
        <Tabs defaultValue="setup">
          <TabsList>
            <TabsTrigger value="setup">Setup</TabsTrigger>
            <TabsTrigger value="execution">Execution</TabsTrigger>
            <TabsTrigger value="emotions">Emotions</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
          </TabsList>
          <TabsContent value="setup" className="text-muted-foreground mt-4 text-sm">
            Setup-stage fields go here: symbol, direction, entry, stop, target.
          </TabsContent>
          <TabsContent value="execution" className="text-muted-foreground mt-4 text-sm">
            Execution-stage fields: actual exit, slippage, execution-quality rating.
          </TabsContent>
          <TabsContent value="emotions" className="text-muted-foreground mt-4 text-sm">
            Pre / during / post emotion tags.
          </TabsContent>
          <TabsContent value="notes" className="text-muted-foreground mt-4 text-sm">
            Free-form notes and screenshot upload.
          </TabsContent>
        </Tabs>
      </Section>

      <Section title="Trades table" description="Sortable list preview.">
        <Card className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Trade</TableHead>
                <TableHead>Symbol</TableHead>
                <TableHead>Direction</TableHead>
                <TableHead>R</TableHead>
                <TableHead className="text-right">P&L</TableHead>
                <TableHead className="text-right">Result</TableHead>
                <TableHead className="w-[40px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_TRADES.map((trade) => (
                <TableRow key={trade.id}>
                  <TableCell className="font-mono text-xs">{trade.id}</TableCell>
                  <TableCell className="font-medium">{trade.symbol}</TableCell>
                  <TableCell>
                    {trade.direction === "Long" ? (
                      <span className="text-success inline-flex items-center gap-1">
                        <TrendingUp className="size-3.5" /> Long
                      </span>
                    ) : (
                      <span className="text-destructive inline-flex items-center gap-1">
                        <TrendingDown className="size-3.5" /> Short
                      </span>
                    )}
                  </TableCell>
                  <TableCell>{trade.r}</TableCell>
                  <TableCell
                    className={
                      "text-right font-mono " +
                      (trade.result === "win"
                        ? "text-success"
                        : trade.result === "loss"
                          ? "text-destructive"
                          : "text-muted-foreground")
                    }
                  >
                    {trade.pnl}
                  </TableCell>
                  <TableCell className="text-right">
                    {trade.result === "win" && (
                      <Badge className="bg-success/15 text-success border-success/20 border">
                        Win
                      </Badge>
                    )}
                    {trade.result === "loss" && (
                      <Badge variant="destructive">Loss</Badge>
                    )}
                    {trade.result === "be" && <Badge variant="outline">BE</Badge>}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon-sm" aria-label="More">
                      <MoreHorizontal />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </Section>

      <Section title="Avatars + skeletons">
        <div className="flex flex-wrap items-center gap-8">
          <AvatarGroup>
            <Avatar>
              <AvatarImage src="https://i.pravatar.cc/100?img=12" alt="" />
              <AvatarFallback>MJ</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarImage src="https://i.pravatar.cc/100?img=32" alt="" />
              <AvatarFallback>SK</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>+3</AvatarFallback>
            </Avatar>
          </AvatarGroup>

          <div className="flex flex-col gap-3">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-24 w-72" />
          </div>
        </div>
      </Section>
    </main>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-12">
      <div className="mb-4">
        <h2 className="text-lg font-medium tracking-tight">{title}</h2>
        {description && (
          <p className="text-muted-foreground mt-1 text-sm">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="text-muted-foreground text-xs uppercase tracking-wide">{label}</div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

function StatCard({
  label,
  value,
  delta,
  trend,
}: {
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down" | "neutral";
}) {
  const trendColor =
    trend === "up"
      ? "text-success"
      : trend === "down"
        ? "text-destructive"
        : "text-muted-foreground";
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : null;

  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl font-semibold">{value}</CardTitle>
        <CardAction>
          <Badge variant="outline" className={trendColor}>
            {TrendIcon && <TrendIcon className="size-3" />}
            {delta}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardFooter className="text-muted-foreground text-xs">
        Compared to previous period
      </CardFooter>
    </Card>
  );
}
