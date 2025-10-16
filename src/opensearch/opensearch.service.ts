
// import { Inject, Injectable, Logger } from '@nestjs/common';
// import { Client } from '@opensearch-project/opensearch';

// @Injectable()
// export class OpenSearchService {
//   private readonly logger = new Logger(OpenSearchService.name);

//   constructor(
//     @Inject('OPENSEARCH_CLIENT')
//     private readonly client: Client,
//   ) {}

//   async checkConnection() {
//     try {
//       const health = await this.client.cluster.health();
//       this.logger.log('Cluster Health: ' + health.body.status);
//       return health.body;
//     } catch (error) {
//       this.logger.error('OpenSearch Connection Error:', error);
//       throw error;
//     }
//   }

//   // Insert 200 dummy documents
//   async insertDummyData() {
//     for (let i = 1; i <= 200; i++) {
//       await this.client.index({
//         index: 'products',
//         id: i.toString(),
//         body: {
//           name: `Product ${i}`,
//           category: `Category ${i % 5}`, // 5 categories
//           price: Math.floor(Math.random() * 1000) + 100,
//           quantity: Math.floor(Math.random() * 50) + 1,
//         },
//       });
//     }
//     await this.client.indices.refresh({ index: 'products' });
//     return '200 dummy documents inserted!';
//   }

//   // Basic aggregation
//   async aggregateData() {
//     const response = await this.client.search({
//       index: 'products',
//       body: {
//         size: 0,
//         aggs: {
//           top_categories: { terms: { field: 'category.keyword', size: 5 } },
//           avg_price: { avg: { field: 'price' } },
//         },
//       },
//     });
//     return response.body.aggregations;
//   }

//   // Aggregation sorted by average price
//   async aggregateSortedByPrice() {
//     const response = await this.client.search({
//       index: 'products',
//       body: {
//         size: 0,
//         aggs: {
//           top_categories: {
//             terms: {
//               field: 'category.keyword',
//               size: 5,
//               order: { avg_price: 'desc' },
//             },
//             aggs: {
//               avg_price: { avg: { field: 'price' } },
//             },
//           },
//         },
//       },
//     });
//     return response.body.aggregations;
//   }

//   // Aggregation sorted by total quantity
//   async aggregateSortedByQuantity() {
//     const response = await this.client.search({
//       index: 'products',
//       body: {
//         size: 0,
//         aggs: {
//           top_categories: {
//             terms: {
//               field: 'category.keyword',
//               size: 5,
//               order: { total_quantity: 'desc' },
//             },
//             aggs: {
//               total_quantity: { sum: { field: 'quantity' } },
//             },
//           },
//         },
//       },
//     });
//     return response.body.aggregations;
//   }
// }




















// import { Injectable, Logger } from '@nestjs/common';
// import { Worker } from 'worker_threads';
// import { join } from 'path';
// import { Client } from '@opensearch-project/opensearch';
// import { Inject } from '@nestjs/common';

// @Injectable()
// export class OpenSearchService {
//   private readonly logger = new Logger(OpenSearchService.name);

//   constructor(
//     @Inject('OPENSEARCH_CLIENT')
//     private readonly client: Client,
//   ) {}

//   // ================= Multi-threaded insertion =================
//   async insertDummyDataMT(): Promise<any> {
//     const totalDocs = 200;
//     const threads = 4; // Number of worker threads
//     const chunk = Math.ceil(totalDocs / threads);
//     const workerPromises: Promise<any>[] = [];

//     for (let i = 0; i < threads; i++) {
//       const start = i * chunk + 1;
//       const end = Math.min((i + 1) * chunk, totalDocs);

//       const workerFile = join(__dirname, 'insert-worker.js'); // compiled JS
//       workerPromises.push(
//         new Promise((resolve, reject) => {
//           const worker = new Worker(workerFile, { workerData: { start, end } });

//           worker.on('message', (msg) => resolve(msg));
//           worker.on('error', (err) => reject(err));
//           worker.on('exit', (code) => {
//             if (code !== 0) reject(new Error(`Worker stopped with code ${code}`));
//           });
//         }),
//       );
//     }

//     const startTime = Date.now();
//     const results = await Promise.all(workerPromises);
//     const duration = Date.now() - startTime;

//     return {
//       totalDocs,
//       duration,
//       results: results.flat(),
//     };
//   }

//   // ================= Aggregation Methods =================

//   // Basic aggregation: top categories + average price
//   async aggregateData() {
//     const response = await this.client.search({
//       index: 'products',
//       body: {
//         size: 0, // we only want aggregation, not actual docs
//         aggs: {
//           top_categories: { terms: { field: 'category.keyword', size: 5 } },
//           avg_price: { avg: { field: 'price' } },
//         },
//       },
//     });

//     return response.body.aggregations;
//   }

//   // Aggregation sorted by average price
//   async aggregateSortedByPrice() {
//     const response = await this.client.search({
//       index: 'products',
//       body: {
//         size: 0,
//         aggs: {
//           top_categories: {
//             terms: {
//               field: 'category.keyword',
//               size: 5,
//               order: { avg_price: 'desc' },
//             },
//             aggs: {
//               avg_price: { avg: { field: 'price' } },
//             },
//           },
//         },
//       },
//     });

//     return response.body.aggregations;
//   }

//   // Aggregation sorted by total quantity
//   async aggregateSortedByQuantity() {
//     const response = await this.client.search({
//       index: 'products',
//       body: {
//         size: 0,
//         aggs: {
//           top_categories: {
//             terms: {
//               field: 'category.keyword',
//               size: 5,
//               order: { total_quantity: 'desc' },
//             },
//             aggs: {
//               total_quantity: { sum: { field: 'quantity' } },
//             },
//           },
//         },
//       },
//     });

//     return response.body.aggregations;
//   }
// }






import { Injectable, Logger } from '@nestjs/common';
import { Worker } from 'worker_threads';
import { join } from 'path';
import { Client } from '@opensearch-project/opensearch';

@Injectable()
export class OpenSearchService {
  private readonly logger = new Logger(OpenSearchService.name);
  private readonly client: Client;

  constructor() {
    this.client = new Client({
      node: 'http://localhost:9200', // OpenSearch server
    });
  }

  // 🔹 Controlled parallelism for inserting 10,000 docs
  async insertDummyDataMT(): Promise<any> {
    const totalDocs = 10000;
    const threads = 5; // control how many run simultaneously
    const chunk = Math.ceil(totalDocs / threads);
    const workerFile = join(__dirname, 'insert-worker.js');
    const workerPromises: Promise<any>[] = [];

    const startTime = Date.now();

    for (let i = 0; i < threads; i++) {
      const start = i * chunk + 1;
      const end = Math.min((i + 1) * chunk, totalDocs);

      workerPromises.push(
        new Promise((resolve) => {
          const worker = new Worker(workerFile, { workerData: { start, end } });

          worker.on('message', (msg) => resolve(msg));
          worker.on('error', (err) => resolve({ success: false, error: err.message }));
          worker.on('exit', (code) => {
            if (code !== 0) this.logger.warn(`Worker ${i + 1} stopped with code ${code}`);
          });
        }),
      );
    }

    // wait for all workers (controlled concurrency)
    const results = await Promise.all(workerPromises);
    const duration = Date.now() - startTime;

    return {
      totalDocs,
      duration,
      results: results.flat(),
    };
  }

  // 🔹 Parallel Search with controlled concurrency
  async parallelSearch(query: string): Promise<any> {
    const parallelLimit = 5; // number of searches at once
    const searches = Array.from({ length: 20 }).map((_, i) => ({
      index: 'products',
      body: {
        query: {
          match: { name: query },
        },
      },
    }));

    const startTime = Date.now();
    const results: any[] = [];

    for (let i = 0; i < searches.length; i += parallelLimit) {
      const batch = searches.slice(i, i + parallelLimit);
      const batchResults = await Promise.all(
        batch.map((s) => this.client.search(s).catch((e) => ({ error: e.message }))),
      );
      results.push(...batchResults);
    }

    const duration = Date.now() - startTime;
    return { totalSearches: searches.length, duration, results };
  }

  // 🔹 Aggregation example (top categories + avg price)
  async aggregateData() {
    const response = await this.client.search({
      index: 'products',
      body: {
        size: 0,
        aggs: {
          top_categories: {
            terms: { field: 'category.keyword', size: 5 },
            aggs: {
              avg_price: { avg: { field: 'price' } },
              total_quantity: { sum: { field: 'quantity' } },
            },
          },
        },
      },
    });

    return response.body.aggregations;
  }
}
