import { Router } from "express";
import {
  createUserShippingDetails,
  getUserShippingDetails,
  getUsersShippingDetails,
  updateUserShippingDetails,
  deleteUserShippingDetails
} from "../controllers/userShipping.js";

const router = Router();

router.post("/", createUserShippingDetails);
router.get("/:userId", getUserShippingDetails);
router.get("/", getUsersShippingDetails);
router.patch("/:userId", updateUserShippingDetails);
router.delete("/:userId", deleteUserShippingDetails);

export default router;
