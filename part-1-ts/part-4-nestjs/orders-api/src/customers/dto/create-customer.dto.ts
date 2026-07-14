import { IsString, IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCustomerDto {
  @ApiProperty({ example: 'aziz ltaief', description: 'Customer full name' })
  @IsString()
  name!: string;

  @ApiProperty({ example: 'aziz@example.com', description: 'Customer email, must be unique' })
  @IsEmail()
  email!: string;
}