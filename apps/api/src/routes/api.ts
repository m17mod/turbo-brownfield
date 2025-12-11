import express from "express";

import auth from "./auth";
import accounts from "./accounts";
import settings from "./settings";

const router = express.Router();

router.use("/", auth);
router.use("/", accounts);
router.use("/", settings);

export default router;
