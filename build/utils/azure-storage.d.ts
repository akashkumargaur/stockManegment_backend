interface UploadFile {
    originalFilename: string;
    filepath: string;
}
/**
 * Uploads a file to Azure Blob Storage
 * @param file - The file to upload
 * @returns Promise<string> - The public URL of the uploaded file
 * @throws Error if environment variables are not set
 */
export declare function uploadToAzure(file: UploadFile): Promise<string>;
export declare const uploadFile: (file: UploadFile) => Promise<string | null>;
/**
 * Delete a file from Azure Blob Storage
 */
export declare const deleteFile: (blobUrl: string) => Promise<boolean>;
/**
 * Check if a file exists in Azure Blob Storage
 */
export declare const fileExists: (blobUrl: string) => Promise<boolean>;
/**
 * Get a temporary download URL for a file
 */
export declare const getDownloadUrl: (blobUrl: string, expiryMinutes?: number) => Promise<string | null>;
export {};
//# sourceMappingURL=azure-storage.d.ts.map