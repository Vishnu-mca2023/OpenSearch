import { parentPort, workerData } from 'worker_threads';
import { Client } from '@opensearch-project/opensearch';

const client = new Client({ node: 'http://localhost:9200' });

async function insertDocs(start: number, end: number) {
  const results: any[] = [];
  for (let i = start; i <= end; i++) {
    try {
      await client.index({
        index: 'products',
        id: i.toString(),
        body: {
          name: `Product ${i}`,
          category: `Category ${i % 5}`,
          price: Math.floor(Math.random() * 1000) + 100,
          quantity: Math.floor(Math.random() * 50) + 1,
        },
      });
      results.push({ success: true, id: i });
    } catch (err) {
      results.push({ success: false, id: i, error: err.message });
    }
  }

  // Refresh index after insertion
  await client.indices.refresh({ index: 'products' });
  parentPort?.postMessage(results);
}

insertDocs(workerData.start, workerData.end);
