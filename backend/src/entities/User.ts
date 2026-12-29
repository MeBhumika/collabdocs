
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from "typeorm";
import { Document } from "./Document";
import { DocumentShare } from "./DocumentShare";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn({ type: "int" })
  id!: number;

  @Column({ type: "varchar", length: 100 })
  name!: string;

  @Column({ type: "varchar", unique: true, length: 150 })
  email!: string;

  @Column({
    type: "varchar",
    name: "password_hash",
    select: false,
  })
  passwordHash!: string;

  @CreateDateColumn({ type: "datetime", name: "created_at" })
  createdAt!: Date;

  @OneToMany(() => Document, (document) => document.owner)
  documents!: Document[];

  @OneToMany(() => DocumentShare, (share) => share.sharedWith)
  sharedDocuments!: DocumentShare[];
}
