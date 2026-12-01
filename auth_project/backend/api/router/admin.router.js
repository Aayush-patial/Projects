import express from "express";
import { adminLogin } from "../controller/admin.controller.js";

const adminAuthRouter = express.Router();

// POST /api/admin/auth/login
adminAuthRouter.post("/login", adminLogin);

export default adminAuthRouter;