# File Upload Service

A secure backend file upload service built with **Node.js, Express.js, MongoDB, Multer, and Cloudinary**. It provides authenticated file uploads, cloud storage, file management, pagination, filtering, and secure download access.

## Features

- **User Authentication:** JWT-based authentication for protected routes.
- **File Upload:** Upload files using Multer and store them in Cloudinary.
- **File Validation:** Validate file types using actual file signatures.
- **File Size Restriction:** Maximum upload size of 5 MB.
- **Supported Formats:** PNG, JPG, JPEG, and PDF.
- **Cloud Storage:** Store files securely using Cloudinary.
- **File Management:** Retrieve, view, download, and delete uploaded files.
- **User Ownership:** Users can access and manage only their own files.
- **Pagination:** Retrieve files using page and limit parameters.
- **Search:** Search files by their original filename.
- **Filtering:** Filter files by format.
- **Sorting:** Sort files by newest, oldest, largest, or smallest.
- **Rate Limiting:** Protect authentication and upload endpoints against excessive requests.
- **Error Handling:** Centralized error-handling middleware.
- **Automated Testing:** Jest and Supertest test coverage.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| Cloudinary | Cloud file storage |
| Multer | Multipart file handling |
| JWT | Authentication |
| file-type | File signature validation |
| Jest | Automated testing |
| Supertest | API testing |

## Project Structure

```text
file-upload-service/
│
├── src/
│   ├── config/
│   │   └── cloudinary.js
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   ├── rateLimiter.js
│   │   ├── upload.js
│   │   └── validateFile.js
│   │
│   ├── models/
│   │   ├── File.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   └── upload.routes.js
│   │
│   ├── app.js
│   └── server.js
│
├── tests/
│   ├── auth.test.js
│   └── upload.test.js
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/file-upload-service.git
```

### 2. Navigate to the project

```bash
cd file-upload-service
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory.

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Replace the placeholder values with your actual credentials. Never commit your `.env` file or expose your API secrets.

### 5. Start the development server

```bash
npm run dev
```

The server will run at:

```text
http://localhost:5000
```

### 6. Run in production mode

```bash
npm start
```

## API Documentation

Base URL:

```text
http://localhost:5000
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive a JWT |

### File Upload APIs

All file endpoints require authentication.

Add this header to protected requests:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/upload` | Upload a file |
| GET | `/api/upload` | Get all files |
| GET | `/api/upload/:id` | Get file metadata |
| GET | `/api/upload/download/:id` | Download a file through Cloudinary redirect |
| DELETE | `/api/upload/:id` | Delete a file |

### Upload a File

**Endpoint:**

```http
POST /api/upload
```

Use `multipart/form-data` with the field name `file`.

Example using cURL:

```bash
curl -X POST http://localhost:5000/api/upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@image.png"
```

### Get Uploaded Files

```http
GET /api/upload?page=1&limit=5
```

Optional query parameters:

| Parameter | Description |
|---|---|
| `page` | Page number |
| `limit` | Number of files per page |
| `search` | Search by filename |
| `format` | Filter by file format |
| `sort` | Sort by `newest`, `oldest`, `largest`, or `smallest` |

Example:

```http
GET /api/upload?page=1&limit=5&format=png&sort=newest
```

### Get File Details

```http
GET /api/upload/FILE_ID
```

### Download a File

```http
GET /api/upload/download/FILE_ID
```

The API verifies authentication and file ownership, then redirects the request to the Cloudinary file URL.

### Delete a File

```http
DELETE /api/upload/FILE_ID
```

The service deletes the file from Cloudinary and removes its metadata from MongoDB.

## Security

- JWT authentication protects file-management endpoints.
- File ownership checks prevent users from accessing other users' files.
- File signatures are checked to help prevent MIME-type spoofing.
- File size and allowed formats are restricted.
- Rate limiting helps protect sensitive endpoints.
- Environment variables are used for credentials.
- MongoDB queries are scoped to the authenticated user.

## Running Tests

Run the automated test suite:

```bash
npm test
```

The test suite covers authentication, upload validation, file listing, file ownership, download, deletion, and error handling.

## Future Improvements

- Add support for more file formats.
- Implement file sharing with controlled permissions.
- Add file expiration and automatic cleanup.
- Add image compression and thumbnail generation.
- Add cloud-based rate limiting for multiple server instances.
- Build a frontend dashboard for file management.

## Author

**Anuj Mishra**

- GitHub: [anujmishra03](https://github.com/anujmishra03)
- LinkedIn: [Anuj Mishra](https://www.linkedin.com/in/anuj-mishra-680042295/)
- Portfolio: [Visit Portfolio](https://portfolio-phi-blond-66.vercel.app/)

---

If you find this project useful, consider giving the repository a ⭐ on GitHub.