import express from 'express';
   import userRoutes from './routes/userRoutes'
   import inwardingRoutes from './routes/inwardingRoutes'
   import warehouseRoutes from './routes/warehouseRoutes'
   import admin from './routes/adminRoutes'
   import dotenv from 'dotenv';
   import cors from 'cors';
   import cookieParser from 'cookie-parser';
   import ErrorHandler from './middleware/ErrorHandler';
   import { AddressInfo } from 'net';
   import { PrismaClient } from '@prisma/client';
   import multer from 'multer';

   dotenv.config();

   const app = express();
   const PORT = process.env.PORT || 8080;
   const prisma = new PrismaClient();

   // database connection 
async function connectToDatabase() {
  try {
    await prisma.$connect();
    console.log('Successfully connected to the database');
  } catch (error) {
    console.error('Failed to connect to the database:', error);
    process.exit(1);
  }
}


   declare module 'express-serve-static-core' {
    interface Request {
      user?: any;
    }
  } 

   console.log('Application starting...');
  //  console.log(`NODE_ENV: ${process.env.NODE_ENV}`);
   console.log(`PORT environment variable: ${process.env.PORT}`);
   console.log(`Using port: ${PORT}`);

   app.use(cors({
     origin: (origin, callback) => {
       // Allow all origins
       callback(null, true);
     },
     methods: ['GET', 'POST', 'PUT', 'DELETE'],
     allowedHeaders: ['Content-Type', 'Authorization'],
     credentials: true,
   }));
  //  console.log(`Allowed origins: ${process.env.ALLOWED_ORIGINS}`);


   // Middleware
   app.use(express.json());
   app.use(express.urlencoded({extended: true}));
   app.use(cookieParser());

   // Multer error handling middleware
    app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'File size is too large. Maximum size is 5MB'
          });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return res.status(400).json({
            success: false,
            message: 'Too many files uploaded'
          });
        }
        return res.status(400).json({
          success: false,
          message: `File upload error: ${err.message}`
        });
      }
      next(err);
    });

   // Routes
   app.get('/', (req, res) => {
    res.send('Hello World!');
  });

  app.get('/health', async (req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.status(200).json({ status: 'OK', database: 'Connected' });
    } catch (error) {
      console.error('Database connection error:', error);
      res.status(500).json({ status: 'Error', database: 'Disconnected' });
    }
  });

  // user routes

   app.use("/", userRoutes);
   app.use("/inwarding", inwardingRoutes);
   app.use("/warehouse", warehouseRoutes);
   app.use("/admin", admin);

  //  Error handling middleware
   app.use(ErrorHandler);



   connectToDatabase().then(() => {
    const server = app.listen(PORT, () => {
      const address = server.address() as AddressInfo;
      console.log(`Server is running on http://localhost:${address.port}`);
    });
  });

   process.on('unhandledRejection', (reason, promise) => {
     console.error('Unhandled Rejection at:', promise, 'reason:', reason);
   });

   process.on('uncaughtException', (error) => {
     console.error('Uncaught Exception:', error);
     process.exit(1);
   });

   // Handle cleanup on app shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});