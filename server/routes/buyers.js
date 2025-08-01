import express from 'express';
import Buyer from '../models/Buyer.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get all buyers
router.get('/', auth, async (req, res) => {
  try {
    const buyers = await Buyer.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(buyers);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get buyer by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const buyer = await Buyer.findOne({ _id: req.params.id, userId: req.user.id });
    if (!buyer) {
      return res.status(404).json({ message: 'Buyer not found' });
    }
    res.json(buyer);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Create buyer
router.post('/', auth, async (req, res) => {
  try {
    const { name, address, phone, salesTaxRegNo, nationalTaxNumber } = req.body;

    const buyer = new Buyer({
      name,
      address,
      phone,
      salesTaxRegNo,
      nationalTaxNumber,
      userId: req.user.id,
    });

    await buyer.save();
    res.json(buyer);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Update buyer
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, address, phone, salesTaxRegNo, nationalTaxNumber } = req.body;

    let buyer = await Buyer.findOne({ _id: req.params.id, userId: req.user.id });
    if (!buyer) {
      return res.status(404).json({ message: 'Buyer not found' });
    }

    buyer.name = name;
    buyer.address = address;
    buyer.phone = phone;
    buyer.salesTaxRegNo = salesTaxRegNo;
    buyer.nationalTaxNumber = nationalTaxNumber;

    await buyer.save();
    res.json(buyer);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Delete buyer
router.delete('/:id', auth, async (req, res) => {
  try {
    const buyer = await Buyer.findOne({ _id: req.params.id, userId: req.user.id });
    if (!buyer) {
      return res.status(404).json({ message: 'Buyer not found' });
    }

    await Buyer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Buyer deleted successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

export default router;