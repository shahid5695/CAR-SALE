const Car = require('../models/Car');

// ADD CAR
exports.addCar = async (req, res) => {
  try {
    const { title, brand, price, year } = req.body;

    // ✅ ADD CHECKS FOR REQUIRED FIELDS
    if (!title || !brand || !price || !year) {
      return res.status(400).json({ message: 'All fields are required: title, brand, price, year' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Image is required' });
    }

    // ✅ VALIDATE PRICE AND YEAR AS NUMBERS
    const numPrice = parseFloat(price);
    const numYear = parseInt(year);

    if (isNaN(numPrice) || numPrice <= 0) {
      return res.status(400).json({ message: 'Price must be a positive number' });
    }

    if (isNaN(numYear) || numYear < 1900 || numYear > new Date().getFullYear() + 1) {
      return res.status(400).json({ message: 'Year must be a valid year' });
    }

    const car = await Car.create({
      title,
      brand,
      price: numPrice,
      year: numYear,
      image: `uploads/cars/${req.file.filename}`,
      owner: req.user.id
    });

    res.status(201).json(car);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ GET SINGLE CAR BY ID
exports.getCarById = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id).populate('owner', 'name _id');

    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    res.json(car);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ GET CARS WITH FILTERING
exports.getCars = async (req, res) => {
  try {
    const { brand, minPrice, maxPrice, year } = req.query;
    let filter = {};

    if (brand) {
      filter.brand = { $regex: brand, $options: 'i' };
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    if (year) {
      filter.year = parseInt(year);
    }

    const cars = await Car.find(filter)
      .populate('owner', 'name _id')
      .sort({ createdAt: -1 });

    res.json(cars);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// UPDATE CAR
exports.updateCar = async (req, res) => {
  try {
    const { title, brand, price, year } = req.body;

    // ✅ CHECK IF CAR EXISTS AND USER OWNS IT
    const car = await Car.findOne({ _id: req.params.id, owner: req.user.id });

    if (!car) {
      return res.status(404).json({ message: 'Car not found or you do not have permission to edit it' });
    }

    // ✅ VALIDATE REQUIRED FIELDS
    if (!title || !brand || !price || !year) {
      return res.status(400).json({ message: 'All fields are required: title, brand, price, year' });
    }

    // ✅ VALIDATE PRICE AND YEAR AS NUMBERS
    const numPrice = parseFloat(price);
    const numYear = parseInt(year);

    if (isNaN(numPrice) || numPrice <= 0) {
      return res.status(400).json({ message: 'Price must be a positive number' });
    }

    if (isNaN(numYear) || numYear < 1900 || numYear > new Date().getFullYear() + 1) {
      return res.status(400).json({ message: 'Year must be a valid year' });
    }

    // ✅ UPDATE CAR DATA
    const updateData = {
      title,
      brand,
      price: numPrice,
      year: numYear
    };

    // ✅ UPDATE IMAGE IF PROVIDED
    if (req.file) {
      updateData.image = `uploads/cars/${req.file.filename}`;
    }

    const updatedCar = await Car.findByIdAndUpdate(req.params.id, updateData, { new: true });

    res.json(updatedCar);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// DELETE CAR
exports.deleteCar = async (req, res) => {
  try {
    const car = await Car.findOne({ _id: req.params.id, owner: req.user.id });

    if (!car) {
      return res.status(404).json({ message: 'Car not found or you do not have permission to delete it' });
    }

    await Car.findByIdAndDelete(req.params.id);
    res.json({ message: 'Car deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
