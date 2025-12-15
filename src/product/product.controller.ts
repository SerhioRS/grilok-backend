import {Controller, Get, Body, Query, Post, Put} from '@nestjs/common';
import { ProductService } from './product.service';
import {Category} from "./entities/category.entity";

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

    @Get('/categories')
    public async getCategories() {
      return await this.productService.getCategories();
    }

    @Get('/products-by-category')
    public async getProductsByCategoryId(@Query() params: any) {
      const {id} = params;
      return await this.productService.getProductsByCategoryId(Number(id));
    }

    @Get('/dop-category')
    public async getDopCategory() {
        return await this.productService.getDopCategory();
    }

    @Put('/category/update')
    public async createProduct(@Body() data: Partial<Category>){
      return await this.productService.updateCategory(data)
    }

    @Post('/category/delete')
    public async deleteProduct(@Body() body: { id: number }) {
      return await this.productService.deleteCategory(body.id)
    }

    @Post('/category/create')
    public async createCategory(@Body() data: Partial<Category>){
      return await this.productService.categoryCreate(data)
    }

}
