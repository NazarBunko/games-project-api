import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import retry from 'async-retry';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly extendedClient = this.$extends({
    query: {
      $allModels: {
        async $allOperations({ operation, model, args, query }) {
          return retry(
            async (bail) => {
              try {
                return await query(args);
              } catch (error) {
                if (error.code === 'P2002' || error.code === 'P2025') {
                  bail(error);
                  return;
                }
                throw error;
              }
            },
            {
              retries: 3,
              minTimeout: 200,
              factor: 2,
            },
          );
        },
      },
    },
  });

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  get client() {
    return this.extendedClient;
  }
}
