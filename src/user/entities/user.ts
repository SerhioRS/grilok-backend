import {Entity, PrimaryGeneratedColumn, Column, OneToOne, CreateDateColumn, UpdateDateColumn} from "typeorm";
import {Cart} from "../../cart/entities/cart.entity";

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({nullable: true})
    telegram_id: number

    @Column({ unique: true, nullable: true })
    telephone: string;

    @Column({ nullable: true })
    name: string;

    @Column({unique: true, nullable: true})
    telegram_tag: string;

    @Column({ nullable: true })
    refresh_token: string;

    @OneToOne(() => Cart, (cart) => cart.user)
    cart: Cart;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}