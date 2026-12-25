// Live only. Never infer membership from a user echo or an adjacent result.
export const STEERING_PROCESSED = "gorynych/steeringProcessed";
export const PROCESSED_METHOD = "_gorynych/steeringProcessed";

export class SteeringProcessing {
  private readonly pending = new Map<string, string | undefined>();
  private requesting = new Set<string>();
  private answered = new Set<string>();

  submitted(uuid: string, attempt?: string): void {
    // Overflow loses observation only. Never evict an input from Claude's queue.
    if (this.pending.size >= 64) this.pending.delete(this.pending.keys().next().value!);
    this.pending.set(uuid, attempt);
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

  finish(ids: unknown, successful: boolean) {
    const matched: { uuid: string; attempt: string | undefined }[] = [];
    if (Array.isArray(ids)) {
      for (const id of ids) {
        const attempt = this.pending.get(id);
        if (this.pending.delete(id) && this.answered.has(id) && successful)
          matched.push({ uuid: id, attempt });
      }
    }
    this.reset();
    return matched;
  }
}
