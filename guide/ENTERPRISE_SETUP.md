# Enterprise Setup & Integration Guide

This guide details how to transform the **Tax Law Tracker** from a development prototype into a fully integrated enterprise application.

## 1. Database Setup (PostgreSQL)

The application uses **Sequelize ORM**, which supports PostgreSQL out of the box.

### 1.1. Database Server
1.  Provision a **PostgreSQL 14+** database instance.
2.  Create a strict user and database:
    ```sql
    CREATE DATABASE tax_law_tracker;
    CREATE USER tax_app_user WITH PASSWORD 'SecurePass123!';
    GRANT ALL PRIVILEGES ON DATABASE tax_law_tracker TO tax_app_user;
    ```

### 1.2. Application Configuration
Update `server/.env` with your production details:
```env
NODE_ENV=production
PORT=4001
DB_HOST=db.your-org.internal
DB_PORT=5432
DB_NAME=tax_law_tracker
DB_USER=tax_app_user
DB_PASSWORD=SecurePass123!
```

**Note:** The application will automatically create tables (`sequelize.sync`) on the first startup. You do **not** need to manually run SQL scripts to create tables.

---

## 2. IIQ / SSO Integration

Enterprises typically use an Identity Provider (IIQ/Ping/Siteminder) that sits in front of the application and injects the user's ID as an HTTP Header.

### 2.1. Code Changes
Modify `server/routes/auth.js` to remove the mock login and use the header.

**File:** `server/routes/auth.js`
```javascript
// REPLACE the existing /login route with this:

// Middleware to check SSO Header (e.g., 'iv-user' or 'uid')
const getRemoteUser = (req, res, next) => {
    const iiqId = req.headers['iv-user'] || req.headers['uid']; // Adjust based on your SSO
    if (!iiqId) return res.status(401).json({ error: 'No SSO header found' });
    req.iiqId = iiqId;
    next();
};

router.get('/me', getRemoteUser, async (req, res) => {
    try {
        // Find existing user or JIT (Just-In-Time) provision
        let [user, created] = await User.findOrCreate({
            where: { iiqUserId: req.iiqId },
            defaults: {
                name: req.headers['iv-display-name'] || 'New User',
                email: req.headers['iv-email'] || `${req.iiqId}@company.com`,
                // ... map other fields from headers
            }
        });

        res.json({ user });
    } catch (error) {
        res.status(500).json({ error: 'Auth failed' });
    }
});
```

---

## 3. Email Integration (SMTP)

Switch from console logging to real email sending using `nodemailer`.

### 3.1. Install Dependency
In `server/` directory:
```bash
npm install nodemailer
```

### 3.2. Code Changes
Modify `server/services/emailService.js`.

**File:** `server/services/emailService.js`
```javascript
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

class EmailService {
    static async sendEmail(to, subject, html) {
        try {
            await transporter.sendMail({
                from: '"Tax Law Tracker" <no-reply@company.com>',
                to,
                subject,
                html
            });
            console.log(`Sent email to ${to}`);
        } catch (error) {
            console.error('Email send failed:', error);
        }
    }

    // Update existing methods to call sendEmail instead of console.log
    static sendReviewerNotification(reviewer, change, creator) {
        const subject = `Review Required: ${change.changeId}`;
        const html = `<p>Dear ${reviewer.name}, ...</p>`; // Use HTML template
        this.sendEmail(reviewer.email, subject, html);
    }
    // ... repeat for other methods
}
```

---

## 4. centralized Storage (AWS S3 / Azure Blob)

To enable file uploads in a multi-server environment (or just for backup safety), switch to Cloud Storage.

### 4.1. Install Dependency
```bash
npm install aws-sdk
# OR
npm install @azure/storage-blob
```

### 4.2. Code Changes
Modify `server/services/storageService.js` to implement the `uploadCloud` method.

**Example: AWS S3**
```javascript
const AWS = require('aws-sdk');
const s3 = new AWS.S3();

async uploadCloud(file) {
    const params = {
        Bucket: process.env.AWS_BUCKET,
        Key: `attachments/${uuidv4()}-${file.originalname}`,
        Body: file.buffer,
        ContentType: file.mimetype
    };
    
    const result = await s3.upload(params).promise();
    return {
        fileName: file.originalname,
        key: result.Key,
        location: result.Location,
        size: file.size,
        mimeType: file.mimetype
    };
}
```

**Note:** You must also update `server/middleware/upload.js` to use `multer.memoryStorage()` instead of disk storage when using cloud upload, so the file buffer is available in memory.

---

## 5. Security & Firewall

1.  **SSL/TLS**: Ensure the server sits behind a Load Balancer (F5, Nginx) that handles HTTPS termination.
2.  **Firewall Rules**:
    *   Allow Inbound 80/443 (HTTP/HTTPS).
    *   Allow Outbound to DB_HOST:5432.
    *   Allow Outbound to SMTP_HOST:25/587.
