# Rhinoplasty AI Backend

Express.js backend server for the Rhinoplasty AI application.

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- PostgreSQL database
- Redis server

## Installation

1. **Clone the repository and navigate to backend directory**
   ```bash
   cd backend-rhino
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   # Database
   DATABASE_URL=your_postgres_connection_string
   
   # Redis
   REDIS_URL=redis://localhost:6379
   
   # Supabase
   SUPABASE_URL=your_supabase_url
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   
   # JWT Secret
   JWT_SECRET=your_jwt_secret_key
   
   # Port
   PORT=3001
   ```

4. **Database Setup**
   - Ensure your PostgreSQL database is running
   - The application will use the connection string from `DATABASE_URL`

5. **Redis Setup**
   - Install and start Redis server
   - Default connection: `redis://localhost:6379`

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

### Using Docker
```bash
docker-compose up -d
```

## Project Structure

```
backend-rhino/
├── src/
│   ├── controllers/     # Business logic
│   ├── middleware/      # Authentication & validation
│   ├── routes/          # API endpoints
│   ├── services/        # External service integrations
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   └── workers/         # Background job workers
├── server.ts            # Main server file
└── package.json
```

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm test` - Run tests

## API Documentation

See [API_README.md](./API_README.md) for detailed API documentation.

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify `DATABASE_URL` is correct
   - Ensure PostgreSQL is running
   - Check firewall settings

2. **Redis Connection Error**
   - Verify Redis server is running
   - Check `REDIS_URL` format
   - Ensure Redis port is accessible

3. **Port Already in Use**
   - Change `PORT` in `.env`
   - Kill process using the port: `lsof -ti:3001 | xargs kill -9`

### Logs

Check console output for detailed error messages and debugging information.

## Contributing

1. Follow the existing code style
2. Add tests for new features
3. Update documentation as needed
4. Ensure all tests pass before submitting

## License

This project is proprietary software.
