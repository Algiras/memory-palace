# Memory Palace Performance Optimization

Performance optimization experiment for the memory-palace skill, testing and comparing different strategies for handling palaces at scale.

## Quick Start

```bash
# Run performance benchmarks
node benchmarks.js

# Run with specific palace
node benchmarks.js --palace=system-design-citadel --verbose

# Run optimization demo
node optimizations.js
```

## Performance Goals

| Metric | Target | Critical Threshold |
|--------|--------|-------------------|
| Palace Load Time | < 100ms | > 500ms |
| Query by Topic | < 10ms | > 50ms |
| Full-Text Search | < 50ms | > 200ms |
| Memory per Memory | < 1KB | > 5KB |
| Cache Hit Rate | > 80% | < 50% |

## Files

- **`benchmarks.js`** - Comprehensive benchmarking suite
- **`optimizations.js`** - Optimization implementations
- **`benchmark-results.json`** - Results of the last benchmark run
- **`optimizations.test.js`** - Tests that saving and loading keep every memory (`node --test`)

## Optimization Strategies

### 1. Lazy Loading ⭐ Recommended

Load only the active locus initially, defer others until accessed.

**Benefits:**
- Rooms can be loaded and unloaded one at a time

The whole file is still read and indexed at the start, so this does not make the first load faster.

**Trade-offs:**
- First access to deferred loci has latency
- Requires async loading

```javascript
const { OptimizedPalace } = require('./optimizations');

const palace = new OptimizedPalace({ 
    enableLazyLoading: true 
});

await palace.load('system-design-citadel');
// Only active locus loaded

// Load specific locus on demand
await palace.loadLocus('fundamentals-tower');
```

### 2. Chunking ⭐ Recommended for Large Palaces

Split large palaces into loadable chunks (~50 memories per chunk).

**Benefits:**
- Granular loading
- Better cache locality
- Enables partial updates

**Trade-offs:**
- More complex file management
- Requires manifest

```javascript
// Create chunks
await palace.createChunks();

// Chunks are auto-loaded on demand
await palace.loadLocus('some-locus'); // Loads containing chunk
```

### 3. Indexing ⭐ Always Enable

Build topic/date/ID indexes for O(1) lookups.

**Benefits:**
- Instant topic queries
- Eliminates linear scans
- Negligible memory overhead

**Trade-offs:**
- Small build time on load (~5-20ms)
- Memory for index storage

```javascript
const palace = new OptimizedPalace({ 
    enableIndexing: true 
});

// O(1) lookup
const results = palace.queryByTopic('Caching');
```

### 4. Caching

LRU cache for frequently accessed memories.

**Benefits:**
- Avoids repeated queries
- Improves perceived performance
- Configurable size and TTL

**Trade-offs:**
- Additional memory usage
- Cache invalidation complexity

```javascript
const palace = new OptimizedPalace({ 
    enableCache: true,
    cacheSize: 100 
});

// Check stats
console.log(palace.getCacheStats());
```

### 5. Binary Formats (MessagePack)

Use MessagePack instead of JSON. Its effect was not measured.

**Benefits:**
- Smaller file sizes
- Faster serialization
- Binary efficient

**Trade-offs:**
- Not human-readable
- Requires msgpack-lite dependency

```javascript
// Save as MessagePack
await palace.saveAsMessagePack();

// Load from MessagePack
await palace.loadFromMessagePack('palace.mpack');
```

### 6. Compression (gzip/brotli)

Apply compression to palace storage.

**Benefits:**
- 60% smaller with gzip for the 50-memory palace
- Transparent to application
- Fast decompression

**Trade-offs:**
- CPU overhead for compression
- Slightly slower saves

```javascript
// Save compressed
await palace.saveCompressed();

// Load compressed (auto-detected)
await palace.loadCompressed('palace.json.gz');
```

### 7. Streaming

Stream large palaces instead of loading all at once.

**Benefits:**
- Constant memory during load
- No size limits
- Progressive loading

**Trade-offs:**
- Slightly slower total time
- More complex implementation

```javascript
const palace = new OptimizedPalace({ 
    enableStreaming: true 
});

await palace.load('very-large-palace');
```

## Benchmark Results

Measured in January 2027 on one laptop and saved in `benchmark-results.json`. Times are medians of 10 samples. They replace earlier figures in this document that had no saved result.

| Palace | Load time (read and parse JSON) |
|--------|---------------------------------|
| System Design Citadel, 50 memories | 0.15 ms |
| Synthetic, 10 memories | 0.07 ms |
| Synthetic, 100 memories | 0.15 ms |
| Synthetic, 500 memories | 0.55 ms |
| Synthetic, 1000 memories | 1.1 ms |

| System Design Citadel | Result |
|-----------------------|--------|
| Find by topic, with index | 0.01 µs |
| Find by topic, without index | 0.33 µs |
| Full-text search | 14 µs |
| Memory used | 45 KB, about 0.9 KB per memory |
| Smaller with gzip | 60% |
| Smaller with brotli | 67% |

Plain JSON is fast enough for every size tested, so no optimization here is needed for speed. MessagePack, lazy loading, chunking and streaming were not measured. The advice below is design reasoning, not a result.

## Recommendations by Use Case

### Small Palaces (< 100 memories)

**Recommended:**
- ✅ Indexing (always)
- ✅ Caching (small cache)

**Not Needed:**
- ❌ Lazy loading (overhead > benefit)
- ❌ Chunking (unnecessary complexity)
- ❌ Compression (small gains)

```javascript
const palace = new OptimizedPalace({
    enableIndexing: true,
    enableCache: true,
    cacheSize: 50
});
```

### Medium Palaces (100-1000 memories)

**Recommended:**
- ✅ Lazy loading
- ✅ Indexing
- ✅ Caching
- ✅ Compression

**Optional:**
- ⭕ Chunking (if palace grows)

```javascript
const palace = new OptimizedPalace({
    enableLazyLoading: true,
    enableIndexing: true,
    enableCache: true,
    enableCompression: true,
    cacheSize: 100
});
```

### Large Palaces (1000+ memories)

**Recommended:**
- ✅ All optimizations enabled
- ✅ Chunking mandatory
- ✅ Streaming for very large (>5000)

```javascript
const palace = new OptimizedPalace({
    enableLazyLoading: true,
    enableChunking: true,
    enableIndexing: true,
    enableCache: true,
    enableCompression: true,
    enableStreaming: true,
    enableBinaryFormat: true, // If msgpack-lite available
    chunkSize: 50,
    cacheSize: 200
});
```

## Trade-offs Matrix

| Strategy | Speed | Memory | Complexity | Best For |
|----------|-------|--------|------------|----------|
| Lazy Loading | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | Large palaces |
| Chunking | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Very large palaces |
| Indexing | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ | All palaces |
| Caching | ⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐ | Repeated queries |
| Binary Format | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | Storage constraints |
| Compression | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐ | Network/storage |
| Streaming | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Huge palaces |

## Production Deployment Guide

### 1. Analyze Your Palace

```javascript
const { OptimizationAdvisor } = require('./optimizations');
const palace = new OptimizedPalace();
await palace.load('your-palace');

const analysis = OptimizationAdvisor.analyze(palace.palaceData);
OptimizationAdvisor.printReport(analysis);
```

### 2. Choose Optimization Strategy

Based on analysis recommendations:

- **< 100 memories**: Indexing + small cache
- **100-1000 memories**: Lazy loading + indexing + cache + compression
- **> 1000 memories**: All optimizations + chunking
- **> 5000 memories**: All optimizations + streaming

### 3. Implement Optimized Loader

```javascript
const { OptimizedPalace } = require('./optimizations');

class MemoryPalaceService {
    constructor() {
        this.palace = new OptimizedPalace({
            enableLazyLoading: true,
            enableChunking: true,
            enableIndexing: true,
            enableCache: true,
            enableCompression: true,
            cacheSize: 100,
            verbose: process.env.NODE_ENV !== 'production'
        });
    }
    
    async initialize(palaceName) {
        await this.palace.load(palaceName);
        
        // Log performance stats on startup
        const stats = this.palace.getStats();
        console.log(`Palace loaded: ${stats.loadedMemories} memories in ${stats.loadTime}ms`);
    }
    
    async queryByTopic(topic) {
        return this.palace.queryByTopic(topic);
    }
    
    async getMemory(id) {
        return this.palace.getMemoryById(id);
    }
    
    async navigateToLocus(locusId) {
        return this.palace.loadLocus(locusId);
    }
}
```

### 4. Pre-optimize for Distribution

```javascript
// Create optimized chunks for distribution
const palace = new OptimizedPalace();
await palace.load('your-palace');

// Create chunks
await palace.createChunks('./dist/palace_chunks/');

// Create compressed version
await palace.saveCompressed('./dist/palace.json.gz');

// Create MessagePack version (if using binary)
if (msgpack) {
    await palace.saveAsMessagePack('./dist/palace.mpack');
}
```

### 5. Monitoring

```javascript
// Monitor cache performance
setInterval(() => {
    const stats = palace.getCacheStats();
    console.log(`Cache hit rate: ${stats.memory.hitRate}`);
    
    if (stats.memory.hitRate < 0.5) {
        console.warn('Low cache hit rate - consider adjusting cache size');
    }
}, 60000);

// Monitor memory usage
setInterval(() => {
    const usage = process.memoryUsage();
    console.log(`Heap used: ${(usage.heapUsed / 1024 / 1024).toFixed(2)} MB`);
}, 30000);
```

### 6. Performance Testing

```bash
# Run benchmarks before deployment
node benchmarks.js --palace=your-palace --verbose

# Review results
cat benchmark-results.json | jq '.loadTimes, .querySpeed, .memoryUsage'
```

## API Reference

### OptimizedPalace

```javascript
const palace = new OptimizedPalace(options);
```

**Options:**
- `enableLazyLoading` - Load only active locus initially (default: true)
- `enableChunking` - Split into chunks (default: true)
- `enableIndexing` - Build indexes (default: true)
- `enableCache` - Enable LRU cache (default: true)
- `enableCompression` - Support compressed files (default: true)
- `enableStreaming` - Stream large files (default: true)
- `enableBinaryFormat` - Support MessagePack (default: true if available)
- `cacheSize` - Cache max items (default: 100)
- `chunkSize` - Memories per chunk (default: 50)
- `verbose` - Enable logging (default: false)

**Methods:**
- `load(palaceName)` - Load palace
- `loadLocus(locusId)` - Lazy load specific locus
- `unloadLocus(locusId)` - Free locus memory
- `queryByTopic(topic)` - O(1) topic query
- `queryByDate(date)` - Date query
- `getMemoryById(id)` - ID lookup
- `createChunks(dir)` - Create chunk files
- `saveCompressed(path)` - Save gzipped
- `loadCompressed(path)` - Load gzipped
- `saveAsMessagePack(path)` - Save as binary
- `loadFromMessagePack(path)` - Load binary
- `getCacheStats()` - Get cache statistics
- `clearCache()` - Clear caches
- `getStats()` - Get performance stats
- `close()` - Cleanup

### OptimizationAdvisor

```javascript
const analysis = OptimizationAdvisor.analyze(palaceData);
OptimizationAdvisor.printReport(analysis);
```

**Returns:**
- `memoryCount` - Total memories
- `lociCount` - Total loci
- `avgMemoriesPerLocus` - Average density
- `recommendations` - Array of optimization suggestions

## Troubleshooting

### High Memory Usage

1. Enable lazy loading
2. Reduce cache size
3. Unload unused loci: `palace.unloadLocus(id)`
4. Clear cache: `palace.clearCache()`

### Slow Queries

1. Ensure indexing is enabled
2. Check cache hit rate
3. Consider pre-loading frequently accessed loci

### Slow Initial Load

1. Use chunked loading
2. Enable streaming for large files
3. Pre-compress and distribute compressed version

### Cache Misses

1. Increase cache size
2. Check if queries are too specific
3. Consider warming cache on startup

## Dependencies

**Required:**
- Node.js 14+

**Optional:**
- `msgpack-lite` - For binary format support
  ```bash
  npm install msgpack-lite
  ```

## Contributing

To add new optimizations:

1. Implement in `optimizations.js`
2. Add benchmark in `benchmarks.js`
3. Update this README
4. Test with `system-design-citadel.json`

## License

Part of the memory-palace skill. See main project for license details.
