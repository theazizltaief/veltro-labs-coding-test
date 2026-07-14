import { IsString, IsNumber, IsPositive, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty({ example: 'cust-uuid-here', description: 'ID of an existing customer' })
  @IsString()
  customerId!: string;

  @ApiProperty({ example: 49.99, description: 'Order total, must be positive' })
  @IsNumber()
  @IsPositive()
  total!: number;

  @ApiProperty({ example: 'pending', enum: ['pending', 'shipped', 'delivered', 'cancelled'] })
  @IsIn(['pending', 'shipped', 'delivered', 'cancelled'])
  status!: string;
}