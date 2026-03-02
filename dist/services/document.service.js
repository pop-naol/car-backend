"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentService = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
const audit_service_1 = require("./audit.service");
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
class DocumentService {
    static DOCUMENT_UPLOAD_DIR = path_1.default.join(process.cwd(), 'uploads', 'documents');
    static getExtensionFromMime(mime) {
        if (mime === 'application/pdf')
            return 'pdf';
        if (mime === 'image/jpeg' || mime === 'image/jpg')
            return 'jpg';
        if (mime === 'image/png')
            return 'png';
        if (mime === 'image/webp')
            return 'webp';
        return 'bin';
    }
    static async persistFileIfDataUrl(fileUrl, fileName) {
        if (!fileUrl.startsWith('data:'))
            return fileUrl;
        const match = fileUrl.match(/^data:([^;]+);base64,(.+)$/);
        if (!match)
            return fileUrl;
        const mime = match[1].toLowerCase();
        const base64 = match[2];
        const providedExt = fileName.split('.').pop()?.toLowerCase();
        const ext = providedExt || this.getExtensionFromMime(mime);
        const safeBaseName = fileName.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9-_]/g, '_');
        const finalName = `${Date.now()}_${safeBaseName}.${ext}`;
        await promises_1.default.mkdir(this.DOCUMENT_UPLOAD_DIR, { recursive: true });
        await promises_1.default.writeFile(path_1.default.join(this.DOCUMENT_UPLOAD_DIR, finalName), Buffer.from(base64, 'base64'));
        return `/uploads/documents/${finalName}`;
    }
    static async createDocument(data, userId) {
        // Validate file type
        const allowedTypes = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx'];
        const fileExtension = data.fileName.split('.').pop()?.toLowerCase();
        if (!fileExtension || !allowedTypes.includes(fileExtension)) {
            throw new Error('INVALID_FILE_TYPE');
        }
        const persistedFileUrl = await this.persistFileIfDataUrl(data.fileUrl, data.fileName);
        const document = await prisma_1.default.document.create({
            data: {
                company_id: data.companyId,
                entity_type: data.entityType,
                entity_id: data.entityId,
                type: data.type,
                file_url: persistedFileUrl,
                file_name: data.fileName,
                uploaded_by: data.uploadedBy,
            },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId: data.companyId,
            action: 'CREATE',
            entityType: 'Document',
            entityId: document.id,
            newValues: document,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return document;
    }
    static async getDocuments(filters) {
        return prisma_1.default.document.findMany({
            where: {
                company_id: filters.companyId,
                entity_type: filters.entityType,
                entity_id: filters.entityId,
                type: filters.type,
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }
    static async getDocumentById(id) {
        const document = await prisma_1.default.document.findUnique({
            where: { id },
        });
        if (!document) {
            throw new Error('DOCUMENT_NOT_FOUND');
        }
        return document;
    }
    static async deleteDocument(id, userId, companyId) {
        const document = await prisma_1.default.document.findUnique({
            where: { id },
        });
        if (!document) {
            throw new Error('DOCUMENT_NOT_FOUND');
        }
        await prisma_1.default.document.delete({
            where: { id },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId,
            action: 'DELETE',
            entityType: 'Document',
            entityId: document.id,
            oldValues: document,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return { message: 'Document deleted successfully' };
    }
    // Generate unique document identifier
    static generateDocumentId() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 9);
        return `DOC-${timestamp}-${random}`.toUpperCase();
    }
    // Validate file size (in bytes)
    static validateFileSize(fileSize, maxSizeMB = 10) {
        const maxSizeBytes = maxSizeMB * 1024 * 1024;
        return fileSize <= maxSizeBytes;
    }
}
exports.DocumentService = DocumentService;
//# sourceMappingURL=document.service.js.map