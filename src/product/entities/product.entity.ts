import {Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne} from "typeorm";
import { Category } from "./category.entity";

@Entity()
export class Product {
    @PrimaryGeneratedColumn()
    @Index()
    id: number;

    @Column()
    name: string;

    @Column()
    description: string;

    @Column()
    image: string;

    @Column()
    price: number;

    @Column()
    imageUrl: string;

    @Column({ type: 'json', nullable: true })
    bju: any;

    @ManyToOne(() => Category, (category) => category.products)
    category: Category;
}