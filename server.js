const SampleRepository = require('./repositories/SampleRepository');
const UserRepository = require('./repositories/UserRepository');
const PostalCodeRepository = require('./repositories/PostalCodeRepository');
const PetRepository = require('./repositories/PetRepository');
const ShelterRepository = require('./repositories/ShelterRepository');
const SpeciesRepository = require('./repositories/SpeciesRepository');
const ServiceRepository = require('./repositories/ServiceRepository');

const SampleService = require('./services/SampleService');
const UserService = require('./services/UserService');
const PetBrowsingService = require('./services/PetBrowsingService');

const SampleController = require('./controllers/SampleController');
const UserController = require('./controllers/UserController');
const PetBrowsingController = require('./controllers/PetBrowsingController');

const createSampleRouter = require('./routers/SampleRouter');
const createUserRouter = require('./routers/UserRouter');
const createPetBrowsingRouter = require('./routers/PetBrowsingRouter');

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
const shelterRepository = new ShelterRepository();
const speciesRepository = new SpeciesRepository();
const serviceRepository = new ServiceRepository();

const userService = new UserService(userRepository, postalCodeRepository, petRepository, speciesRepository);
const petBrowsingService = new PetBrowsingService(petRepository, shelterRepository, speciesRepository, serviceRepository, postalCodeRepository);

const userController = new UserController(userService);
const petBrowsingController = new PetBrowsingController(petBrowsingService);

// mount the router
// app.use('/', appController);
app.use('/', createSampleRouter(sampleController));
app.use('/api/users', createUserRouter(userController));
app.use('/api', createPetBrowsingRouter(petBrowsingController));

// ----------------------------------------------------------
// Starting the server
async function startServer() {
    await initializeConnectionPool();
    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}/`);
    });
}

startServer();

