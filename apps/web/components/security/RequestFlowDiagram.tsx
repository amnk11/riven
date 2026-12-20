import {
  ShieldCheck,
  Globe2,
  Zap,
  FileCode2,
  UserCheck,
  Server,
  Database,
  ArrowDown,
  Lock,
  User,
  CheckCircle,
  XCircle,
  Split,
} from "lucide-react";

export function RequestFlowDiagram() {
  return (
    <div className="mt-8 rounded-lg border border-border bg-card p-6 md:p-8 backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-border pb-4 mb-8">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-foreground" />
          <span className="text-sm font-bold tracking-tight text-foreground uppercase">
            Request Verification Architecture
          </span>
        </div>
        <span className="rounded-full border border-border bg-muted px-3 py-1 text-[11px] font-mono text-muted-foreground">
          Zero-Trust Request Flow
        </span>
      </div>

      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3">
        {/* Node: Client */}
        <div className="flex w-full max-w-sm items-center justify-center gap-3 rounded-xl border border-border bg-secondary px-5 py-3 text-center text-sm font-semibold text-foreground shadow-lg backdrop-blur-md">
          <User className="size-4 text-muted-foreground" />
          Client (User / Form Respondent)
        </div>

        <ArrowDown className="size-4 text-muted-foreground my-0.5" />

        
        <div className="flex items-center gap-2 rounded-lg border border-border bg-muted px-4 py-2 text-xs font-mono text-muted-foreground">
          <Lock className="size-3.5 text-muted-foreground" />
          HTTPS Encrypted Request
        </div>

        <ArrowDown className="size-4 text-muted-foreground my-0.5" />

        {/* Sequential Verification Steps 1-3 */}
        <div className="grid w-full gap-3 sm:grid-cols-3">
          {/* Step 1 */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-secondary p-4 text-center transition-all hover:border-input">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <Zap className="size-3.5 text-muted-foreground" />
              Step 1
            </div>
            <div className="mt-1 text-xs font-semibold text-foreground">Rate Limiting</div>
            <div className="mt-1 text-[11px] text-muted-foreground">Per-IP Middleware</div>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-secondary p-4 text-center transition-all hover:border-input">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <Globe2 className="size-3.5 text-muted-foreground" />
              Step 2
            </div>
            <div className="mt-1 text-xs font-semibold text-foreground">CORS Validation</div>
            <div className="mt-1 text-[11px] text-muted-foreground">Origin Lockdown</div>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-secondary p-4 text-center transition-all hover:border-input">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <FileCode2 className="size-3.5 text-muted-foreground" />
              Step 3
            </div>
            <div className="mt-1 text-xs font-semibold text-foreground">tRPC + Zod</div>
            <div className="mt-1 text-[11px] text-muted-foreground">Schema Check</div>
          </div>
        </div>

        <ArrowDown className="size-4 text-muted-foreground my-1" />

        {/* Step 4: Procedure Check Branch Header */}
        <div className="flex items-center gap-2 rounded-xl border border-border bg-secondary px-5 py-3 text-sm font-semibold text-foreground shadow-md">
          <Split className="size-4 text-muted-foreground" />
          4. Procedure Check
        </div>

        {/* Branching Container: Public vs Authenticated */}
        <div className="mt-4 grid w-full gap-6 md:grid-cols-2">
          {/* Branch A: Public Procedure */}
          <div className="flex flex-col items-center rounded-lg border border-border bg-secondary p-5 backdrop-blur-md">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle className="size-3.5" />
              Public Procedure
            </div>
            <div className="mt-2 text-center text-xs text-muted-foreground">
              (Unauthenticated Form Access / Submission)
            </div>

            <ArrowDown className="size-4 text-muted-foreground my-3" />

            {/* Step 5: Business Logic */}
            <div className="w-full rounded-xl border border-border bg-muted p-3.5 text-center text-xs font-semibold text-foreground">
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <Server className="size-3.5" />
                5. Execute Business Logic
              </div>
            </div>

            <ArrowDown className="size-4 text-muted-foreground my-3" />

            {/* Step 6: Drizzle ORM */}
            <div className="w-full rounded-xl border border-border bg-muted p-3.5 text-center text-xs font-semibold text-foreground">
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <Database className="size-3.5" />
                6. Drizzle ORM (Parameterized SQL)
              </div>
            </div>

            <ArrowDown className="size-4 text-muted-foreground my-3" />

            {/* Final Target: Database */}
            <div className="w-full rounded-xl border border-border bg-background p-3.5 text-center text-xs font-bold text-emerald-700 dark:text-emerald-400">
              PostgreSQL Database
            </div>
          </div>

          {/* Branch B: Authenticated Procedure */}
          <div className="flex flex-col items-center rounded-lg border border-border bg-secondary p-5 backdrop-blur-md">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-700 dark:text-sky-400">
              <UserCheck className="size-3.5" />
              Authenticated Procedure
            </div>
            <div className="mt-2 text-center text-xs text-muted-foreground">
              (Form Creator &amp; Dashboard Operations)
            </div>

            <ArrowDown className="size-4 text-muted-foreground my-3" />

            {/* Node: Better Auth Session Validation */}
            <div className="w-full rounded-xl border border-border bg-muted p-3.5 text-center text-xs font-semibold text-foreground">
              Better Auth Session Validation
            </div>

            <ArrowDown className="size-4 text-muted-foreground my-3" />

            {/* Sub-Branch Container: Valid vs Invalid Session */}
            <div className="grid w-full gap-3 sm:grid-cols-2">
              {/* Valid Session (Yes) */}
              <div className="flex flex-col items-center rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-center">
                <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle className="size-3" />
                  Valid Session (Yes)
                </div>
                <ArrowDown className="size-3.5 text-muted-foreground my-2" />
                <div className="w-full rounded-lg border border-border bg-muted p-2.5 text-[11px] font-semibold text-foreground">
                  5. Execute Business Logic
                </div>
                <ArrowDown className="size-3.5 text-muted-foreground my-2" />
                <div className="w-full rounded-lg border border-border bg-muted p-2.5 text-[11px] font-semibold text-foreground">
                  6. Drizzle ORM
                </div>
                <ArrowDown className="size-3.5 text-muted-foreground my-2" />
                <div className="w-full rounded-lg border border-border bg-background p-2.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  PostgreSQL
                </div>
              </div>

              {/* Invalid Session (No) */}
              <div className="flex flex-col items-center justify-between rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-center">
                <div>
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-rose-700 dark:text-rose-400">
                    <XCircle className="size-3" />
                    Invalid / Expired (No)
                  </div>
                  <ArrowDown className="size-3.5 text-muted-foreground my-2" />
                </div>
                <div className="w-full rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-[11px] font-bold text-rose-700 dark:text-rose-300">
                  401 Unauthorized Error
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
