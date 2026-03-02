interface CreateDocumentInput {
    companyId: string;
    entityType: string;
    entityId: string;
    type: string;
    fileUrl: string;
    fileName: string;
    uploadedBy: string;
}
export declare class DocumentService {
    private static readonly DOCUMENT_UPLOAD_DIR;
    private static getExtensionFromMime;
    private static persistFileIfDataUrl;
    static createDocument(data: CreateDocumentInput, userId: string): Promise<{
        id: string;
        company_id: string;
        entity_type: string;
        entity_id: string;
        created_at: Date;
        type: string;
        file_url: string;
        file_name: string;
        uploaded_by: string;
    }>;
    static getDocuments(filters: {
        companyId?: string;
        entityType?: string;
        entityId?: string;
        type?: string;
    }): Promise<{
        id: string;
        company_id: string;
        entity_type: string;
        entity_id: string;
        created_at: Date;
        type: string;
        file_url: string;
        file_name: string;
        uploaded_by: string;
    }[]>;
    static getDocumentById(id: string): Promise<{
        id: string;
        company_id: string;
        entity_type: string;
        entity_id: string;
        created_at: Date;
        type: string;
        file_url: string;
        file_name: string;
        uploaded_by: string;
    }>;
    static deleteDocument(id: string, userId: string, companyId: string): Promise<{
        message: string;
    }>;
    static generateDocumentId(): string;
    static validateFileSize(fileSize: number, maxSizeMB?: number): boolean;
}
export {};
//# sourceMappingURL=document.service.d.ts.map