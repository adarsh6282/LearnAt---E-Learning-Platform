import { ITransaction, IWallet } from "../../models/interfaces/wallet.interface";
import { ClientSession, Types } from "mongoose";

export interface IWalletRepository {
creditWallet(
  data: {
    ownerType: "instructors" | "admin";
    ownerId?: string;
    courseId: string;
    amount: number;
    description: string;
  },
  session?: ClientSession
): Promise<void>;

  findWalletOfInstructor(InstructorId: string,page:number,limit:number): Promise<{wallet:Partial<IWallet>,total:number,totalPages:number,transactions:ITransaction[]}>

  findWalletOfAdmin(page:number,limit:number): Promise<{ wallet: Partial<IWallet>; total: number; totalPages: number,transactions:ITransaction[] }>;

  getIncomeStats():Promise<{month:string,revenue:number}[]>
  getIncome(instructorId:string):Promise<{month:string,revenue:number}[]>
}
