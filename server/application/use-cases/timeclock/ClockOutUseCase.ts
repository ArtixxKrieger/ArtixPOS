import type { ITimeClockRepository } from "../../../domain/repositories/ITimeClockRepository";
import type { TimeLog } from "@shared/schema";

export class ClockOutUseCase {
  constructor(private readonly timeClock: ITimeClockRepository) {}

  async execute(userId: string, notes?: string): Promise<TimeLog | undefined> {
    return this.timeClock.clockOut(userId, notes);
  }
}
