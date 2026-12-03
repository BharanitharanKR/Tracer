import { SuiteSummaryReportRun } from "../testing/report-run";

/**
 * Jest reporter for `tracer-client/jest`.
 *
 * Like the Vitest reporter, this does not replace Jest's default output. It
 * appends a Tracer summary block at the end of the run.
 */
export default class TracerJestReporter {
  private readonly report = new SuiteSummaryReportRun();

  // jest passes globalConfig + reporterOptions; we ignore both
  constructor(_globalConfig?: unknown, _reporterOptions?: unknown) {}

  onRunStart(): void {
    this.report.begin();
  }

  onRunComplete(): void {
    this.report.finish();
  }
}
