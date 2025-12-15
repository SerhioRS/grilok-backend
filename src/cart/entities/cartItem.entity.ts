import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from "typeorm";
import {Cart} from "./cart.entity";
import {Product} from "../../product/entities/product.entity";


@Entity('cart_items')
export class CartItem {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Cart, (cart) => cart.items, {onDelete: 'CASCADE'})
    @JoinColumn({name: 'cart_id'})
    cart: Cart

    @Column({name: 'cart_id'})
    cartId: number;

    @ManyToOne(()=> Product, {eager: true, onDelete: 'CASCADE'})
    @JoinColumn({name: 'product_id'})
    product: Product

    @Column({name: 'product_id'})
    productId: number;

    @Column({type: 'int', default: 1})
    quantity: number;

    @Column({type: 'decimal', precision: 10, scale: 2})
    price: number;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}