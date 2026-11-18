import { Test, TestingModule } from '@nestjs/testing';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';

describe('CartController', () => {
  let controller: CartController;
  let service: jest.Mocked<Partial<CartService>>;

  beforeEach(async () => {
    service = {
      getCart: jest.fn(),
      addItem: jest.fn(),
      updateItem: jest.fn(),
      removeItem: jest.fn(),
      removeItems: jest.fn(),
      clearCart: jest.fn(),
      mergeCart: jest.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CartController],
      providers: [{ provide: CartService, useValue: service }],
    }).compile();
    controller = module.get<CartController>(CartController);
  });

  it('passes the authenticated user id and request DTOs to the service', () => {
    const req = { user: { userId: 42 } } as any;
    const addDto = { productId: 7, quantity: 2 };
    const mergeDto = { items: [addDto] };
    controller.getCart(req);
    controller.addItem(req, addDto);
    controller.updateItem(req, 7, { quantity: 3 });
    controller.removeItem(req, 7);
    controller.removeItems(req, { productIds: [7, 8] });
    controller.clearCart(req);
    controller.mergeCart(req, mergeDto);
    expect(service.getCart).toHaveBeenCalledWith(42);
    expect(service.addItem).toHaveBeenCalledWith(42, addDto);
    expect(service.updateItem).toHaveBeenCalledWith(42, 7, 3);
    expect(service.removeItem).toHaveBeenCalledWith(42, 7);
    expect(service.removeItems).toHaveBeenCalledWith(42, [7, 8]);
    expect(service.clearCart).toHaveBeenCalledWith(42);
    expect(service.mergeCart).toHaveBeenCalledWith(42, mergeDto.items);
  });
});
