const SampleRepository = require('./repositories/SampleRepository');
const UserRepository = require('./repositories/UserRepository');
const PostalCodeRepository = require('./repositories/PostalCodeRepository');
const PetRepository = require('./repositories/PetRepository');

const SampleService = require('./services/SampleService');
const UserService = require('./services/UserService');

const SampleController = require('./controllers/SampleController');
const UserController = require('./controllers/UserController');

const createSampleRouter = require('./routers/SampleRouter');
const createUserRouter = require('./routers/UserRouter');

const { initializeConnectionPool } = require('./utils/oracleDB');

const express = require('express');
// const appController = require('./appController');

// Load environment variables from .env file
// Ensure your .env file has the required database credentials.
const loadEnvFile = require('./utils/envUtil');
const envVariables = loadEnvFile('./.env');

const app = express();
const PORT = envVariables.PORT || 65534;  // Adjust the PORT if needed (e.g., if you encounter a "port already occupied" error)

// Middleware setup
app.use(express.static('public'));  // Serve static files from the 'public' directory
app.use(express.json());             // Parse incoming JSON payloads

// If you prefer some other file as default page other than 'index.html',
//      you can adjust and use the bellow line of code to
//      route to send 'DEFAULT_FILE_NAME.html' as default for root URL
// app.get('/', (req, res) => {
//     res.sendFile(__dirname + '/public/DEFAULT_FILE_NAME.html');
// });

// Dependency Injection
const sampleRepository = new SampleRepository();
const sampleService = new SampleService(sampleRepository);
const sampleController = new SampleController(sampleService);

const userRepository = new UserRepository();
const postalCodeRepository = new PostalCodeRepository();
const petRepository = new PetRepository();
const userService = new UserService(
    userRepository,
    postalCodeRepository,
    petRepository
);
const userController = new UserController(userService);

// mount the router
// app.use('/', appController);
app.use('/', createSampleRouter(sampleController));
app.use('/api/users', createUserRouter(userController));

// ----------------------------------------------------------
// Starting the server
async function startServer() {
    await initializeConnectionPool();
    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}/`);
    });
}

startServer();

