
import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Column,
  CreateDateColumn,
  Unique,
} from "typeorm";
import { Document } from "./Document";
import { User } from "./User";

export enum SharePermission {
  VIEWER = "viewer",
  EDITOR = "editor",
}

@Entity("document_shares")
@Unique(["document", "sharedWith"])
export class DocumentShare {
  @PrimaryGeneratedColumn({ type: "int" })
  id!: number;

  @ManyToOne(() => Document, (document) => document.shares, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "document_id" })
  document!: Document;

  @ManyToOne(() => User, (user) => user.sharedDocuments, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "shared_with_id" })
  sharedWith!: User;

  @Column({
    type: "enum",
    enum: SharePermission,
    default: SharePermission.VIEWER,
  })
  permission!: SharePermission;

  @CreateDateColumn({ type: "datetime", name: "created_at" })
  createdAt!: Date;
}
