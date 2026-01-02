# Tax Law Tracker - Deployment Guide

This guide explains how to deploy the application on your organization's server/office machine.

## Prerequisites
- **Node.js**: (v18 or higher recommended) installed on the target machine.
- **Git** (optional): If using git to transfer files.
- **PostgreSQL** (optional): If utilizing a real database instead of SQLite.

## 1. Transfer Files
Copy the entire project folder `tax-law-tracker` to your office machine.
Ensure you have both `client` and `server` directories.

## 2. Server Setup (Backend)
Navigate to the server directory and install dependencies:

```bash
cd server
npm install
```

### Configuration
Create a `.env` file in the `server` directory (copy from `.env.example` if available, or use the following):

```env
PORT=4001
NODE_ENV=production
# Update these if using PostgreSQL
# DB_USERNAME=postgres
# DB_PASSWORD=yourpassword
# DB_NAME=tax_law_tracker
```

## 3. Client Setup (Frontend)
Navigate to the client directory, install dependencies, and build the project:

```bash
cd ../client
npm install
npm run build
```

This will generate a `dist` folder containing the optimized production files.

## 4. Running the Application
The server is configured to serve the frontend automatically. You only need to run the server.

From the `server` directory:

```bash
npm start
```
*The app handles database initialization automatically.*

## 5. Accessing the App
Open your browser and navigate to:
`http://localhost:4001` (or the IP address of the machine: `http://<YOUR_IP>:4001`)

## Optional: Running in Background (PM2)
To keep the app running typically in a production environment, use PM2:

1.  Install PM2: `npm install -g pm2`
2.  Start the app: `pm2 start app.js --name "tax-tracker"`
3.  Save list: `pm2 save`

## Troubleshooting
- **Database**: If using SQLite (default), ensure the `database.sqlite` file has write permissions.
- **Port Conflicts**: Change the `PORT` in `.env` if 4001 is taken.
