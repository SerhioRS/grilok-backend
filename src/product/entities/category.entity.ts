import {Entity, PrimaryGeneratedColumn, Column, Index, OneToMany} from "typeorm";
import { CategoryType } from "../../constants";
import {Product} from "./product.entity";

@Entity()
export class Category {
    @PrimaryGeneratedColumn()
    @Index()
    id: number;

    @Column()
    name: string;

    @Column({
        type: "enum",
        enum: CategoryType,
        default: CategoryType.DEFAULT
    })
    type: CategoryType;

    @OneToMany(() => Product, (product) => product.category, { cascade: true })
    products: Product[];
}