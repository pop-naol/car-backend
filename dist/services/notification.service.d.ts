interface CreateNotificationInput {
    companyId: string;
    userId: string;
    type: string;
    title: string;
    message: string;
    sendEmail?: boolean;
    sendSms?: boolean;
}
interface DriverTaskNotificationInput {
    companyId: string;
    driverId: string;
    title: string;
    message: string;
    taskId: string;
}
export declare class NotificationService {
    private static getPriorityByType;
    private static getActionByType;
    private static enrichNotification;
    static createNotification(data: CreateNotificationInput): Promise<{
        id: string;
        company_id: string;
        created_at: Date;
        user_id: string;
        message: string;
        type: string;
        title: string;
        is_read: boolean;
        sent_email: boolean;
        sent_sms: boolean;
    }>;
    static getUserNotifications(userId: string, unreadOnly?: boolean): Promise<any[]>;
    static getUnreadCount(userId: string): Promise<number>;
    static markAsRead(notificationId: string, userId: string): Promise<{
        id: string;
        company_id: string;
        created_at: Date;
        user_id: string;
        message: string;
        type: string;
        title: string;
        is_read: boolean;
        sent_email: boolean;
        sent_sms: boolean;
    }>;
    static markAllAsRead(userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    static notifyDriverTaskAssigned(data: DriverTaskNotificationInput): Promise<{
        id: string;
        company_id: string;
        created_at: Date;
        user_id: string;
        message: string;
        type: string;
        title: string;
        is_read: boolean;
        sent_email: boolean;
        sent_sms: boolean;
    }>;
    static notifyDriverTaskUpdated(data: DriverTaskNotificationInput): Promise<{
        id: string;
        company_id: string;
        created_at: Date;
        user_id: string;
        message: string;
        type: string;
        title: string;
        is_read: boolean;
        sent_email: boolean;
        sent_sms: boolean;
    }>;
    static checkMaintenanceDue(companyId: string): Promise<number>;
    static checkOverdueRentals(companyId: string): Promise<number>;
    static checkExpiringLicenses(companyId: string): Promise<number>;
}
export {};
//# sourceMappingURL=notification.service.d.ts.map