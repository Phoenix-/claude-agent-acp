// Live only. Never infer membership from a user echo or an adjacent result.
export const STEERING_PROCESSED = "gorynych/steeringProcessed";
export const PROCESSED_METHOD = "_gorynych/steeringProcessed";

export class SteeringProcessing {
  private readonly pending = new Set<string>();
  private requesting = new Set<string>();
  private answered = new Set<string>();

  submitted(uuid: string): void {
    // Overflow loses observation only. Never evict an input from Claude's queue.
    if (this.pending.size >= 64) this.pending.delete(this.pending.values().next().value!);
    this.pending.add(uuid);
  }

  forget(uuid: string): void {
    this.pending.delete(uuid);
  }

  request(ids: unknown): void {
    this.requesting = new Set(Array.isArray(ids) ? ids.filter((id) => this.pending.has(id)) : []);
  }

  assistant(): void {
    for (const id of this.requesting) this.answered.add(id);
    this.requesting.clear();
  }

  clear(): void {
    this.pending.clear();
    this.reset();
  }

  reset(): void {
    this.requesting.clear();
    this.answered.clear();
  }

  finish(ids: unknown, successful: boolean): string[] {
    const matched: string[] = [];
    if (Array.isArray(ids)) {
      for (const id of ids) {
        if (this.pending.delete(id) && this.answered.has(id) && successful) matched.push(id);
      }
    }
    this.reset();
    return matched;
  }
}
