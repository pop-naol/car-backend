"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const document_service_1 = require("../services/document.service");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
const createDocumentSchema = zod_1.z.object({
    companyId: zod_1.z.string().uuid(),
    entityType: zod_1.z.string().min(1),
    entityId: zod_1.z.string().uuid(),
    type: zod_1.z.string().min(1),
    fileUrl: zod_1.z.string().refine((value) => value.startsWith('data:') || /^https?:\/\//i.test(value) || value.startsWith('/uploads/'), 'fileUrl must be a data URL, http(s) URL, or /uploads path'),
    fileName: zod_1.z.string().min(1),
});
// POST /documents - Create document
router.post('/', (0, rbac_1.requirePermission)('document:create'), async (req, res) => {
    try {
        const data = createDocumentSchema.parse(req.body);
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== data.companyId) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only create documents for your own company',
                },
            });
        }
        const document = await document_service_1.DocumentService.createDocument({
            ...data,
            uploadedBy: req.user.userId,
        }, req.user.userId);
        res.status(201).json({
            message: 'Document created successfully',
            document,
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input data',
                    details: error.errors,
                },
            });
        }
        if (error instanceof Error && error.message === 'INVALID_FILE_TYPE') {
            return res.status(400).json({
                error: {
                    code: 'INVALID_FILE_TYPE',
                    message: 'File type not allowed. Allowed types: pdf, jpg, jpeg, png, doc, docx',
                },
            });
        }
        console.error('Create document error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while creating document',
            },
        });
    }
});
// GET /documents - List documents
router.get('/', (0, rbac_1.requirePermission)('document:read'), async (req, res) => {
    try {
        const { entityType, entityId, type } = req.query;
        const companyId = req.user.role === 'SUPER_ADMIN' ? undefined : req.user.companyId;
        const documents = await document_service_1.DocumentService.getDocuments({
            companyId,
            entityType: entityType,
            entityId: entityId,
            type: type,
        });
        res.json({ documents });
    }
    catch (error) {
        console.error('Get documents error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching documents',
            },
        });
    }
});
// GET /documents/:id - Get document by ID
router.get('/:id', (0, rbac_1.requirePermission)('document:read'), async (req, res) => {
    try {
        const { id } = req.params;
        const document = await document_service_1.DocumentService.getDocumentById(id);
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== document.company_id) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only view documents from your own company',
                },
            });
        }
        res.json({ document });
    }
    catch (error) {
        if (error instanceof Error && error.message === 'DOCUMENT_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'DOCUMENT_NOT_FOUND',
                    message: 'Document not found',
                },
            });
        }
        console.error('Get document error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching document',
            },
        });
    }
});
// DELETE /documents/:id - Delete document
router.delete('/:id', (0, rbac_1.requirePermission)('document:delete'), async (req, res) => {
    try {
        const { id } = req.params;
        const result = await document_service_1.DocumentService.deleteDocument(id, req.user.userId, req.user.companyId);
        res.json(result);
    }
    catch (error) {
        if (error instanceof Error && error.message === 'DOCUMENT_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'DOCUMENT_NOT_FOUND',
                    message: 'Document not found',
                },
            });
        }
        console.error('Delete document error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while deleting document',
            },
        });
    }
});
// POST /documents/generate-id - Generate unique document ID
router.post('/generate-id', (0, rbac_1.requirePermission)('document:create'), async (req, res) => {
    try {
        const documentId = document_service_1.DocumentService.generateDocumentId();
        res.json({ documentId });
    }
    catch (error) {
        console.error('Generate document ID error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while generating document ID',
            },
        });
    }
});
exports.default = router;
//# sourceMappingURL=document.routes.js.map