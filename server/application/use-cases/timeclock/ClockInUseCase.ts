import type { ITimeClockRepository } from "../../../domain/repositories/ITimeClockRepository";
import type { TimeLog } from "@shared/schema";

export class ClockInUseCase {
  constructor(private readonly timeClock: ITimeClockRepository) {}

  async execute(userId: string, notes?: string): Promise<TimeLog> {
    const active = await this.timeClock.getActiveTimeLog(userId);
    if (active) {
      throw new Error("Already clocked in — clock out first");
    }
    return this.timeClock.clockIn(userId, notes);
  }
}
