import { IsInt, IsPositive, Max } from "class-validator";

export class AddItemDto {
    @IsInt()
    @IsPositive()
    productId!: number;

    @IsInt()
    @IsPositive()
    @Max(100)
    quantity!: number;
}