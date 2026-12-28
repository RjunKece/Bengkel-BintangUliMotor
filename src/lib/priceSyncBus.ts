import { EventEmitter } from "node:events";

export interface PriceSyncEvent {
  version: number;
  updatedProductIds: string[];
  changedBy?: string;
  at: string;
}

const globalForBus = globalThis as unknown as {
  __bumPriceSyncBus?: EventEmitter;
  __bumPriceSyncVersion?: number;
};

const bus: EventEmitter =
  globalForBus.__bumPriceSyncBus || new EventEmitter();
bus.setMaxListeners(100);
globalForBus.__bumPriceSyncBus = bus;

if (typeof globalForBus.__bumPriceSyncVersion !== "number") {
  globalForBus.__bumPriceSyncVersion = Date.now();
}

export function getCurrentPriceVersion(): number {
  return globalForBus.__bumPriceSyncVersion || 1;
}

export function emitPriceSyncEvent(
  updatedProductIds: string[],
  changedBy?: string
): PriceSyncEvent {
  const nextVersion = Math.max(Date.now(), (globalForBus.__bumPriceSyncVersion || 0) + 1);
  globalForBus.__bumPriceSyncVersion = nextVersion;

  const payload: PriceSyncEvent = {
    version: nextVersion,
    updatedProductIds,
    changedBy,
    at: new Date().toISOString(),
  };

  bus.emit("price_update", payload);
  return payload;
}

export function subscribePriceSync(
  listener: (event: PriceSyncEvent) => void
): () => void {
  bus.on("price_update", listener);
  return () => {
    bus.off("price_update", listener);
  };
}
