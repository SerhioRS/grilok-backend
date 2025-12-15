import {Injectable, NotFoundException} from '@nestjs/common';
import {InjectRepository} from "@nestjs/typeorm";
import {Cart} from "./entities/cart.entity";
import {Repository} from "typeorm";
import {CartItem} from "./entities/cartItem.entity";
import {UserService} from "../user/user.service";
import {ProductService} from "../product/product.service";
import {Product} from "../product/entities/product.entity";
import {User} from "../user/entities/user";

@Injectable()
export class CartService {

    constructor(
        @InjectRepository(Cart)
        private readonly cartRepository: Repository<Cart>,
        @InjectRepository(CartItem)
        private readonly cartItemRepository: Repository<CartItem>,
        private readonly userService: UserService,
        private readonly productService: ProductService,
    ) {}

    private async isExists(userId: number) {
        return await this.cartRepository.findOne({ where: {  userId: userId } });
    }

    private async createCartForUser(userId: number){
        const user: User | null = await this.userService.isExists(userId);

        if(!user){
            throw new NotFoundException("User does not exist");
        }

        const cart: Cart | null = await this.isExists(userId);

        if(cart){
            return cart
        }

        const newCart: Cart | null = await this.cartRepository.create({
            user: user,
            userId: userId,
            totalPrice: 0,
            totalItems: 0,
            items: []
        })

        return await this.cartRepository.save(newCart);
    }

    private async getOrCreateCartForUser(userId: number){
        let cart: Cart | null = await this.cartRepository.findOne({
            where: { id: userId },
            relations: ['items', 'items.product', 'user']
        });

        if(!cart){
            cart = await this.createCartForUser(userId)
        }

        return cart
    }

    public async getCart(userId: number) {
        const cart: Cart = await this.getOrCreateCartForUser(userId);

        if(!cart.items || cart.items.length === 0){
            return {
                ...cart,
                items: [],
                totalPrice: 0,
                totalItems: 0
            }
        }

        await this.updateCartTotals(cart.id);

        return await this.cartRepository.findOne({
            where: { id: cart.id },
            relations: ['items', 'items.product', 'user']
        });
    }

    private async updateCartTotals(cartId: number) {
        const items: CartItem[] = await this.cartItemRepository.find({
            where: {
                cart: { id: cartId}
            },
            relations: ['product']
        });

        const totalPrice: number = items.reduce((sum: number, item: CartItem) => sum + (item.price | 0), 0);
        const totalItems: number = items.reduce((sum: number , item: CartItem) => sum + item.quantity, 0);

        await this.cartRepository.update(cartId, {
            totalPrice,
            totalItems
        });
    }

    public async addToCart(userId: number, productId: number, quantity: number = 1) {
        if(quantity <= 0){
            throw new NotFoundException("quantity must be greater than 0");
        }

        const cart: Cart = await this.getOrCreateCartForUser(userId);
        const product: Product = await this.productService.getProductById(productId)

        const existingItem: CartItem | null = await this.cartItemRepository.findOne({
            where: {
                cart: {id: cart.id},
                product: {id: product.id}
            },
            relations: ['product']
        });

        if(existingItem){
            existingItem.quantity += quantity;
            existingItem.price = product.price * existingItem.quantity;
            await this.cartItemRepository.save(existingItem);
        }
        else{
            const newCartItem: CartItem = await this.cartItemRepository.create({
                cart: cart,
                cartId: cart.id,
                product: product,
                productId: product.id,
                quantity: quantity,
                price: product.price * quantity,
            });
            await this.cartItemRepository.save(newCartItem);
        }
        await this.updateCartTotals(cart.id);

        return await this.getCart(userId);
    }

    public async updateCartItem(userId: number, productId: number, quantity: number) {
        if(quantity <= 0){
            return await this.removeFromCart(userId, productId);
        }

        const cart: Cart = await this.getOrCreateCartForUser(userId);

        const cartItem: CartItem | null = await this.cartItemRepository.findOne({
            where: {
                cart: {id: cart.id},
                product: {id: productId}
            },
            relations: ['product']
        });

        if(!cartItem){
            return await this.addToCart(userId, productId);
        }

        cartItem.quantity = quantity;
        cartItem.price = cartItem.price * quantity;
        await this.cartItemRepository.save(cartItem);

        await this.updateCartTotals(cart.id);

        return await this.getCart(userId);
    }

    public async removeFromCart(userId: number, productId: number) {
        const cart: Cart = await this.getOrCreateCartForUser(userId);

        const cartItem: CartItem | null = await this.cartItemRepository.findOne({
            where: {
                cart: {id: cart.id},
                product: {id: productId}
            }
        });

        if(!cartItem){
            throw new NotFoundException("Product not found in cart");
        }

        await this.cartItemRepository.remove(cartItem);
        await this.updateCartTotals(cart.id);

        return await this.getCart(userId);
    }

    public async removeItem(userid: number, productid: number) {
        const cart: Cart = await this.getOrCreateCartForUser(userid);

        const cartItem: CartItem | null = await this.cartItemRepository.findOne({
            where: {
                cart: {id: cart.id},
                product: { id: productid }
            }
        });

        if(!cartItem){
            throw new NotFoundException("Product not found in cart");
        }

        if(cartItem.quantity === 1 || cartItem.quantity === 0){
            return await this.removeFromCart(userid, productid);
        }

        return await this.cartItemRepository.update(cartItem.id, {
            quantity: cartItem.quantity - 1,
            price: cartItem.price - cartItem.product.price
        })

    }

    public async clearCart(userId: number) {
        const cart: Cart = await this.getOrCreateCartForUser(userId);

        const cartItem: CartItem | null = await this.cartItemRepository.findOne({
            where: {
                cart: {id: cart.id}
            }
        })

        if(!cartItem){
            throw new NotFoundException("Product not found in cart");
        }

        await this.cartItemRepository.remove(cartItem);

        return cart;
    }
}
