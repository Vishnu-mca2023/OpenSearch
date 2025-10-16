import { Module } from '@nestjs/common';
import { OpenSearchModule } from './opensearch/opensearch.module';

@Module({
  imports: [OpenSearchModule],
})
export class AppModule {}
