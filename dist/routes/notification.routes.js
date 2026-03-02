"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const notification_service_1 = require("../services/notification.service");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
// GET /notifications - Get user notifications
router.get('/', async (req, res) => {
    try {
        const userId = req.user.userId;
        const unreadOnly = req.query.unreadOnly === 'true';
        const notifications = await notification_service_1.NotificationService.getUserNotifications(userId, unreadOnly);
        const unreadCount = await notification_service_1.NotificationService.getUnreadCount(userId);
        res.json({ notifications, unreadCount });
    }
    catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching notifications',
            },
        });
    }
});
// PATCH /notifications/:id/read - Mark notification as read
router.patch('/:id/read', async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const notification = await notification_service_1.NotificationService.markAsRead(id, userId);
        res.json({
            message: 'Notification marked as read',
            notification,
        });
    }
    catch (error) {
        if (error instanceof Error && error.message === 'NOTIFICATION_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'NOTIFICATION_NOT_FOUND',
                    message: 'Notification not found',
                },
            });
        }
        if (error instanceof Error && error.message === 'FORBIDDEN') {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only mark your own notifications as read',
                },
            });
        }
        console.error('Mark notification as read error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while marking notification as read',
            },
        });
    }
});
// PATCH /notifications/read-all - Mark all notifications as read
router.patch('/read-all', async (req, res) => {
    try {
        const userId = req.user.userId;
        const result = await notification_service_1.NotificationService.markAllAsRead(userId);
        res.json({
            message: 'All notifications marked as read',
            count: result.count,
        });
    }
    catch (error) {
        console.error('Mark all notifications as read error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while marking all notifications as read',
            },
        });
    }
});
exports.default = router;
//# sourceMappingURL=notification.routes.js.map