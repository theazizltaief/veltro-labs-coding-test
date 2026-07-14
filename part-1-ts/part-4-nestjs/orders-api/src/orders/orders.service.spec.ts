import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';

describe('OrdersService', () => {
  let service: OrdersService;

  // this is our FAKE PrismaService — every method is a jest "mock function"
  // that we can control the return value of, per test
  const mockPrismaService: any = {
    order: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    // this rebuilds a fresh testing module before EVERY test,
    // so tests don't leak state into each other
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);

    // reset all mock call history between tests
    jest.clearAllMocks();
  });

  describe('findOne', () => {
    it('should return an order when it exists', async () => {
      const fakeOrder = { id: '1', customerId: 'c1', total: 50, status: 'pending', createdAt: new Date() };
      mockPrismaService.order.findUnique.mockResolvedValue(fakeOrder);

      const result = await service.findOne('1');

      expect(result).toEqual(fakeOrder);
    });

    it('should throw NotFoundException when order does not exist', async () => {
      mockPrismaService.order.findUnique.mockResolvedValue(null);

      await expect(service.findOne('missing-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return an order', async () => {
      const dto = { customerId: 'c1', total: 100, status: 'pending' };
      const fakeCreated = { id: '1', ...dto, createdAt: new Date() };
      mockPrismaService.order.create.mockResolvedValue(fakeCreated);

      const result = await service.create(dto);

      expect(result).toEqual(fakeCreated);
      expect(mockPrismaService.order.create).toHaveBeenCalledWith({ data: dto });
    });
  });
});