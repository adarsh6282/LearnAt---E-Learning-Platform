import { INotification } from "../../models/interfaces/notification.interface";
import { INotificationRepository } from "../interfaces/notification.interface";
import Notification from "../../models/implementations/notificationModel"
import { ClientSession } from "mongoose";

export class NotificationRepository implements INotificationRepository{
async createNotification(
    data: {
        receiverId: string;
        receiverModel: "User" | "Instructor" | "Admin";
        message: string;
    },
    session?: ClientSession
    ): Promise<INotification | null> {

    const [notification] = await Notification.create(
        [data],
        { session }
    );

    return notification;
    }

async getAllNotifications(userId: string): Promise<INotification[]> {
        return await Notification.find({ receiverId:userId }).sort({ createdAt: -1 })
    }

async updateNotification(notificationId: string): Promise<INotification|null> {
        return await Notification.findByIdAndUpdate(notificationId,{$set:{isRead:true}},{new:true})
    }
}