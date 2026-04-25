import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import groupsRouter from "./groups";
import messagesRouter from "./messages";
import sosRouter from "./sos";
import qrRouter from "./qr";
import announcementsRouter from "./announcements";
import adminRouter from "./admin";
import translateRouter from "./translate";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(groupsRouter);
router.use(messagesRouter);
router.use(sosRouter);
router.use(qrRouter);
router.use(announcementsRouter);
router.use(adminRouter);
router.use(translateRouter);

export default router;
