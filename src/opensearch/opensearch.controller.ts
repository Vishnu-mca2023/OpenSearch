// import { Controller, Get } from '@nestjs/common';
// import { OpenSearchService } from './opensearch.service';

// @Controller('opensearch')
// export class OpenSearchController {
//   constructor(private readonly openSearchService: OpenSearchService) {}

//   // Check OpenSearch cluster health
//   @Get('check')
//   async check() {
//     return this.openSearchService.checkConnection();
//   }

//   // Insert 200 dummy documents
//   @Get('insert-dummy')
//   async insertDummy() {
//     return this.openSearchService.insertDummyData();
//   }

//   // Aggregation example: top categories + average price
//   @Get('aggregate')
//   async aggregate() {
//     return this.openSearchService.aggregateData();
//   }

//   // Aggregation: top categories sorted by average price
//   @Get('aggregate/price')
//   async aggregateByPrice() {
//     return this.openSearchService.aggregateSortedByPrice();
//   }

//   // Aggregation: top categories sorted by total quantity
//   @Get('aggregate/quantity')
//   async aggregateByQuantity() {
//     return this.openSearchService.aggregateSortedByQuantity();
//   }
// }








// import { Controller, Get } from '@nestjs/common';
// import { OpenSearchService } from './opensearch.service';

// @Controller('opensearch')
// export class OpenSearchController {
//   constructor(private readonly openSearchService: OpenSearchService) {}

//   @Get('insert-dummy-mt')
//   async insertDummyMT() {
//     return this.openSearchService.insertDummyDataMT();
//   }
//   // Aggregation example: top categories + average price
// @Get('aggregate')
// async aggregate() {
//   return this.openSearchService.aggregateData();
// }

// // Aggregation: top categories sorted by average price
// @Get('aggregate/price')
// async aggregateByPrice() {
//   return this.openSearchService.aggregateSortedByPrice();
// }

// // Aggregation: top categories sorted by total quantity
// @Get('aggregate/quantity')
// async aggregateByQuantity() {
//   return this.openSearchService.aggregateSortedByQuantity();
// }

// }


import { Controller, Get, Query } from '@nestjs/common';
import { OpenSearchService } from './opensearch.service';

@Controller('opensearch')
export class OpenSearchController {
  constructor(private readonly service: OpenSearchService) {}

  @Get('insert-dummy-mt')
  insertDummyDataMT() {
    return this.service.insertDummyDataMT();
  }

  @Get('search')
  search(@Query('q') q: string) {
    return this.service.parallelSearch(q || 'Product');
  }

  @Get('aggregate')
  aggregate() {
    return this.service.aggregateData();
  }
}
