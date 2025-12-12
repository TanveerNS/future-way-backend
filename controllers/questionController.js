const QuestionService = require("../services/questionService");
const asyncHandler = require("../middleware/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const bodyParser = require('body-parser');
const Razorpay = require('razorpay');
const crypto = require('crypto');

exports.createQuestion = asyncHandler(async (req, res) => {
  try {
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });

    console.log("razorpay", razorpay)

    console.log("RAZORPAY INSTANCE:", {
      key_id: razorpay.key_id,
      key_secret: razorpay.key_secret ? "loaded" : "undefined",
      has_orders: typeof razorpay.orders !== "undefined"
    });

    const { userId, planId, amount, currency = 'INR', receipt } = req.body;
    if (!userId || !planId || !amount) {
      return res.status(400).json({ error: 'userId, planId and amount required' });
    }

    // Razorpay expects amount in paise (for INR)
    const options = {
      amount: Math.round(amount * 100), // rupees -> paise
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
      payment_capture: 1 // 1 to auto-capture; or 0 for manual capture
    };

    const razorpayOrder = await razorpay.orders.create(options);

    console.log("RAZORPAY ORDER:", razorpayOrder);

    // Save minimal order record in DB


    return res.json({
      success: true,
      order: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency
      },
      // orderDbId: orderDoc._id
    });
  } catch (err) {
    console.error('create-order error', err);
    return res.status(500).json({ error: 'internal_error', details: err });
  }
});

exports.listQuestions = asyncHandler(async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ error: "orderId is required" });
    }

    // Razorpay instance
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });

    console.log("Checking Order:", orderId);

    // Fetch order details from Razorpay
    const orderDetails = await razorpay.orders.fetch(orderId);

    if (!orderDetails) {
      return res.status(404).json({ error: "Order not found" });
    }

    return res.json({
      success: true,
      message: "Order fetched successfully",
      order: {
        id: orderDetails.id,
        status: orderDetails.status,
        entity: orderDetails.entity,
        amount: orderDetails.amount,
        amount_paid: orderDetails.amount_paid,
        amount_due: orderDetails.amount_due,
        currency: orderDetails.currency,
        attempts: orderDetails.attempts,
        receipt: orderDetails.receipt,
        created_at: orderDetails.created_at
      }
    });

  } catch (err) {
    console.error("checkOrder error:", err);
    return res.status(500).json({
      error: "internal_error",
      details: err?.error || err.message
    });
  }
});

exports.getQuestion = asyncHandler(async (req, res) => {
  const q = await QuestionService.getById(req.params.id);
  if (!q) return res.status(404).json(new ApiResponse(false, "Not found"));
  res.json(new ApiResponse(true, "Question fetched", q));
});

exports.updateQuestion = asyncHandler(async (req, res) => {
  const q = await QuestionService.update(req.params.id, req.body);
  res.json(new ApiResponse(true, "Updated", q));
});

exports.deleteQuestion = asyncHandler(async (req, res) => {
  await QuestionService.delete(req.params.id);
  res.json(new ApiResponse(true, "Deleted"));
});
