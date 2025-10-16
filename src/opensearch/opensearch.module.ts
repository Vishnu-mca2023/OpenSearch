// import { Module } from '@nestjs/common';
// import { Client } from '@opensearch-project/opensearch';
// import { OpenSearchService } from './opensearch.service';
// import { OpenSearchController } from './opensearch.controller';

// @Module({
//   providers: [
//     {
//       provide: 'OPENSEARCH_CLIENT',
//       useFactory: () => {
//         return new Client({
//           node: 'http://localhost:9200', // OpenSearch endpoint
//           // remove auth block if no security enabled
//         });
//       },
//     },
//     OpenSearchService,
//   ],
//   controllers: [OpenSearchController],
//   exports: [OpenSearchService],
// })
// export class OpenSearchModule {}
import { Module } from '@nestjs/common';
import { Client } from '@opensearch-project/opensearch';
import { OpenSearchService } from './opensearch.service';
import { OpenSearchController } from './opensearch.controller';

@Module({
  providers: [
    {
      provide: 'OPENSEARCH_CLIENT',
      useFactory: () => {
        return new Client({
          node: 'http://localhost:9200',
          auth: { username: 'admin', password: 'admin' },
        });
      },
    },
    OpenSearchService,
  ],
  controllers: [OpenSearchController],
  exports: [OpenSearchService],
})
export class OpenSearchModule {}
