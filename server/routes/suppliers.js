import express from 'express';
import Supplier from '../models/Supplier.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get supplier profile
router.get('/', auth, async (req, res) => {
  try {
    const supplier = await Supplier.findOne({ userId: req.user.id });
    res.json(supplier);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Create or update supplier profile
router.post('/', auth, async (req, res) => {
  try {
    const { name, address, phone, salesTaxRegNo, nationalTaxNumber } = req.body;

    let supplier = await Supplier.findOne({ userId: req.user.id });

    if (supplier) {
      supplier.name = name;
      supplier.address = address;
      supplier.phone = phone;
      supplier.salesTaxRegNo = salesTaxRegNo;
      supplier.nationalTaxNumber = nationalTaxNumber;
    } else {
      supplier = new Supplier({
        name,
        address,
        phone,
        salesTaxRegNo,
        nationalTaxNumber,
        userId: req.user.id,
      });
    }

    await supplier.save();
    res.json(supplier);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

export default router;