import { Cart } from "../model/cart.Schema.js";

// GET /api/cart - get the logged-in user's cart
export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");
    if (!cart) {
      return res.status(200).json({ items: [] });
    }
    res.status(200).json(cart);
  } catch (err) {
    console.error("Error fetching cart", err.message);
    res.status(500).json({ error: err.message });
  }
};

// POST /api/cart/add - add a product (or increase quantity if already in cart)
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId) {
      return res.status(400).json({ error: "productId is required" });
    }

    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      cart = await Cart.create({
        user: req.user.id,
        items: [{ product: productId, quantity: 1 }],
      });
    } else {
      const existingItem = cart.items.find(
        (item) => item.product.toString() === productId
      );
      if (existingItem) {
        existingItem.quantity += quantity || 1;
      } else {
        cart.items.push({ product: productId, quantity: quantity || 1 });
      }
      await cart.save();
    }

    const populatedCart = await cart.populate("items.product");
    res.status(200).json(populatedCart);
  } catch (err) {
    console.error("Error adding to cart", err.message);
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/cart/update/:productId - change quantity of an item already in the cart
export const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }

    const item = cart.items.find((item) => item.product.toString() === productId);
    if (!item) {
      return res.status(404).json({ error: "Item not in cart" });
    }

    item.quantity = quantity;
    await cart.save();

    const populatedCart = await cart.populate("items.product");
    res.status(200).json(populatedCart);
  } catch (err) {
    console.error("Error updating cart", err.message);
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/cart/remove/:productId - remove one product from the cart
export const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );
    await cart.save();

    const populatedCart = await cart.populate("items.product");
    res.status(200).json(populatedCart);
  } catch (err) {
    console.error("Error removing from cart", err.message);
    res.status(500).json({ error: err.message });
  }
};