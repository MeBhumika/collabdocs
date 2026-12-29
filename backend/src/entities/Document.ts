
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from "typeorm";
import { User } from "./User";
import { DocumentShare } from "./DocumentShare";

@Entity("documents")
export class Document {
  @PrimaryGeneratedColumn({ type: "int" })
  id!: number;

  @Column({
    type: "varchar",
    length: 200,
    default: "Untitled Document",
  })
  title!: string;

  @Column({ type: "longtext" })
  content!: string;

  @ManyToOne(() => User, (user) => user.documents, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "owner_id" })
  owner!: User;

  @CreateDateColumn({ type: "datetime", name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "datetime", name: "updated_at" })
  updatedAt!: Date;

  @OneToMany(() => DocumentShare, (share) => share.document)
  shares!: DocumentShare[];
}
