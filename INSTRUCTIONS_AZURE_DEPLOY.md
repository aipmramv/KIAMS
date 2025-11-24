# Deploying MERN Stack to Azure App Service (Linux) with Cosmos DB

This guide outlines the steps to deploy your MERN (MongoDB, Express, React, Node.js) application to Azure Web Apps (Linux) using GitHub Actions for Continuous Deployment.

## Prerequisites

1.  **Azure Account**: An active Azure subscription.
2.  **GitHub Repository**: Your code hosted on GitHub.
3.  **Azure CLI** (Optional): For creating resources via command line, though the Portal works fine.

---

## Step 1: Prepare Application Code (Completed)

The application code has been configured to serve the React frontend from the Node.js server.
- `server/index.js` has been updated to serve static files from `client/dist`.
- `package.json` scripts have been added for building.

### 1. Modify `server/index.js` (Done)

The server is now set up to serve the client build files in production.

Update your `server/index.js` to serve the client build files when in production. Add this **after** your API routes but **before** the `app.listen` call.

```javascript
// ... existing imports
const path = require('path');

// ... existing middleware and routes ...

// ----------------------------------------------------------------------
// SERVE STATIC ASSETS IN PRODUCTION
// ----------------------------------------------------------------------
// Serve static files from the React client app
app.use(express.static(path.join(__dirname, '../client/dist')));

// Handle React routing, return all requests to React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

// ... app.listen(...)
```

> **Note**: Ensure your Vite build output directory is `dist`. If it is `build`, change `client/dist` to `client/build` above.

### 2. Verify Root `package.json` (Optional but Recommended)

It is helpful to have a root `package.json` to install dependencies for both client and server if you were running locally, but for the GitHub Action, we will handle installation explicitly.

---

## Step 2: Create Azure Resources

### 1. Create Azure Cosmos DB (MongoDB API)

1.  Log in to the [Azure Portal](https://portal.azure.com).
2.  Search for **Azure Cosmos DB** and click **Create**.
3.  Select **Azure Cosmos DB for MongoDB**.
4.  Choose **vCore Cluster** (recommended for compatibility) or **Request Unit (RU)** based.
5.  Fill in the details:
    *   **Resource Group**: Create a new one (e.g., `rg-ams-prod`).
    *   **Account Name**: Unique name (e.g., `cosmos-ams-prod`).
    *   **Location**: Choose a region close to you.
6.  Review + Create.
7.  Once created, go to **Connection strings** settings and copy the **Primary Connection String**. You will need this later.

### 2. Create Azure App Service (Web App)

1.  Search for **App Services** and click **Create** > **Web App**.
2.  **Basics**:
    *   **Subscription**: Your subscription.
    *   **Resource Group**: Select the one created above (`rg-ams-prod`).
    *   **Name**: Unique name (e.g., `app-ams-prod`).
    *   **Publish**: Code.
    *   **Runtime stack**: **Node 20 LTS** (or Node 22/24 if available/preferred).
    *   **Operating System**: **Linux**.
    *   **Region**: Same as your database.
    *   **Pricing Plan**: Select an appropriate plan (Basic B1 is good for dev/test, Standard for prod).
3.  Review + Create.

---

## Step 3: Configure Environment Variables

1.  Go to your new **App Service** in the Azure Portal.
2.  Navigate to **Settings** > **Environment variables**.
3.  Add the following App Settings:
    *   `MONGODB_URI`: Paste your Cosmos DB connection string here.
    *   `NODE_ENV`: `production`
    *   `PORT`: `8080` (Azure App Service Linux often expects 8080, or it will detect the port you listen on if you use `process.env.PORT`).
    *   Any other env vars from your `.env` file (e.g., `JWT_SECRET`).
4.  Click **Apply**.

---

## Step 4: Configure GitHub Actions (CD)

### 1. Get Publish Profile

1.  In your App Service blade, go to the **Overview** page.
2.  Click **Get publish profile** (top toolbar). This downloads a file.
3.  Open the file and copy its entire content.

### 2. Add Secret to GitHub

1.  Go to your GitHub Repository.
2.  Navigate to **Settings** > **Secrets and variables** > **Actions**.
3.  Click **New repository secret**.
4.  **Name**: `AZURE_WEBAPP_PUBLISH_PROFILE`
5.  **Value**: Paste the content of the publish profile file.
6.  Click **Add secret**.

### 3. Create Workflow File (Done)

The workflow file has been created at `.github/workflows/azure-deploy.yml`.

**Action Required**: Open this file and update `AZURE_WEBAPP_NAME` to match your Azure App Service name.

```yaml

```yaml
name: Build and Deploy to Azure

on:
  push:
    branches:
      - main  # or master, whichever is your default branch

env:
  AZURE_WEBAPP_NAME: 'app-ams-prod'   # set this to your application's name
  NODE_VERSION: '20.x'                # set this to the node version to use

jobs:
  build-and-deploy:
    name: Build and Deploy
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4

    - name: Set up Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
        cache-dependency-path: '**/package-lock.json'

    # ----------------------------------------------------------------
    # BUILD CLIENT
    # ----------------------------------------------------------------
    - name: Install Client Dependencies
      run: |
        cd client
        npm install

    - name: Build Client
      run: |
        cd client
        npm run build

    # ----------------------------------------------------------------
    # PREPARE SERVER ARTIFACT
    # ----------------------------------------------------------------
    - name: Install Server Dependencies
      run: |
        cd server
        npm install --production

    # Copy client build to server folder so it can be served
    - name: Copy Client Build to Server
      run: |
        mkdir -p server/client/dist
        cp -r client/dist/* server/client/dist/

    # ----------------------------------------------------------------
    # DEPLOY
    # ----------------------------------------------------------------
    - name: 'Deploy to Azure Web App'
      uses: azure/webapps-deploy@v2
      with:
        app-name: ${{ env.AZURE_WEBAPP_NAME }}
        publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
        package: ./server  # Deploy the server folder (which now contains client build)

```

> **Important**: Update `AZURE_WEBAPP_NAME` in the YAML to match your App Service name.

---

## Step 5: Final Verification

1.  Commit and push the changes (including the workflow file and `server/index.js` changes).
2.  Go to the **Actions** tab in GitHub to watch the deployment.
3.  Once green, visit your Azure App Service URL (e.g., `https://app-ams-prod.azurewebsites.net`).
4.  You should see your React application.
5.  Test API calls (login, etc.) to ensure connection to Cosmos DB is working.
