import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    Index,
    OneToOne,
    JoinColumn,
    CreateDateColumn,
    UpdateDateColumn, OneToMany
} from "typeorm";
import { User } from "../../user/entities/user";
import {CartItem} from "./cartItem.entity";

@Entity()
export class Cart {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    totalPrice: number;

    @Column({default: 0})
    totalItems: number;

    @OneToOne(type => User, (user) => user.cart, {onDelete: "CASCADE"})
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Column({name: 'user_id'})
    userId: number;

    @OneToMany(type => CartItem, (cartItem) => cartItem.cart, {
        cascade: true,
        eager: true,
    })
    items: CartItem[]

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

}