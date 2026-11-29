import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderStatus, PaymentMethod } from '@prisma/client';
import { PrismaService } from 'src/prisma.service';
import sendResponsive from 'src/utils/sendResponsive';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async getOrder(userId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId, userId },

      include: {
        items: {
          include: {
            product: {
              select: {
                title: true,
                price: true,
                imageCover: true,
              },
            },
          },
        },
      },
    });
    return sendResponsive(order, 'orders retrieved successfully');
  }

  async getMyOrders(userId: string) {
    const orders = await this.prisma.order.findMany({
      where: {
        userId,
      },

      include: {
        items: {
          include: {},
        },
      },
    });

    return sendResponsive(orders, 'orders retrieved successfully');
  }
  async createOrder(userId: string, createOrderDto: CreateOrderDto) {
    const { items, paymentMethod } = createOrderDto;

    if (!items || items.length === 0) {
      throw new BadRequestException('Your cart is empty.');
    }

    const productIds = [...new Set(items.map((item) => item.productId))];

    const products = await this.prisma.product.findMany({
      where: {
        id: { in: productIds },
      },
      select: {
        id: true,
        price: true,
        discount: true,
      },
    });

    if (products.length !== productIds.length) {
      throw new NotFoundException('One or more products were not found.');
    }

    const productsMap = new Map(
      products.map((product) => [product.id, product]),
    );

    let totalCalculatedPrice = 0;
    let totalDiscount = 0;

    for (const item of items) {
      const product = productsMap.get(item.productId)!;

      totalCalculatedPrice += Number(product.price);
      totalDiscount += Number(product.discount || 0);
    }

    totalCalculatedPrice = Number(totalCalculatedPrice.toFixed(2));
    totalDiscount = Number(totalDiscount.toFixed(2));

    const finalTotal = Number(
      Math.max(0, totalCalculatedPrice - totalDiscount).toFixed(2),
    );

    const newOrder = await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          userId,
          totalPrice: finalTotal,
          totalDiscount,
          paymentMethod: paymentMethod as PaymentMethod,
          status: OrderStatus.PENDING,
          items: {
            create: items.map((item) => ({
              productId: item.productId,
            })),
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      await tx.cart.deleteMany({
        where: { userId },
      });

      await tx.user.update({
        where: { id: userId },
        data: {
          cartCounts: 0,
        },
      });

      return order;
    });

    return sendResponsive(newOrder, 'Order created successfully');
  }
}
