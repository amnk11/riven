import { readFileSync } from "node:fs";
import process from "node:process";

const audit = JSON.parse(readFileSync(process.argv[2], "utf8"));
const counts = audit.metadata?.vulnerabilities;
if (audit.error || !counts || !Number.isInteger(counts.high) || !Number.isInteger(counts.critical)) {
  throw new Error("Production dependency audit did not return usable results");
}
console.log("Production dependency advisories", counts);
if (counts.high > 0 || counts.critical > 0) process.exitCode = 1;
