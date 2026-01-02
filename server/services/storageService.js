const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

/**
 * StorageService
 * Abstracts file storage operations to allow switching between Local and Cloud storage.
 */
class StorageService {
    constructor() {
        // Strategy: 'local' or 'cloud'
        this.strategy = process.env.STORAGE_STRATEGY || 'local';
    }

    /**
     * Upload a file
     * @param {Object} file - The file object from multer
     * @returns {Promise<Object>} - Metadata { fileName, key, location, size, mimeType }
     */
    async upload(file) {
        if (this.strategy === 'local') {
            return this.uploadLocal(file);
        } else {
            return this.uploadCloud(file);
        }
    }

    /**
     * Get public URL for a file
     * @param {String} key - The file path/key stored in DB
     * @param {Object} req - Express request object (needed for local host construction)
     * @returns {String}
     */
    getUrl(key, req) {
        if (this.strategy === 'local') {
            const protocol = req.protocol;
            const host = req.get('host');
            // Assuming 'uploads' dir is served statically at root /uploads
            return `${protocol}://${host}/${key.replace(/\\/g, '/')}`;
        } else {
            // For cloud, key acts as the full URL or we construct it
            // return `https://my-bucket.s3.amazonaws.com/${key}`;
            return key;
        }
    }

    // --- Local Implementation ---

    async uploadLocal(file) {
        // Multer with DiskStorage already saved the file, we just return metadata
        // If we used MemoryStorage, we would fs.writeFile here.
        // Assuming Middleware uses DiskStorage for Local strategy.

        // We normalize the path (remove 'public/' or 'server/' prefixes if present in multer config)
        // Storing relative path 'uploads/filename.ext'
        const relativePath = `uploads/${file.filename}`;

        return {
            fileName: file.originalname,
            key: relativePath, // Key is the path we use to retrieve/delete
            location: relativePath,
            size: file.size,
            mimeType: file.mimetype
        };
    }


    // --- Cloud Implementation (Stub) ---
    /*
    async uploadCloud(file) {
        // Example: AWS S3
        // const s3 = new AWS.S3({ ...credentials... });
        // const key = `attachments/${uuidv4()}-${file.originalname}`;
        // const params = {
        //     Bucket: process.env.AWS_BUCKET,
        //     Key: key,
        //     Body: file.buffer, // Requires Multer MemoryStorage
        //     ContentType: file.mimetype
        // };
        // const result = await s3.upload(params).promise();
        
        // return {
        //     fileName: file.originalname,
        //     key: result.Key, // or result.Location for full URL
        //     location: result.Location,
        //     size: file.size,
        //     mimeType: file.mimetype
        // };
        
        throw new Error("Cloud storage not configured");
    }
    */
}

module.exports = new StorageService();
