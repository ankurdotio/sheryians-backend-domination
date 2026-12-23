import { sendSuccess } from './utils/response.js';
import { asyncHandler } from './utils/asyncHandler.js';
import { AppError } from './utils/app-error.js';
import express from 'express';
import { errorMiddleware } from './utils/error-middleware.js';
import { logger } from './utils/logger.js';
import morgan from 'morgan';
import helmet from 'helmet';

const app = express();
const port = 3000;



app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            scriptSrc: ["'self'",'https://cdn.jsdelivr.net']
        }
    }
}));


app.use(morgan("tiny", {
    stream: {
        write: (message) => logger.http(message.trim())
    }
}))


app.get(
    '/',
    asyncHandler((req, res) => {
        if (req.query.debug === '1') {
            console.log(req.url);
        }
        sendSuccess(res, 200, 'Hello from express server', { url: req.url });
    }),
);

app.get(
    '/admin/dashboard',
    asyncHandler((req, res) => {
        const token = req.headers['authorization'];

        if (!token) {
            logger.warn('Unauthorized access attempt to admin dashboard');
            throw new AppError(401, 'Unauthorized');
        }

        sendSuccess(res, 200, 'Welcome to the admin dashboard');
    }),
);

app.use(errorMiddleware);

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
