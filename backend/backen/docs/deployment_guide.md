# Deployment Guide & Production Verification
**System Name:** Camera Rental Booking System  
**Company:** SD Digitals  

This document explains how to deploy the backend API server to cloud hosting platforms (such as Render or Railway) and verify the production setup.

---

## 1. Prerequisites for Deployment
Before deploying, make sure you have:
1. A GitHub repository containing the backend files.
2. A free account on **Render** (render.com) or **Railway** (railway.app).
3. Node.js installed locally for environment testing.

---

## 2. Step-by-Step Deployment on Render (Recommended Free Tier)

Render provides direct integration with GitHub and automatically handles deployment for Node.js projects.

1. **Log in to Render Dashboard**:
   - Go to [dashboard.render.com](https://dashboard.render.com/) and log in using your GitHub account.
2. **Create a New Web Service**:
   - Click the **New +** button and select **Web Service**.
   - Connect your GitHub repository containing the project.
3. **Configure the Service Settings**:
   - **Name**: `camera-rental-backend` (or a custom name).
   - **Language**: `Node`.
   - **Root Directory**: `backend` (if your Express project is inside a subfolder, otherwise leave blank or set `./backend`).
   - **Build Command**: `npm install` (this will run the dependency install process).
   - **Start Command**: `node src/server.js` (or `npm start`).
4. **Environment Variables**:
   - Under the **Environment** tab, click **Add Environment Variable**:
     - `PORT` = `10000` (Render's default port, or the server will default to it automatically).
     - `NODE_ENV` = `production`.
5. **Deploy**:
   - Click **Create Web Service**. Wait for the logs to show: `Your service is live! 🎉`

---

## 3. Production Environment Variables Configuration

The backend code is designed to be environment-aware:
- It checks `process.env.PORT` to bind to the dynamic port allocated by the host.
- It writes the JSON database files to the relative path `/backend/data` which works fine on Render's ephemeral disk (sufficient for demo purposes), or you can use standard environment configurations.

---

## 4. Post-Deployment Verification (Testing Production APIs)

Once live, verify that the endpoints are accessible globally:
1. **Health Check**:
   - Navigate to `https://your-service-name.onrender.com/api/equipment` in your browser.
   - It should return the list of cameras in JSON format.
2. **Endpoint Verification with curl**:
   - Test a booking creation against the production URL:
     ```bash
     curl -X POST https://your-service-name.onrender.com/api/bookings \
          -H "Content-Type: application/json" \
          -d "{\"customer_name\":\"Test Prod\",\"customer_email\":\"prod@test.com\",\"customer_phone\":\"+910000000000\",\"equipment_id\":\"eq_01\",\"start_date\":\"2026-06-28\",\"end_date\":\"2026-06-30\"}"
     ```
   - It should return a `201 Created` status code and a calculated price.
