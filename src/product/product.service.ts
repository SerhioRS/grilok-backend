import {BadRequestException, Injectable, NotFoundException} from '@nestjs/common';
import {Repository} from "typeorm";
import {Product} from "./entities/product.entity";
import {Category} from "./entities/category.entity";
import {InjectRepository} from "@nestjs/typeorm";
import {RedisService} from "../redis/redis.service";
import {CategoryType} from "../constants";

@Injectable()
export class ProductService {

    constructor(
        @InjectRepository(Category)
        private readonly categoryRepository: Repository<Category>,
        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,
        private readonly redisService: RedisService
    ) {}

    public async getCategories(): Promise<Category[]> {
        const cashCategoriesResponse: string | null = await this.redisService.get('categories');

        const cashCategories: Category[] = cashCategoriesResponse ? JSON.parse(cashCategoriesResponse) : [];

        if(cashCategories.length <= 0){
            const categories: Category[] = await this.categoryRepository.find();

            if(categories.length <= 0)
            {
                throw new NotFoundException("Category not found");
            }

            await this.redisService.set(
                'categories',
                 JSON.stringify(categories),
                  60*60
            );

            return categories;
        }

        return cashCategories;
    }

    public async getProductById(productId: number){
        const product: Product | null = await this.productRepository.findOne({ where: { id: productId } });

        if(!product){
            throw new NotFoundException("Product not found");
        }

        return product;
    }


    public async getProductsByCategoryId(categoryId: number): Promise<Product[]> {
        const cashProductResponse: string | null = await this.redisService.get(`productsWithCategoryId:${categoryId}`);

        const cashProducts: Product[] = cashProductResponse ? JSON.parse(cashProductResponse) : [];

        if(cashProducts.length <= 0){
            const category = await this.categoryRepository.findOne({
                where: {
                    id: categoryId,
                }
            });

            if(!category){
                throw new NotFoundException("Category not found");
            }


            const productsWithCategory: Product[] = await this.productRepository.find({
                where: {
                    category: {id: categoryId}
                }
            });

            if(productsWithCategory.length <= 0){
                throw new NotFoundException("Products not found");
            }

            await this.redisService.set(
                `productsWithCategoryId:${categoryId}`,
                 JSON.stringify(productsWithCategory),
                  60*60
            );

            return productsWithCategory;
        }

        return cashProducts;

    }

    public async getDopCategory(){
        const cashProductsResponse = await this.redisService.get('dop-category-products');
        const cashCategories: Product[] = cashProductsResponse ? JSON.parse(cashProductsResponse) : [];

        if(cashCategories.length <= 0){
            const products: Product[] = await this.productRepository.find({
                where: {
                    category: {
                        type: CategoryType.DOP
                    }
                }
            });

            if(!products){
                throw new NotFoundException("Product not found");
            }

            await this.redisService.set('dop-category-products', JSON.stringify(products), 60 * 60);

            return products;
        }

        return cashCategories;
    }

    private async redisUpdateCash(key: string, repo: Repository<any>){
        try{
            const allData = await repo.find()
            if(allData) {
                await this.redisService.update(key, JSON.stringify(allData), 60 * 60);
            }
            else{
                await this.redisService.delete(key);
            }
            return true;
        } catch(error){
            throw new BadRequestException(error);
        }
    }

    public async updateCategory(data: Partial<Category>){
        if(!data.id){
            throw new NotFoundException("Category not found");
        }

        const category = await this.categoryRepository.findOne({
            where: { id: data.id }
        });

        if(!category){
            throw new NotFoundException("Category not found");
        }

        const updatedCategory = await this.categoryRepository.update(data.id, data)

        if(!updatedCategory){
            throw new BadRequestException("reject update category");
        }

        await this.redisUpdateCash('categories', this.categoryRepository)

        return updatedCategory;
    }


    public async deleteCategory(id: number) {
        const category = await this.categoryRepository.findOne({
            where: { id },
            relations: ['products']
        });

        if (!category) {
            throw new NotFoundException("Category not found");
        }

        if (category.products && category.products.length > 0) {
            await this.productRepository.delete({ category: { id } });
            await this.redisUpdateCash(`productsWithCategoryId:${id}`, this.categoryRepository);
        }

        const deletedCategory = await this.categoryRepository.delete(id);

        if (!deletedCategory) {
            throw new BadRequestException("Could not delete category");
        }

        await this.redisUpdateCash('categories', this.categoryRepository);

        return deletedCategory;
    }

    public async categoryCreate(data: Partial<Category>){
         const category = await this.categoryRepository.save(data);

         if(!category){
             throw new BadRequestException("reject save category");
         }

         await this.redisUpdateCash('categories', this.categoryRepository);
    }
}
