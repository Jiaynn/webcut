export class LRUCache<K, V> {
  private capacity: number;
  private cache: Map<K, V>;
  private maxMemory: number;
  private currentMemory: number;

  constructor(capacity: number, maxMemoryMB: number = 500) {
    this.capacity = capacity;
    this.cache = new Map();
    this.maxMemory = maxMemoryMB * 1024 * 1024;
    this.currentMemory = 0;
  }

  get(key: K): V | undefined {
    if (!this.cache.has(key)) {
      return undefined;
    }

    // LRU: 移到最后
    const value = this.cache.get(key)!;
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  set(key: K, value: V): void {
    // 删除旧值
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }

    // 检查容量限制
    if (this.cache.size >= this.capacity) {
      const firstKey = this.cache.keys().next().value;
      const firstValue = this.cache.get(firstKey);
      this.cache.delete(firstKey);

      // 更新内存统计
      if (firstValue && this.isImageBitmap(firstValue)) {
        this.currentMemory -= this.estimateSize(firstValue);
      }
    }

    // 检查内存限制
    const size = this.estimateSize(value);
    while (this.currentMemory + size > this.maxMemory && this.cache.size > 0) {
      const firstKey = this.cache.keys().next().value;
      const firstValue = this.cache.get(firstKey);
      this.cache.delete(firstKey);

      if (firstValue && this.isImageBitmap(firstValue)) {
        this.currentMemory -= this.estimateSize(firstValue);
      }
    }

    this.cache.set(key, value);
    this.currentMemory += size;
  }

  has(key: K): boolean {
    return this.cache.has(key);
  }

  clear(): void {
    // 清理 ImageBitmap 资源
    this.cache.forEach((value) => {
      if (this.isImageBitmap(value)) {
        (value as any).close();
      }
    });

    this.cache.clear();
    this.currentMemory = 0;
  }

  size(): number {
    return this.cache.size;
  }

  getMemoryUsage(): number {
    return this.currentMemory;
  }

  private isImageBitmap(value: any): value is ImageBitmap {
    return value instanceof ImageBitmap;
  }

  private estimateSize(value: V): number {
    if (this.isImageBitmap(value)) {
      return (value as ImageBitmap).width * (value as ImageBitmap).height * 4; // RGBA
    }
    return 0;
  }
}
