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
    <div className="mt-8 rounded-2xl border border-[rgba(241,239,234,0.08)] border-t-[rgba(241,239,234,0.14)] bg-[#131618] p-6 md:p-8 backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-[rgba(241,239,234,0.07)] pb-4 mb-8">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-[#F1EFEA]" />
          <span className="text-sm font-bold tracking-tight text-[#F1EFEA] uppercase">
            Request Verification Architecture
          </span>
        </div>
        <span className="rounded-full border border-[rgba(241,239,234,0.08)] bg-[#22272B] px-3 py-1 text-[11px] font-mono text-[#9A9D96]">
          Zero-Trust Request Flow
        </span>
      </div>

      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3">
        {/* Node: Client */}
        <div className="flex w-full max-w-sm items-center justify-center gap-3 rounded-xl border border-[rgba(241,239,234,0.12)] bg-[#1A1E21] px-5 py-3 text-center text-sm font-semibold text-[#F1EFEA] shadow-lg backdrop-blur-md">
          <User className="size-4 text-[#9A9D96]" />
          Client (User / Form Respondent)
        </div>

        <ArrowDown className="size-4 text-[#626660] my-0.5" />

        
        <div className="flex items-center gap-2 rounded-lg border border-[rgba(241,239,234,0.08)] bg-[#22272B] px-4 py-2 text-xs font-mono text-[#9A9D96]">
          <Lock className="size-3.5 text-[#9A9D96]" />
          HTTPS Encrypted Request
        </div>

        <ArrowDown className="size-4 text-[#626660] my-0.5" />

        {/* Sequential Verification Steps 1-3 */}
        <div className="grid w-full gap-3 sm:grid-cols-3">
          {/* Step 1 */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] p-4 text-center transition-all hover:border-[rgba(241,239,234,0.18)]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#9A9D96] uppercase tracking-wider">
              <Zap className="size-3.5 text-[#9A9D96]" />
              Step 1
            </div>
            <div className="mt-1 text-xs font-semibold text-[#F1EFEA]">Rate Limiting</div>
            <div className="mt-1 text-[11px] text-[#9A9D96]">Per-IP Middleware</div>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] p-4 text-center transition-all hover:border-[rgba(241,239,234,0.18)]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#9A9D96] uppercase tracking-wider">
              <Globe2 className="size-3.5 text-[#9A9D96]" />
              Step 2
            </div>
            <div className="mt-1 text-xs font-semibold text-[#F1EFEA]">CORS Validation</div>
            <div className="mt-1 text-[11px] text-[#9A9D96]">Origin Lockdown</div>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] p-4 text-center transition-all hover:border-[rgba(241,239,234,0.18)]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#9A9D96] uppercase tracking-wider">
              <FileCode2 className="size-3.5 text-[#9A9D96]" />
              Step 3
            </div>
            <div className="mt-1 text-xs font-semibold text-[#F1EFEA]">tRPC + Zod</div>
            <div className="mt-1 text-[11px] text-[#9A9D96]">Schema Check</div>
          </div>
        </div>

        <ArrowDown className="size-4 text-[#626660] my-1" />

        {/* Step 4: Procedure Check Branch Header */}
        <div className="flex items-center gap-2 rounded-xl border border-[rgba(241,239,234,0.12)] bg-[#1A1E21] px-5 py-3 text-sm font-semibold text-[#F1EFEA] shadow-md">
          <Split className="size-4 text-[#9A9D96]" />
          4. Procedure Check
        </div>

        {/* Branching Container: Public vs Authenticated */}
        <div className="mt-4 grid w-full gap-6 md:grid-cols-2">
          {/* Branch A: Public Procedure */}
          <div className="flex flex-col items-center rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] p-5 backdrop-blur-md">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              <CheckCircle className="size-3.5" />
              Public Procedure
            </div>
            <div className="mt-2 text-center text-xs text-[#9A9D96]">
              (Unauthenticated Form Access / Submission)
            </div>

            <ArrowDown className="size-4 text-[#626660] my-3" />

            {/* Step 5: Business Logic */}
            <div className="w-full rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] p-3.5 text-center text-xs font-semibold text-[#F1EFEA]">
              <div className="flex items-center justify-center gap-2 text-[#9A9D96]">
                <Server className="size-3.5" />
                5. Execute Business Logic
              </div>
            </div>

            <ArrowDown className="size-4 text-[#626660] my-3" />

            {/* Step 6: Drizzle ORM */}
            <div className="w-full rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] p-3.5 text-center text-xs font-semibold text-[#F1EFEA]">
              <div className="flex items-center justify-center gap-2 text-[#9A9D96]">
                <Database className="size-3.5" />
                6. Drizzle ORM (Parameterized SQL)
              </div>
            </div>

            <ArrowDown className="size-4 text-[#626660] my-3" />

            {/* Final Target: Database */}
            <div className="w-full rounded-xl border border-[rgba(241,239,234,0.12)] bg-[#0D0F10] p-3.5 text-center text-xs font-bold text-emerald-400">
              PostgreSQL Database
            </div>
          </div>

          {/* Branch B: Authenticated Procedure */}
          <div className="flex flex-col items-center rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] p-5 backdrop-blur-md">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-400">
              <UserCheck className="size-3.5" />
              Authenticated Procedure
            </div>
            <div className="mt-2 text-center text-xs text-[#9A9D96]">
              (Form Creator &amp; Dashboard Operations)
            </div>

            <ArrowDown className="size-4 text-[#626660] my-3" />

            {/* Node: Better Auth Session Validation */}
            <div className="w-full rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] p-3.5 text-center text-xs font-semibold text-[#F1EFEA]">
              Better Auth Session Validation
            </div>

            <ArrowDown className="size-4 text-[#626660] my-3" />

            {/* Sub-Branch Container: Valid vs Invalid Session */}
            <div className="grid w-full gap-3 sm:grid-cols-2">
              {/* Valid Session (Yes) */}
              <div className="flex flex-col items-center rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-center">
                <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                  <CheckCircle className="size-3" />
                  Valid Session (Yes)
                </div>
                <ArrowDown className="size-3.5 text-[#626660] my-2" />
                <div className="w-full rounded-lg border border-[rgba(241,239,234,0.08)] bg-[#22272B] p-2.5 text-[11px] font-semibold text-[#F1EFEA]">
                  5. Execute Business Logic
                </div>
                <ArrowDown className="size-3.5 text-[#626660] my-2" />
                <div className="w-full rounded-lg border border-[rgba(241,239,234,0.08)] bg-[#22272B] p-2.5 text-[11px] font-semibold text-[#F1EFEA]">
                  6. Drizzle ORM
                </div>
                <ArrowDown className="size-3.5 text-[#626660] my-2" />
                <div className="w-full rounded-lg border border-[rgba(241,239,234,0.12)] bg-[#0D0F10] p-2.5 text-[11px] font-bold text-emerald-400">
                  PostgreSQL
                </div>
              </div>

              {/* Invalid Session (No) */}
              <div className="flex flex-col items-center justify-between rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-center">
                <div>
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-rose-400">
                    <XCircle className="size-3" />
                    Invalid / Expired (No)
                  </div>
                  <ArrowDown className="size-3.5 text-[#626660] my-2" />
                </div>
                <div className="w-full rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-[11px] font-bold text-rose-300">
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
