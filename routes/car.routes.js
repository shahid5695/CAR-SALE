const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const auth = require('../middleware/auth.middleware');
const carController = require('../controllers/car.controller');

// ADD CAR
router.post('/', auth, upload.single('image'), carController.addCar);
// GET ALL CARS
router.get('/', carController.getCars);
// GET SINGLE CAR
router.get('/:id', carController.getCarById);
// UPDATE CAR
router.put('/:id', auth, upload.single('image'), carController.updateCar);
// DELETE CAR
router.delete('/:id', auth, carController.deleteCar);

module.exports = router;
